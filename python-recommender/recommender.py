# recommender.py - Core ML engine: fetches live data from MongoDB, scores with cosine similarity
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics.pairwise import cosine_similarity
from pymongo import MongoClient
from bson import ObjectId
import os
from dotenv import load_dotenv

load_dotenv()

# ── Amenity list (fixed vocabulary for feature vector) ──
AMENITY_LIST = [
    'AC', 'WiFi', 'Food', 'Laundry', 'CCTV', 'Parking',
    'Gym', 'Fridge', 'Geyser', 'TV', 'Attached Washroom',
    'Power Backup', 'Security'
]

TYPE_LIST   = ['PG', 'Hostel', 'Flat', 'Cot']
GENDER_LIST = ['Boys', 'Girls', 'Family']


def get_db():
    client = MongoClient(os.getenv('MONGO_URI', 'mongodb://localhost:27017/aashray'))
    return client['aashray']


def serialize(doc):
    """Convert MongoDB ObjectIds to strings for JSON serialisation."""
    doc['_id'] = str(doc['_id'])
    if 'owner' in doc and isinstance(doc.get('owner'), ObjectId):
        doc['owner'] = str(doc['owner'])
    return doc


# ── Feature vector builder ──────────────────────────────────────────────────
def build_property_vector(prop: dict, budget_max: float, city: str) -> np.ndarray:
    """
    Build a numeric feature vector for one property.
    Dimensions:
      [0]   budget_score      (0-1)  how well rent fits budget
      [1]   type_PG           (0/1)
      [2]   type_Hostel       (0/1)
      [3]   type_Flat         (0/1)
      [4]   type_Cot          (0/1)
      [5]   gender_Boys       (0/1)
      [6]   gender_Girls      (0/1)
      [7]   gender_Family     (0/1)
      [8]   city_match        (0/1)
      [9]   rating_norm       (0-1)
      [10]  verified          (0/1)
      [11]  women_friendly    (0/1)
      [12]  veg               (0/1)
      [13]  night_shift       (0/1)
      [14+] amenity flags     (0/1 each)
    """
    rent = prop.get('pricing', {}).get('monthly', 0) or 0

    # Budget score: 1.0 if rent == 0 (unknown), else fit ratio
    if budget_max > 0 and rent > 0:
        if rent <= budget_max:
            budget_score = 1.0 - (rent / budget_max) * 0.3   # slight preference for cheaper
        else:
            over = (rent - budget_max) / budget_max
            budget_score = max(0.0, 1.0 - over * 2)           # penalise over-budget
    else:
        budget_score = 0.5

    # Type one-hot
    prop_type = prop.get('type', '')
    type_vec = [1 if prop_type == t else 0 for t in TYPE_LIST]

    # Gender one-hot
    prop_gender = prop.get('gender', 'Family')
    gender_vec = [1 if prop_gender == g else 0 for g in GENDER_LIST]

    # City match
    prop_city = (prop.get('address', {}).get('city') or '').lower()
    city_match = 1 if city and city.lower() in prop_city else 0

    # Rating (0-5 → 0-1)
    rating = prop.get('ratings', {}).get('overall', 0) or 0
    rating_norm = min(rating / 5.0, 1.0)

    # Flags
    verified       = 1 if prop.get('verificationStatus') == 'Verified' else 0
    women_friendly = 1 if prop.get('womenFriendly', {}).get('isVerified') else 0
    veg            = 1 if prop.get('rules', {}).get('veg') else 0
    night_shift    = 1 if prop.get('rules', {}).get('nightShiftFriendly') else 0

    # Amenity flags
    prop_amenities = set(prop.get('amenities', []))
    amenity_vec = [1 if a in prop_amenities else 0 for a in AMENITY_LIST]

    return np.array(
        [budget_score] + type_vec + gender_vec +
        [city_match, rating_norm, verified, women_friendly, veg, night_shift] +
        amenity_vec,
        dtype=float
    )


