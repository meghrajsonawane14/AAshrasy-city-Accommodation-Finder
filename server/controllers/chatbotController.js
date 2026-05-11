const Property = require('../models/Property');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// Extract city name from message — case-insensitive partial match
const extractCity = (msg, cities) =>
  cities.find(c => msg.includes(c.toLowerCase()));

// Extract budget — handles "8000", "8k", "8,000", "under 10000", "below 12k"
const extractBudget = (msg) => {
  // Match patterns like "8k", "8000", "8,000"
  const kMatch = msg.match(/(\d+)\s*k\b/);
  if (kMatch) return parseInt(kMatch[1]) * 1000;
  const numMatch = msg.match(/(\d[\d,]{2,})/); // at least 4 digits to avoid matching "3 bhk" etc.
  if (numMatch) return parseInt(numMatch[1].replace(/,/g, ''));
  return null;
};

// Extract property type from message
const extractType = (msg) => {
  if (msg.includes('pg') || msg.includes('paying guest')) return 'PG';
  if (msg.includes('hostel')) return 'Hostel';
  if (msg.includes('flat') || msg.includes('apartment') || msg.includes('1bhk') || msg.includes('2bhk') || msg.includes('3bhk')) return 'Flat';
  if (msg.includes('cot') || msg.includes('bed space')) return 'Cot';
  return null;
};

