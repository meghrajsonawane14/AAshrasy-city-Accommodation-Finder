# app.py - Flask API for AAshray ML Recommendation Engine
from flask import Flask, request, jsonify
from flask_cors import CORS
from recommender import (
    get_recommendations,
    calculate_vibe_score,
    suggest_budget,
    build_property_vector,
    build_user_vector,
    AMENITY_LIST
)
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'AAshray ML Recommender Running',
        'version': '2.0.0',
        'endpoints': ['/recommend', '/vibe-score', '/budget-suggestion', '/similar']
    })


# ── POST /recommend ──────────────────────────────────────────────────────────
# Body: { city, budget, type, gender, amenities[], womenFriendly, veg, nightShift, excludeId, limit }
@app.route('/recommend', methods=['POST'])
def recommend():
    try:
        d = request.get_json() or {}
        results = get_recommendations(
            city=d.get('city', ''),
            budget=float(d.get('budget', 10000)),
            property_type=d.get('type', ''),
            gender=d.get('gender', ''),
            amenities=d.get('amenities', []),
            women_friendly=bool(d.get('womenFriendly', False)),
            veg=bool(d.get('veg', False)),
            night_shift=bool(d.get('nightShift', False)),
            exclude_id=d.get('excludeId') or d.get('propertyId'),
            limit=int(d.get('limit', 6))
        )
        return jsonify({'success': True, 'count': len(results), 'recommendations': results})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ── POST /vibe-score ─────────────────────────────────────────────────────────
# Body: { userPreferences: {budget, type, gender, city, amenities[]}, propertyData: {...} }
@app.route('/vibe-score', methods=['POST'])
def vibe_score():
    try:
        d = request.get_json() or {}
        score = calculate_vibe_score(
            user_prefs=d.get('userPreferences', {}),
            property_data=d.get('propertyData', {})
        )
        return jsonify({'success': True, 'vibeScore': score})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ── POST /budget-suggestion ──────────────────────────────────────────────────
# Body: { city, type }
@app.route('/budget-suggestion', methods=['POST'])
def budget_suggestion():
    try:
        d = request.get_json() or {}
        suggestion = suggest_budget(
            city=d.get('city', 'pune'),
            property_type=d.get('type', 'PG')
        )
        return jsonify({'success': True, 'suggestion': suggestion})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ── POST /similar ────────────────────────────────────────────────────────────
# Body: { propertyId, city, type, budget, limit }
# Returns similar properties to a given one (for "You may also like" section)
@app.route('/similar', methods=['POST'])
def similar():
    try:
        d = request.get_json() or {}
        results = get_recommendations(
            city=d.get('city', ''),
            budget=float(d.get('budget', 10000)),
            property_type=d.get('type', ''),
            exclude_id=d.get('propertyId'),
            limit=int(d.get('limit', 4))
        )
        return jsonify({'success': True, 'count': len(results), 'similar': results})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    print(f'🐍 AAshray ML Recommender starting on port {port}')
    app.run(port=port, debug=False)