def build_user_vector(prefs: dict) -> np.ndarray:
    """
    Build a preference vector from user inputs using the same dimensions.
    prefs keys: budget, type, gender, city, amenities (list), womenFriendly,
                veg, nightShift
    """
    budget = prefs.get('budget', 10000) or 10000

    # Budget score: user wants properties at ~80% of their budget (sweet spot)
    budget_score = 0.8

    # Type
    pref_type = prefs.get('type', '')
    type_vec = [1 if pref_type == t else 0 for t in TYPE_LIST]
    if not any(type_vec):
        type_vec = [0.25] * 4   # no preference → equal weight

    # Gender
    pref_gender = prefs.get('gender', 'Family')
    gender_vec = [1 if pref_gender == g else 0 for g in GENDER_LIST]
    if not any(gender_vec):
        gender_vec = [0.33] * 3

    # City match: user always wants city match
    city_match = 1.0

    # Rating: user prefers high-rated
    rating_norm = 0.8

    # Flags
    verified       = 1.0
    women_friendly = 1.0 if prefs.get('womenFriendly') else 0.5
    veg            = 1.0 if prefs.get('veg') else 0.5
    night_shift    = 1.0 if prefs.get('nightShift') else 0.5

    # Amenities
    pref_amenities = set(prefs.get('amenities', []))
    amenity_vec = [1 if a in pref_amenities else 0 for a in AMENITY_LIST]
    if not any(amenity_vec):
        amenity_vec = [0.3] * len(AMENITY_LIST)   # mild preference for all

    return np.array(
        [budget_score] + type_vec + gender_vec +
        [city_match, rating_norm, verified, women_friendly, veg, night_shift] +
        amenity_vec,
        dtype=float
    )


# ── Main recommendation function ────────────────────────────────────────────
def get_recommendations(
    city: str = '',
    budget: float = 10000,
    property_type: str = '',
    gender: str = '',
    amenities: list = None,
    women_friendly: bool = False,
    veg: bool = False,
    night_shift: bool = False,
    exclude_id: str = None,
    limit: int = 6
) -> list:
    """
    Fetch live properties from MongoDB, score with cosine similarity,
    return top-N ranked results with vibeScore attached.
    """
    try:
        db = get_db()

        # ── Step 1: Broad DB query (pre-filter) ──
        query = {'isActive': True, 'verificationStatus': 'Verified'}

        if city:
            query['address.city'] = {'$regex': city, '$options': 'i'}
        if property_type:
            query['type'] = property_type
        if gender:
            query['gender'] = {'$in': [gender, 'Family']}
        if budget:
            # Allow up to 20% over budget in pre-filter; ML will penalise
            query['pricing.monthly'] = {'$lte': budget * 1.2}
        if women_friendly:
            query['womenFriendly.isVerified'] = True
        if veg:
            query['rules.veg'] = True
        if night_shift:
            query['rules.nightShiftFriendly'] = True

        # Exclude current property (for "similar properties" use case)
        if exclude_id:
            try:
                query['_id'] = {'$ne': ObjectId(exclude_id)}
            except Exception:
                pass

        # Fetch up to 50 candidates
        candidates = list(db['properties'].find(query).limit(50))

        if not candidates:
            # Fallback: relax city filter, keep type
            fallback_query = {'isActive': True, 'verificationStatus': 'Verified'}
            if property_type:
                fallback_query['type'] = property_type
            if budget:
                fallback_query['pricing.monthly'] = {'$lte': budget * 1.5}
            candidates = list(db['properties'].find(fallback_query).limit(30))

        if not candidates:
            return []

        # ── Step 2: Build feature matrix ──
        prefs = {
            'budget': budget, 'type': property_type, 'gender': gender,
            'city': city, 'amenities': amenities or [],
            'womenFriendly': women_friendly, 'veg': veg, 'nightShift': night_shift
        }
        user_vec = build_user_vector(prefs).reshape(1, -1)

        prop_vecs = []
        for prop in candidates:
            vec = build_property_vector(prop, budget, city)
            prop_vecs.append(vec)

        prop_matrix = np.array(prop_vecs)

        # ── Step 3: Cosine similarity ──
        similarities = cosine_similarity(user_vec, prop_matrix)[0]

        # ── Step 4: Composite score = cosine sim + bonus factors ──
        scored = []
        for i, prop in enumerate(candidates):
            cos_sim = float(similarities[i])

            # Bonus: exact city match
            prop_city = (prop.get('address', {}).get('city') or '').lower()
            city_bonus = 0.05 if city and city.lower() in prop_city else 0

            # Bonus: exact type match
            type_bonus = 0.05 if property_type and prop.get('type') == property_type else 0

            # Bonus: within budget
            rent = prop.get('pricing', {}).get('monthly', 0) or 0
            budget_bonus = 0.05 if rent <= budget else 0

            # Bonus: high rating
            rating = prop.get('ratings', {}).get('overall', 0) or 0
            rating_bonus = (rating / 5.0) * 0.05

            composite = cos_sim + city_bonus + type_bonus + budget_bonus + rating_bonus
            composite = min(composite, 1.0)

            # Convert to 0-100 VibeScore (floor at 40 so it never looks terrible)
            vibe_score = int(max(40, min(100, composite * 100)))

            scored.append({
                'prop': prop,
                'vibeScore': vibe_score,
                'composite': composite
            })

        # ── Step 5: Sort by composite score ──
        scored.sort(key=lambda x: x['composite'], reverse=True)

        # ── Step 6: Serialise and return top-N ──
        results = []
        for item in scored[:limit]:
            p = item['prop']
            p['vibeScore'] = item['vibeScore']
            results.append(serialize(p))

        return results

    except Exception as e:
        print(f'[Recommender] Error: {e}')
        return []