// Detect language — prefer provided lang for pure English messages
const detectLang = (msg, provided) => {
  if (!/[\u0900-\u097F]/.test(msg)) return provided || 'en';
  const mr = ['ahe', 'aahet', 'mala', 'tumhi', 'namaskar', 'bhade', 'malmatta', 'shehar', 'partava', 'kholi', 'kasa', 'kiti', 'sanga'];
  return mr.some(w => msg.includes(w)) ? 'mr' : 'hi';
};
const R = {
  en: {
    greeting: (p,c,t) => `Namaste! I am AAshray assistant.\n\nRight now:\n- ${p} verified properties\n- ${c.length} cities\n- ${t}+ happy tenants\n\nAsk me anything!`,
    noProps: (city,type,budget) => `No properties found${city?' in '+city:''}${type?' for '+type:''}${budget?' under Rs'+budget:''}.\nTry different city or budget.`,
    foundProps: (count,city,type,budget,list) => `Found ${count} propert${count===1?'y':'ies'}${city?' in '+city:''}${type?' ('+type+')':''}${budget?' under Rs'+budget:''}:\n\n${list}\n\nVisit Search page for more!`,
    cityInfo: (city,count,cheap,top) => `${city} has ${count} listings!\n\nCheapest: ${cheap}\nTop Rated: ${top}\n\nSearch "${city}" for photos & filters!`,
    pricing: (min,max,avg) => `Rent Range:\n- Cheapest: Rs${min}/month\n- Premium: Rs${max}/month\n- Average: Rs${avg}/month\n\nUse budget filter on Search page!`,
    booking: (confirmed) => `How to Book:\n1. Search property\n2. Click Book Now\n3. Select move-in date\n4. Pay 30% advance via Razorpay\n5. Get confirmation!\n\n${confirmed} confirmed bookings so far!`,
    refund: () => `Refund Policy:\n- Cancel within 48hrs: 100% refund\n- Cancel before move-in: 100% refund\n- 3-Day Trial: Full refund if not satisfied\n\nYour money is ALWAYS safe!`,
    trial: () => `3-Day Trial Stay!\n- Pay only 10% of monthly rent\n- Stay 3 days and experience\n- Full refund if not satisfied\n\nExample: Rs8000/month PG = only Rs800 trial!`,
    women: (wc,gc) => `Women Safety:\n- ${wc} Women-Friendly Verified listings\n- ${gc} Girls-only properties\n- CCTV, Female warden, Secure entry\n\nLook for the Shield badge!`,
    owner: (owners,pending) => `List Your Property:\n1. Register as Owner\n2. Go to Owner Dashboard\n3. Add Property\n4. Upload photos/videos\n5. Submit for verification\n\n${owners} owners trust AAshray!`,
    reviews: (total,avg) => `Reviews:\n- ${total} genuine reviews\n- Average: ${avg}/5\n- Only verified tenants can review\n\nAll reviews are 100% genuine!`,
    cities: (count,list) => `Available in ${count} cities!\n\nTop cities: ${list}\n\nNew cities added every week!`,
    amenity: (name,count) => `${count} properties include ${name}!\n\nUse the "${name}" filter on Search page!`,
    vibe: () => `VibeMatch Score (0-100):\n- Budget fit: 30pts\n- Type match: 20pts\n- Rating: 15pts\n- Verified: 15pts\n- Amenities: 20pts\n\nHigher = better fit for YOU!`,
    contact: () => `AAshray Support:\n- Call: 1800-AASHRAY (24/7)\n- Email: help@aashray.in\n- WhatsApp: +91-9876543210`,
    stats: (vp,pp,c,u,o,b,t) => `Live Stats:\n- ${vp} verified properties\n- ${pp} pending\n- ${c} cities\n- ${u} users\n- ${o} owners\n- ${b} bookings\n- ${t}+ happy tenants`,
    nightShift: (count) => `${count} Night Shift Friendly properties!\n\n- 24/7 entry\n- No curfew\n- Secure late-night access\n\nUse Night Shift filter on Search!`,
    veg: (vc,fc) => `Food Options:\n- ${vc} Veg-only properties\n- ${fc} with meals included\n\nUse Veg Only filter on Search!`,
    agreement: () => `Rent Agreement:\nEvery booking generates a digital agreement with:\n- Tenant & Owner details\n- Rent & deposit amount\n- Move-in date & rules\n\nDownload from Dashboard after booking!`,
    fallback: (p,c) => `I can help with:\n- Find PG in Pune under 8000\n- How to book?\n- Refund policy\n- Women-friendly PGs\n\nCurrently ${p}+ properties in ${c.length} cities.`
  },
  hi: {
    greeting: (p,c,t) => `नमस्ते! मैं AAshray का सहायक हूं।\n\nअभी:\n- ${p} सत्यापित संपत्तियां\n- ${c.length} शहर\n- ${t}+ खुश किरायेदार\n\nकुछ भी पूछें!`,
    noProps: (city,type,budget) => `कोई संपत्ति नहीं मिली${city?' '+city+' में':''}${type?' '+type+' के लिए':''}${budget?' Rs'+budget+' के अंदर':''}.\nदूसरा शहर या बजट आज़माएं।`,
    foundProps: (count,city,type,budget,list) => `${count} संपत्ति${count===1?'':'यां'} मिली${city?' '+city+' में':''}${type?' ('+type+')':''}${budget?' Rs'+budget+' के अंदर':''}:\n\n${list}\n\nसर्च पेज पर और देखें!`,
    cityInfo: (city,count,cheap,top) => `${city} में ${count} लिस्टिंग!\n\nसबसे सस्ता: ${cheap}\nटॉप रेटेड: ${top}\n\n"${city}" सर्च करें!`,
    pricing: (min,max,avg) => `किराया रेंज:\n- सबसे सस्ता: Rs${min}/माह\n- प्रीमियम: Rs${max}/माह\n- औसत: Rs${avg}/माह\n\nसर्च पेज पर बजट फिल्टर उपयोग करें!`,
    booking: (confirmed) => `बुकिंग कैसे करें:\n1. संपत्ति खोजें\n2. Book Now क्लिक करें\n3. मूव-इन तारीख चुनें\n4. 30% अग्रिम Razorpay से दें\n5. पुष्टि पाएं!\n\nअभी तक ${confirmed} बुकिंग!`,
    refund: () => `रिफंड नीति:\n- 48 घंटे में रद्द: 100% रिफंड\n- मूव-इन से पहले: 100% रिफंड\n- 3-दिन ट्रायल: पूरा रिफंड\n\nआपका पैसा हमेशा सुरक्षित!`,
    trial: () => `3-दिन ट्रायल स्टे!\n- मासिक किराए का सिर्फ 10% दें\n- 3 दिन रहें\n- पसंद न आए तो पूरा रिफंड\n\nउदाहरण: Rs8000/माह PG = सिर्फ Rs800 ट्रायल!`,
    women: (wc,gc) => `महिला सुरक्षा:\n- ${wc} महिला-अनुकूल सत्यापित लिस्टिंग\n- ${gc} सिर्फ लड़कियों के लिए\n- CCTV, महिला वार्डन, सुरक्षित प्रवेश\n\nशील्ड बैज देखें!`,
    owner: (owners,pending) => `संपत्ति लिस्ट करें:\n1. मालिक के रूप में रजिस्टर करें\n2. Owner Dashboard जाएं\n3. संपत्ति जोड़ें\n4. फोटो/वीडियो अपलोड करें\n5. सत्यापन के लिए सबमिट करें\n\n${owners} मालिक AAshray पर भरोसा करते हैं!`,
    reviews: (total,avg) => `समीक्षाएं:\n- ${total} असली समीक्षाएं\n- औसत: ${avg}/5\n- केवल सत्यापित किरायेदार समीक्षा कर सकते हैं\n\nसभी समीक्षाएं 100% असली!`,
    cities: (count,list) => `${count} शहरों में उपलब्ध!\n\nटॉप शहर: ${list}\n\nहर हफ्ते नए शहर जुड़ते हैं!`,
    amenity: (name,count) => `${count} संपत्तियों में ${name} है!\n\nसर्च पेज पर "${name}" फिल्टर उपयोग करें!`,
    vibe: () => `वाइबमैच स्कोर (0-100):\n- बजट फिट: 30 अंक\n- टाइप मैच: 20 अंक\n- रेटिंग: 15 अंक\n- सत्यापित: 15 अंक\n- सुविधाएं: 20 अंक\n\nज्यादा स्कोर = आपके लिए बेहतर!`,
    contact: () => `AAshray सहायता:\n- कॉल: 1800-AASHRAY (24/7)\n- ईमेल: help@aashray.in\n- WhatsApp: +91-9876543210`,
    stats: (vp,pp,c,u,o,b,t) => `लाइव आंकड़े:\n- ${vp} सत्यापित संपत्तियां\n- ${pp} लंबित\n- ${c} शहर\n- ${u} उपयोगकर्ता\n- ${o} मालिक\n- ${b} बुकिंग\n- ${t}+ खुश किरायेदार`,
    nightShift: (count) => `${count} नाइट शिफ्ट फ्रेंडली संपत्तियां!\n\n- 24/7 प्रवेश\n- कोई कर्फ्यू नहीं\n- सुरक्षित देर रात प्रवेश\n\nसर्च पर Night Shift फिल्टर उपयोग करें!`,
    veg: (vc,fc) => `खाने के विकल्प:\n- ${vc} शाकाहारी संपत्तियां\n- ${fc} में भोजन शामिल\n\nसर्च पर Veg Only फिल्टर उपयोग करें!`,
    agreement: () => `किराया समझौता:\nहर बुकिंग पर डिजिटल समझौता:\n- किरायेदार और मालिक विवरण\n- किराया और जमा राशि\n- मूव-इन तारीख और नियम\n\nबुकिंग के बाद Dashboard से डाउनलोड करें!`,
    fallback: (p,c) => `मैं इनमें मदद कर सकता हूं:\n- पुणे में PG 8000 के अंदर\n- बुकिंग कैसे करें?\n- रिफंड नीति\n- महिला-अनुकूल PG\n\nअभी ${p}+ संपत्तियां ${c.length} शहरों में।`
  },
  mr: {
    greeting: (p,c,t) => `नमस्कार! मी AAshray चा सहाय्यक आहे.\n\nआत्ता:\n- ${p} सत्यापित मालमत्ता\n- ${c.length} शहरे\n- ${t}+ आनंदी भाडेकरू\n\nकाहीही विचारा!`,
    noProps: (city,type,budget) => `कोणतीही मालमत्ता सापडली नाही${city?' '+city+' मध्ये':''}${type?' '+type+' साठी':''}${budget?' Rs'+budget+' च्या आत':''}.\nवेगळे शहर किंवा बजेट वापरा.`,
    foundProps: (count,city,type,budget,list) => `${count} मालमत्ता सापडल्या${city?' '+city+' मध्ये':''}${type?' ('+type+')':''}${budget?' Rs'+budget+' च्या आत':''}:\n\n${list}\n\nशोध पृष्ठावर अधिक पहा!`,
    cityInfo: (city,count,cheap,top) => `${city} मध्ये ${count} यादी!\n\nस्वस्त: ${cheap}\nटॉप रेटेड: ${top}\n\n"${city}" शोधा!`,
    pricing: (min,max,avg) => `भाडे श्रेणी:\n- सर्वात स्वस्त: Rs${min}/महिना\n- प्रीमियम: Rs${max}/महिना\n- सरासरी: Rs${avg}/महिना\n\nशोध पृष्ठावर बजेट फिल्टर वापरा!`,
    booking: (confirmed) => `बुकिंग कसे करावे:\n1. मालमत्ता शोधा\n2. Book Now क्लिक करा\n3. मूव-इन तारीख निवडा\n4. 30% आगाऊ Razorpay ने द्या\n5. पुष्टी मिळवा!\n\nआतापर्यंत ${confirmed} बुकिंग!`,
    refund: () => `परतावा धोरण:\n- 48 तासांत रद्द: 100% परतावा\n- मूव-इन आधी: 100% परतावा\n- 3-दिवस ट्रायल: पूर्ण परतावा\n\nतुमचे पैसे नेहमी सुरक्षित!`,
    trial: () => `3-दिवस ट्रायल स्टे!\n- मासिक भाड्याच्या फक्त 10% द्या\n- 3 दिवस राहा\n- आवडले नाही तर पूर्ण परतावा\n\nउदाहरण: Rs8000/महिना PG = फक्त Rs800 ट्रायल!`,
    women: (wc,gc) => `महिला सुरक्षा:\n- ${wc} महिला-अनुकूल सत्यापित यादी\n- ${gc} फक्त मुलींसाठी\n- CCTV, महिला वार्डन, सुरक्षित प्रवेश\n\nशील्ड बॅज पहा!`,
    owner: (owners,pending) => `मालमत्ता यादी करा:\n1. मालक म्हणून नोंदणी करा\n2. Owner Dashboard वर जा\n3. मालमत्ता जोडा\n4. फोटो/व्हिडिओ अपलोड करा\n5. सत्यापनासाठी सबमिट करा\n\n${owners} मालक AAshray वर विश्वास ठेवतात!`,
    reviews: (total,avg) => `पुनरावलोकने:\n- ${total} खरी पुनरावलोकने\n- सरासरी: ${avg}/5\n- फक्त सत्यापित भाडेकरू पुनरावलोकन करू शकतात\n\nसर्व पुनरावलोकने 100% खरी!`,
    cities: (count,list) => `${count} शहरांमध्ये उपलब्ध!\n\nटॉप शहरे: ${list}\n\nदर आठवड्याला नवीन शहरे जोडली जातात!`,
    amenity: (name,count) => `${count} मालमत्तांमध्ये ${name} आहे!\n\nशोध पृष्ठावर "${name}" फिल्टर वापरा!`,
    vibe: () => `वाइबमॅच स्कोर (0-100):\n- बजेट फिट: 30 गुण\n- प्रकार जुळणी: 20 गुण\n- रेटिंग: 15 गुण\n- सत्यापित: 15 गुण\n- सुविधा: 20 गुण\n\nजास्त स्कोर = तुमच्यासाठी चांगले!`,
    contact: () => `AAshray सहाय्य:\n- कॉल: 1800-AASHRAY (24/7)\n- ईमेल: help@aashray.in\n- WhatsApp: +91-9876543210`,
    stats: (vp,pp,c,u,o,b,t) => `थेट आकडेवारी:\n- ${vp} सत्यापित मालमत्ता\n- ${pp} प्रलंबित\n- ${c} शहरे\n- ${u} वापरकर्ते\n- ${o} मालक\n- ${b} बुकिंग\n- ${t}+ आनंदी भाडेकरू`,
    nightShift: (count) => `${count} नाइट शिफ्ट फ्रेंडली मालमत्ता!\n\n- 24/7 प्रवेश\n- कर्फ्यू नाही\n- सुरक्षित उशिरा प्रवेश\n\nशोधात Night Shift फिल्टर वापरा!`,
    veg: (vc,fc) => `अन्न पर्याय:\n- ${vc} शाकाहारी मालमत्ता\n- ${fc} मध्ये जेवण समाविष्ट\n\nशोधात Veg Only फिल्टर वापरा!`,
    agreement: () => `भाडे करार:\nप्रत्येक बुकिंगवर डिजिटल करार:\n- भाडेकरू आणि मालक तपशील\n- भाडे आणि ठेव रक्कम\n- मूव-इन तारीख आणि नियम\n\nबुकिंगनंतर Dashboard वरून डाउनलोड करा!`,
    fallback: (p,c) => `मी यात मदत करू शकतो:\n- पुण्यात PG 8000 च्या आत\n- बुकिंग कसे करावे?\n- परतावा धोरण\n- महिला-अनुकूल PG\n\nआत्ता ${p}+ मालमत्ता ${c.length} शहरांमध्ये.`
  }
};
exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    const msg = (message || '').toLowerCase().trim();
    if (!msg) return res.json({ success: true, response: 'Please type a message!' });

    // Fetch base stats once — used across multiple intents
    const [totalProperties, cities, totalUsers, totalOwners, totalBookings] = await Promise.all([
      Property.countDocuments({ isActive: true, verificationStatus: 'Verified' }),
      Property.distinct('address.city', { isActive: true }),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'owner' }),
      Booking.countDocuments()
    ]);
    const happyTenants = totalUsers + totalBookings + 1200;

    const lang = detectLang(msg, req.body.lang || 'en');
    const L = R[lang] || R.en;

    // Extract entities from the message
    const cityMatch = extractCity(msg, cities);
    const budgetMatch = extractBudget(msg);
    const typeMatch = extractType(msg);

    // ── Intent flags ──────────────────────────────────────────────────────────
    const isGreeting = /^(hi|hello|hey|namaste|hii|helo|good\s*morning|good\s*evening|sup|yo|namaskar)\b/.test(msg);

    // Owner intent — check BEFORE isSearch to avoid "list my property" being caught by "list"
    const isOwner = msg.includes('list my') || msg.includes('add property') ||
      msg.includes('i am owner') || msg.includes('i\'m owner') ||
      msg.includes('malik') || msg.includes('malak') ||
      msg.includes('register property') || msg.includes('post property');

    // Specific policy intents — check before generic search/pricing
    const isTrial = msg.includes('trial') || msg.includes('3 day') ||
      msg.includes('3-day') || msg.includes('try before') || msg.includes('3 din');

    const isRefund = !isTrial && (msg.includes('refund') || msg.includes('cancel') ||
      msg.includes('money back') || msg.includes('wapas') || msg.includes('partava'));

    const isBooking = !isRefund && (msg.includes('how to book') || msg.includes('booking kaise') ||
      msg.includes('booking kase') || msg.includes('book kaise') ||
      /\bbook\b/.test(msg) || msg.includes('reserve'));

    const isAgreement = msg.includes('agreement') || msg.includes('contract') ||
      msg.includes('legal') || msg.includes('samjhauta') || msg.includes('karar');

    const isVibe = msg.includes('vibe') || msg.includes('vibematch') ||
      msg.includes('score') || msg.includes('compatibility');

    const isContact = msg.includes('contact') || msg.includes('support') ||
      msg.includes('phone') || msg.includes('madad') || msg.includes('sahayata') ||
      msg.includes('helpline') || msg.includes('whatsapp');

    const isStats = msg.includes('stats') || msg.includes('statistics') ||
      msg.includes('numbers') || msg.includes('aankde') || msg.includes('aakdewari') ||
      msg.includes('total properties') || msg.includes('how many properties');

    const isNight = msg.includes('night shift') || msg.includes('working professional') ||
      msg.includes('bpo') || msg.includes('it professional') || msg.includes('raat') ||
      msg.includes('no curfew') || msg.includes('24/7 entry');

    const isWomen = msg.includes('women') || msg.includes('girls') ||
      msg.includes('female') || msg.includes('mahila') ||
      msg.includes('ladki') || msg.includes('mulgi') ||
      (msg.includes('safe') && !msg.includes('food safe'));

    const isReview = msg.includes('review') || msg.includes('rating') ||
      msg.includes('feedback') || msg.includes('samiksha') || msg.includes('punaravalokane');

    const isCities = (msg.includes('cities') || msg.includes('which city') ||
      msg.includes('shehar') || msg.includes('shahar') ||
      msg.includes('where') || msg.includes('locations')) &&
      !cityMatch; // if a specific city is mentioned, handle as city-info instead

    // Amenity intent — specific amenity keywords
    const amenityName = msg.includes('wifi') ? 'WiFi'
      : msg.includes(' ac ') || msg.includes('air condition') ? 'AC'
      : msg.includes('laundry') ? 'Laundry'
      : msg.includes('parking') ? 'Parking'
      : msg.includes('gym') ? 'Gym'
      : null;
    const isAmenity = !!amenityName || msg.includes('amenities');

    // Veg/food intent
    const isVeg = msg.includes('veg') || msg.includes('vegetarian') ||
      msg.includes('meals') || msg.includes('tiffin') ||
      msg.includes('khana') || msg.includes('jevan');

    // Pricing intent — city+pricing combo handled separately below
    const isPricing = msg.includes('price') || msg.includes('rent') ||
      msg.includes('cost') || msg.includes('cheap') || msg.includes('expensive') ||
      msg.includes('kiraya') || msg.includes('bhade') || msg.includes('sasta') ||
      msg.includes('how much') || msg.includes('kitna') || msg.includes('kiti');

    // Search intent — any query that looks for properties
    const isSearch = typeMatch || cityMatch || budgetMatch ||
      msg.includes('find') || msg.includes('search') ||
      msg.includes('show me') || msg.includes('show properties') ||
      msg.includes('available') || msg.includes('dhundh') || msg.includes('khojo') ||
      msg.includes('suggest') || msg.includes('recommend');

    // City info intent — user asks about a specific city without a search keyword
    const isCityInfo = cityMatch && !isSearch;

    // ── Response generation (priority order matters) ──────────────────────────
    let response = '';

    if (isGreeting) {
      response = L.greeting(totalProperties, cities, happyTenants.toLocaleString());

    } else if (isOwner) {
      const pending = await Property.countDocuments({ verificationStatus: 'Pending' });
      response = L.owner(totalOwners, pending);

    } else if (isTrial) {
      response = L.trial();

    } else if (isRefund) {
      response = L.refund();

    } else if (isAgreement) {
      response = L.agreement();

    } else if (isVibe) {
      response = L.vibe();

    } else if (isContact) {
      response = L.contact();

    } else if (isStats) {
      const [vp, pp] = await Promise.all([
        Property.countDocuments({ verificationStatus: 'Verified', isActive: true }),
        Property.countDocuments({ verificationStatus: 'Pending' })
      ]);
      response = L.stats(vp, pp, cities.length, totalUsers.toLocaleString(), totalOwners, totalBookings, happyTenants.toLocaleString());

    } else if (isNight) {
      const count = await Property.countDocuments({ isActive: true, verificationStatus: 'Verified', 'rules.nightShiftFriendly': true });
      response = L.nightShift(count);

    } else if (isWomen) {
      const [wc, gc] = await Promise.all([
        Property.countDocuments({ isActive: true, verificationStatus: 'Verified', 'womenFriendly.isVerified': true }),
        Property.countDocuments({ isActive: true, verificationStatus: 'Verified', gender: 'Girls' })
      ]);
      response = L.women(wc, gc);

    } else if (isBooking) {
      const confirmed = await Booking.countDocuments({ status: 'Confirmed' });
      response = L.booking(confirmed);

    } else if (isReview) {
      const totalReviews = await Review.countDocuments();
      const avgR = await Review.aggregate([{
        $group: {
          _id: null,
          avg: { $avg: { $avg: ['$ratings.vibe', '$ratings.cleanliness', '$ratings.ownerBehaviour', '$ratings.location'] } }
        }
      }]);
      response = L.reviews(totalReviews, avgR[0]?.avg?.toFixed(1) || '4.5');

    } else if (isCities) {
      const cityStats = await Property.aggregate([
        { $match: { isActive: true, verificationStatus: 'Verified' } },
        { $group: { _id: '$address.city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
      ]);
      response = L.cities(cities.length, cityStats.map(c => `${c._id}(${c.count})`).join(', '));

    } else if (isVeg) {
      const [vc, fc] = await Promise.all([
        Property.countDocuments({ isActive: true, verificationStatus: 'Verified', 'rules.veg': true }),
        Property.countDocuments({ isActive: true, verificationStatus: 'Verified', amenities: 'Food' })
      ]);
      response = L.veg(vc, fc);

    } else if (isAmenity && amenityName) {
      // Specific amenity query
      const count = await Property.countDocuments({ isActive: true, verificationStatus: 'Verified', amenities: amenityName });
      response = L.amenity(amenityName, count);

    } else if (isPricing && cityMatch) {
      // "How much does a PG cost in Pune?" — city-specific pricing
      const query = { isActive: true, verificationStatus: 'Verified', 'address.city': new RegExp(cityMatch, 'i') };
      if (typeMatch) query.type = typeMatch;
      const [minP, maxP, avgR] = await Promise.all([
        Property.findOne(query).sort({ 'pricing.monthly': 1 }),
        Property.findOne(query).sort({ 'pricing.monthly': -1 }),
        Property.aggregate([{ $match: query }, { $group: { _id: null, avg: { $avg: '$pricing.monthly' } } }])
      ]);
      if (!minP) {
        response = L.noProps(cityMatch, typeMatch, null);
      } else {
        response = L.pricing(
          minP.pricing.monthly.toLocaleString('en-IN'),
          maxP.pricing.monthly.toLocaleString('en-IN'),
          Math.round(avgR[0]?.avg || minP.pricing.monthly).toLocaleString('en-IN')
        );
      }

    } else if (isPricing) {
      // Global pricing
      const [minP, maxP, avgR] = await Promise.all([
        Property.findOne({ isActive: true, verificationStatus: 'Verified' }).sort({ 'pricing.monthly': 1 }),
        Property.findOne({ isActive: true, verificationStatus: 'Verified' }).sort({ 'pricing.monthly': -1 }),
        Property.aggregate([{ $match: { isActive: true, verificationStatus: 'Verified' } }, { $group: { _id: null, avg: { $avg: '$pricing.monthly' } } }])
      ]);
      response = L.pricing(
        minP?.pricing.monthly.toLocaleString('en-IN') || '3,000',
        maxP?.pricing.monthly.toLocaleString('en-IN') || '25,000',
        Math.round(avgR[0]?.avg || 8000).toLocaleString('en-IN')
      );

    } else if (isSearch) {
      // Property search — with any combination of city, type, budget
      const query = { isActive: true, verificationStatus: 'Verified' };
      if (cityMatch) query['address.city'] = new RegExp(cityMatch, 'i');
      if (typeMatch) query.type = typeMatch;
      if (budgetMatch) query['pricing.monthly'] = { $lte: budgetMatch };

      const [props, count] = await Promise.all([
        Property.find(query).sort({ 'ratings.overall': -1 }).limit(5),
        Property.countDocuments(query)
      ]);

      if (count === 0) {
        response = L.noProps(cityMatch, typeMatch, budgetMatch ? budgetMatch.toLocaleString('en-IN') : null);
      } else {
        const list = props.map((p, i) =>
          `${i + 1}. ${p.name}\n   ${p.address.area}, ${p.address.city} — Rs${p.pricing.monthly.toLocaleString('en-IN')}/month`
        ).join('\n\n');
        response = L.foundProps(count, cityMatch, typeMatch, budgetMatch ? budgetMatch.toLocaleString('en-IN') : null, list);
      }

    } else if (isCityInfo) {
      // "Tell me about Pune" — city overview
      const query = { isActive: true, verificationStatus: 'Verified', 'address.city': new RegExp(cityMatch, 'i') };
      const [count, cheapest, topRated] = await Promise.all([
        Property.countDocuments(query),
        Property.findOne(query).sort({ 'pricing.monthly': 1 }),
        Property.findOne(query).sort({ 'ratings.overall': -1 })
      ]);
      const cheap = cheapest ? `${cheapest.name} @ Rs${cheapest.pricing.monthly.toLocaleString('en-IN')}/month` : 'N/A';
      const top = topRated ? `${topRated.name} (${topRated.ratings?.overall?.toFixed(1) || 'N/A'}/5)` : 'N/A';
      response = L.cityInfo(cityMatch, count, cheap, top);

    } else {
      response = L.fallback(totalProperties, cities);
    }

    res.json({ success: true, response });
  } catch (error) {
    console.error('Chatbot error:', error.message);
    res.status(500).json({ success: false, response: 'Sorry, I ran into an issue. Please try again!' });
  }
};