# ── VibeScore for a single property vs user prefs ───────────────────────────
def calculate_vibe_score(user_prefs: dict, property_data: dict) -> int:
    budget = user_prefs.get('budget', 10000) or 10000
    user_vec = build_user_vector(user_prefs).reshape(1, -1)
    prop_vec = build_property_vector(property_data, budget,
                                     user_prefs.get('city', '')).reshape(1, -1)
    sim = float(cosine_similarity(user_vec, prop_vec)[0][0])
    return int(max(40, min(100, sim * 100)))


# ── Budget suggestion ────────────────────────────────────────────────────────
CITY_BUDGETS = {
    'mumbai':    {'PG': (8000, 18000), 'Hostel': (6000, 14000), 'Flat': (18000, 55000), 'Cot': (4000, 8000)},
    'bangalore': {'PG': (7000, 15000), 'Hostel': (5000, 12000), 'Flat': (15000, 45000), 'Cot': (3500, 7000)},
    'pune':      {'PG': (5000, 12000), 'Hostel': (4000, 10000), 'Flat': (12000, 35000), 'Cot': (3000, 6000)},
    'hyderabad': {'PG': (4000, 10000), 'Hostel': (3500, 8000),  'Flat': (10000, 30000), 'Cot': (2500, 5500)},
    'chennai':   {'PG': (4500, 11000), 'Hostel': (3500, 9000),  'Flat': (11000, 32000), 'Cot': (3000, 6000)},
    'delhi':     {'PG': (6000, 14000), 'Hostel': (5000, 12000), 'Flat': (14000, 42000), 'Cot': (3500, 7500)},
    'kolkata':   {'PG': (4000, 9000),  'Hostel': (3000, 7000),  'Flat': (9000, 25000),  'Cot': (2000, 5000)},
    'nashik':    {'PG': (3500, 8000),  'Hostel': (3000, 7000),  'Flat': (8000, 22000),  'Cot': (2000, 4500)},
    'default':   {'PG': (5000, 12000), 'Hostel': (4000, 10000), 'Flat': (12000, 35000), 'Cot': (3000, 6500)},
}

def suggest_budget(city: str, property_type: str) -> dict:
    city_data = CITY_BUDGETS.get(city.lower(), CITY_BUDGETS['default'])
    lo, hi = city_data.get(property_type, (5000, 12000))
    recommended = int((lo + hi) / 2)
    return {
        'min': lo, 'max': hi, 'recommended': recommended,
        'city': city, 'type': property_type,
        'insight': f'Average {property_type} rent in {city} is ₹{recommended:,}/month'
    }
