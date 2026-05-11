# AAshray — Smart Accommodation Finder
## Project Analysis & Technical Documentation
### Final Year Project (Blackbook) Report

> **Tagline:** *Find your perfect shelter — verified listings, honest pricing, instant booking.*

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Folder & File Structure](#3-folder--file-structure)
4. [Module-wise Breakdown](#4-module-wise-breakdown)
5. [Database & Data Models](#5-database--data-models)
6. [Complete API Documentation](#6-complete-api-documentation)
7. [Authentication & Security](#7-authentication--security)
8. [Key Algorithms](#8-key-algorithms)
9. [Multilingual System](#9-multilingual-system)
10. [Admin Panel](#10-admin-panel)
11. [Notable Implementation Details](#11-notable-implementation-details)

---

## 1. Project Overview

### 1.1 About AAshray

**AAshray** (meaning *shelter* in Hindi/Marathi) is a full-stack smart accommodation finder web application designed to solve the real-world problem faced by students, working professionals, and families searching for PGs, hostels, flats, and cot-based accommodations in Indian cities.

The platform connects property seekers (tenants) with property owners through a verified, transparent marketplace. Unlike generic classifieds, AAshray integrates a Machine Learning recommendation engine, multilingual support (English, Hindi, Marathi), an AI chatbot, Razorpay payment gateway, and a 3-day trial stay feature — making it uniquely suited for the Indian rental market.

### 1.2 Project Type

| Attribute | Value |
|-----------|-------|
| Type | Full-Stack Web Application with ML Recommendation Engine |
| Domain | PropTech / Real Estate / Accommodation |
| Target Market | India (Tier 1 and Tier 2 cities) |
| Target Users | Students, Working Professionals, Families, Property Owners |
| Development Mode | MERN Stack + Python Flask ML Microservice |

### 1.3 Key Differentiators

| Feature | Description |
|---------|-------------|
| ML Recommendation Engine | 27-dimensional cosine similarity scoring with VibeMatch score (0-100) |
| 3-Day Trial Stay | Pay only 10% of monthly rent to try a property before committing |
| Multilingual Support | Full UI and chatbot in English, Hindi, and Marathi |
| AI Chatbot | 20-intent NLP chatbot with live MongoDB queries and trilingual responses |
| Women-Friendly Verification | Dedicated badge, CCTV/warden verification, girls-only filter |
| Rent Trend Analysis | 6-month historical rent trend with rising/falling/stable classification |
| 360 Virtual Tour | Video-based virtual property tour via multer upload |
| Admin Verification Pipeline | Properties go live only after admin approval |
| Razorpay Integration | Full payment gateway with HMAC-SHA256 signature verification |
| Monthly Payment Plans | 4 flexible plans: Full, Split-2, Split-3, EMI-6 |

### 1.4 User Roles

| Role | Capabilities |
|------|-------------|
| **User (Tenant)** | Search, filter, book, save properties, write reviews, view recommendations, chat |
| **Owner** | List properties, upload media, manage bookings, view earnings |
| **Admin** | Verify/reject listings, manage users, view platform stats, export CSV reports |

---

## 2. Technology Stack

### 2.1 Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.2.4 | UI component library |
| React Router DOM | 7.14.1 | Client-side routing (8 routes) |
| Vite | 8.0.4 | Build tool and dev server |
| Tailwind CSS | 4.2.2 | Utility-first CSS framework |
| Axios | 1.15.1 | HTTP client with JWT interceptor |
| Razorpay Checkout | CDN | Payment gateway UI |
| Inter Font | Google CDN | Typography |

### 2.2 Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | LTS | JavaScript runtime |
| Express | 4.18.2 | Web framework |
| Mongoose | 8.0.3 | MongoDB ODM |
| jsonwebtoken | 9.0.2 | JWT authentication |
| bcryptjs | 2.4.3 | Password hashing (12 rounds) |
| Razorpay | 2.9.2 | Payment gateway SDK |
| Multer | 1.4.5 | File upload middleware |
| Helmet | 7.1.0 | HTTP security headers |
| CORS | 2.8.5 | Cross-origin resource sharing |
| express-rate-limit | 7.1.5 | API rate limiting |
| dotenv | 16.3.1 | Environment variable management |
| Axios | 1.6.0 | HTTP client (for ML service calls) |
| Nodemailer | 6.9.7 | Email notifications |

### 2.3 ML Service

| Technology | Version | Purpose |
|-----------|---------|---------|
| Python | 3.x | Runtime |
| Flask | 3.0.0 | Micro web framework |
| flask-cors | 4.0.0 | CORS for Flask |
| scikit-learn | 1.4.0 | Cosine similarity computation |
| numpy | 1.26.2 | Numerical array operations |
| pandas | 2.2.0 | Data manipulation |
| pymongo | 4.6.1 | Direct MongoDB access |
| python-dotenv | 1.0.1 | Environment variables |

### 2.4 Database and Infrastructure

| Technology | Purpose |
|-----------|---------|
| MongoDB | Primary NoSQL database (4 collections) |
| Mongoose ODM | Schema validation, pre-save hooks, indexes |
| Local Disk Storage | Media files via Multer (images/videos subdirs) |

### 2.5 Architecture Overview

```
Browser (React + Vite)
       |
       | HTTP (Axios + JWT)
       v
Express API Server (Node.js :5000)
       |              |
       | Mongoose      | Axios
       v              v
   MongoDB        Python Flask ML Service (:5001)
                       |
                       | pymongo
                       v
                   MongoDB (direct read)
```

The frontend proxies all /api/* requests to localhost:5000 via Vite config. The Express server calls the Python ML service at PYTHON_SERVICE_URL (default localhost:5001) for recommendation and vibe-score endpoints.

---

## 3. Folder and File Structure

```
AAshray/
+-- PROJECT_ANALYSIS.md          # This document
+-- client/                      # React + Vite frontend
|   +-- index.html               # Entry HTML: loads Razorpay SDK, Inter font
|   +-- vite.config.js           # Tailwind plugin, /api proxy to localhost:5000
|   +-- package.json             # Frontend dependencies
|   +-- eslint.config.js         # ESLint configuration
|   +-- src/
|       +-- main.jsx             # App entry: wraps in LanguageProvider > AuthProvider
|       +-- App.jsx              # Router, ProtectedRoute, 8 routes, global Navbar + Chatbot
|       +-- App.css              # Global styles
|       +-- index.css            # Tailwind base imports
|       +-- context/
|       |   +-- AuthContext.jsx  # user, login, register, logout, localStorage JWT
|       |   +-- LanguageContext.jsx  # lang state, changeLang, LANGUAGES array EN/HI/MR
|       +-- i18n/
|       |   +-- translations.js  # T object: en/hi/mr keys for all UI sections
|       +-- hooks/
|       |   +-- useProperties.js # Custom hook: fetch/filter/paginate properties
|       +-- utils/
|       |   +-- api.js           # Axios instance, JWT interceptor, 401 redirect, 30+ exports
|       +-- pages/
|       |   +-- Home.jsx         # Landing page: hero, stats, categories, featured, how-it-works
|       |   +-- Search.jsx       # City search, FilterPanel, RecommendationWidget, pagination
|       |   +-- PropertyDetails.jsx  # Gallery, 360 tour, VibeGauge, booking, reviews, widgets
|       |   +-- Login.jsx        # Multilingual login, role-based redirect
|       |   +-- Register.jsx     # User/owner role selector, multilingual
|       |   +-- UserDashboard.jsx    # Bookings, saved, profile editor, SimilarToMeWidget
|       |   +-- OwnerDashboard.jsx   # Add/edit/delete listings, media upload, bookings
|       |   +-- AdminDashboard.jsx   # 8 KPI stats, 7 tabs, CSV export
|       +-- components/
|           +-- Navbar.jsx           # Sticky, auth-aware, language switcher, mobile menu
|           +-- PropertyCard.jsx     # Image, badges, VibeMatch pill, stars, amenities, price
|           +-- FilterPanel.jsx      # Type, gender, budget slider, sort, amenities, lifestyle
|           +-- BookingModal.jsx     # Razorpay checkout, all payment methods, receipt screen
|           +-- Chatbot.jsx          # Floating button, unread badge, quick replies, multilingual
|           +-- RecommendationWidget.jsx  # ML-powered, horizontal/grid layout, VibeBadge SVG
|           +-- RentTrendWidget.jsx  # Bar chart, trend label, stats row, insight text
|           +-- SimilarToMeWidget.jsx    # Horizontal scroll cards from search history
|           +-- MonthlyPaymentWidget.jsx # 4 payment plans with schedule details
+-- server/                      # Node.js + Express backend
|   +-- server.js                # Main entry: Helmet, CORS, rate-limit, routes, DB connect
|   +-- package.json             # Backend dependencies
|   +-- .env                     # Environment variables (not committed)
|   +-- config/
|   |   +-- db.js                # Legacy Mongoose connection helper
|   +-- models/
|   |   +-- User.js              # User schema with bcrypt pre-save hook
|   |   +-- Property.js          # Full property schema, advance pre-save, 2 indexes
|   |   +-- Booking.js           # Booking schema with payment and cancellation sub-docs
|   |   +-- Review.js            # Review schema with 5-dimension ratings
|   +-- controllers/
|   |   +-- authController.js    # register, login, getMe, updateProfile
|   |   +-- propertyController.js    # CRUD + 10+ filters + ML recommendations + save toggle
|   |   +-- bookingController.js # getUserBookings, getOwnerBookings, createTrialBooking
|   |   +-- paymentController.js # createOrder, verifyPayment HMAC, refund, webhook
|   |   +-- adminController.js   # Full admin: stats, users, properties, bookings, reviews, CSV
|   |   +-- chatbotController.js # 20 intents, entity extraction, trilingual R object
|   |   +-- reviewController.js  # createReview, recalculate 5 rating dimensions
|   |   +-- rentTrendController.js   # 6-month bucket analysis, trend classification
|   |   +-- similarController.js # getSimilarToMe from searchHistory, saveSearchHistory
|   +-- routes/
|   |   +-- auth.js              # /register, /login, /me, /profile
|   |   +-- properties.js        # Full property CRUD + stats + recommend + save
|   |   +-- booking.js           # /my, /owner, /trial, /:id
|   |   +-- payment.js           # /create-order, /verify, /refund/:id, /webhook
|   |   +-- adminRoutes.js       # All admin routes (protect + authorize admin)
|   |   +-- chatbotRoutes.js     # POST /message
|   |   +-- reviewRoutes.js      # POST /, GET /:propertyId
|   |   +-- rentTrend.js         # GET /
|   |   +-- similar.js           # GET /similar-to-me, POST /search-history
|   +-- middleware/
|   |   +-- auth.js              # protect (JWT verify), authorize (role check)
|   |   +-- authMiddleware.js    # Re-export alias for auth.js
|   |   +-- upload.js            # Multer disk storage, images/videos subdirs, 100MB limit
|   |   +-- uploadMiddleware.js  # Re-export alias for upload.js
|   +-- uploads/                 # Static file storage (images/, videos/)
+-- python-recommender/          # Flask ML microservice
    +-- app.py                   # Flask routes: /health, /recommend, /vibe-score, /budget-suggestion, /similar
    +-- recommender.py           # Core ML: 27-dim vectors, cosine similarity, VibeScore
    +-- requirements.txt         # Python dependencies
    +-- .env                     # MONGO_URI, PORT
    +-- start.bat                # Windows startup script
```

---

## 4. Module-wise Breakdown

### Module 1: Authentication

**Problem Solved:** Secure user registration, login, and role-based access control for three distinct user types.

**Files Involved:**
- server/controllers/authController.js
- server/routes/auth.js
- server/middleware/auth.js
- server/models/User.js
- client/src/context/AuthContext.jsx
- client/src/pages/Login.jsx
- client/src/pages/Register.jsx
- client/src/utils/api.js

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| register() | authController.js | Creates user, blocks admin self-registration, returns JWT |
| login() | authController.js | Validates credentials, returns JWT |
| getMe() | authController.js | Returns current user from JWT |
| updateProfile() | authController.js | Updates name, phone, preferences |
| protect | middleware/auth.js | Extracts and verifies Bearer JWT, attaches req.user |
| authorize(...roles) | middleware/auth.js | Checks req.user.role against allowed roles |
| login() | AuthContext.jsx | Stores JWT in localStorage as aashray_token |
| logout() | AuthContext.jsx | Clears localStorage, resets user state |

**Business Logic:**
- Passwords are hashed with bcrypt at 12 salt rounds via a Mongoose pre-save hook
- Admin role cannot be self-registered — any attempt is silently downgraded to user
- JWT is stored in localStorage under key aashray_token
- Axios interceptor in api.js automatically injects Authorization: Bearer token on every request
- 401 responses trigger automatic localStorage clear and redirect to /login
- Role-based redirect after login: admin to /admin, owner to /owner, user to /dashboard

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | None | Register new user/owner |
| POST | /api/auth/login | None | Login, returns JWT |
| GET | /api/auth/me | JWT | Get current user profile |
| PUT | /api/auth/profile | JWT | Update profile and preferences |

---

### Module 2: Property Management

**Problem Solved:** Full lifecycle management of accommodation listings — creation, media upload, filtering, search, and admin verification.

**Files Involved:**
- server/controllers/propertyController.js
- server/routes/properties.js
- server/models/Property.js
- server/middleware/upload.js
- client/src/pages/Search.jsx
- client/src/pages/PropertyDetails.jsx
- client/src/pages/OwnerDashboard.jsx
- client/src/components/PropertyCard.jsx
- client/src/components/FilterPanel.jsx
- client/src/hooks/useProperties.js

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| getAllProperties() | propertyController.js | 10+ filter query builder with pagination |
| getFeatured() | propertyController.js | Returns top-rated verified properties |
| getProperty() | propertyController.js | Single property + similar properties |
| createProperty() | propertyController.js | FormData + multer, bypassDocumentValidation |
| updateProperty() | propertyController.js | Owner/admin update with media re-upload |
| deleteProperty() | propertyController.js | Owner/admin delete |
| getPlatformStats() | propertyController.js | Returns totalProperties, cities, tenants, bookings |
| getRecommendations() | propertyController.js | Calls Python ML service, fallback to DB sort |
| saveProperty() | propertyController.js | Toggle save/unsave to user.savedProperties |

**Business Logic:**
- New properties start with verificationStatus: Pending and isActive: false
- Only admin can set verificationStatus: Verified and isActive: true
- pricing.advance is auto-calculated as 30% of monthly rent in the Property pre-save hook
- Media is stored on disk via Multer in server/uploads/images/ and server/uploads/videos/
- bypassDocumentValidation: true is used in createProperty to avoid MongoDB-level validator conflicts
- Property search supports 10+ simultaneous filters: city (regex), type, gender, price range, lifestyle flags, amenities ($all), sort, pagination
- Amenity filter uses MongoDB $all operator — ALL selected amenities must be present

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/properties/stats | None | Platform statistics |
| GET | /api/properties/featured | None | Featured properties |
| GET | /api/properties/recommend | None | ML recommendations |
| GET | /api/properties/my | Owner JWT | Owner's own listings |
| GET | /api/properties | None | Search with filters + pagination |
| GET | /api/properties/:id | None | Single property details |
| POST | /api/properties | Owner JWT | Create new listing |
| PUT | /api/properties/:id | Owner/Admin JWT | Update listing |
| DELETE | /api/properties/:id | Owner/Admin JWT | Delete listing |
| PUT | /api/properties/:id/save | User JWT | Toggle save property |

---

### Module 3: Booking

**Problem Solved:** Manages the full booking lifecycle from creation to completion, including the unique 3-day trial booking feature.

**Files Involved:**
- server/controllers/bookingController.js
- server/routes/booking.js
- server/models/Booking.js
- client/src/components/BookingModal.jsx
- client/src/pages/UserDashboard.jsx
- client/src/pages/PropertyDetails.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| getUserBookings() | bookingController.js | All bookings for logged-in tenant |
| getOwnerBookings() | bookingController.js | All bookings for logged-in owner |
| getBookingById() | bookingController.js | Single booking details |
| createTrialBooking() | bookingController.js | Creates trial booking at 10% of monthly rent |

**Business Logic:**
- Regular bookings require 30% advance payment via Razorpay (handled in payment module)
- Trial bookings charge only 10% of monthly rent for a 3-day stay
- Booking status lifecycle: Pending to Confirmed (after payment) to Active to Completed or Cancelled
- Payment status: Pending to Paid to Refunded or Failed
- Cancellation sub-document tracks requestedAt, reason, refundStatus, and refundId
- bookingType field distinguishes Regular from Trial bookings

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/bookings/my | User JWT | Get tenant's bookings |
| GET | /api/bookings/owner | Owner JWT | Get owner's bookings |
| POST | /api/bookings/trial | User JWT | Create 3-day trial booking |
| GET | /api/bookings/:id | JWT | Get single booking |

---

### Module 4: Payment

**Problem Solved:** Secure payment processing via Razorpay with HMAC-SHA256 signature verification and refund support.

**Files Involved:**
- server/controllers/paymentController.js
- server/routes/payment.js
- client/src/components/BookingModal.jsx
- client/index.html (Razorpay CDN script)

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| createOrder() | paymentController.js | Creates Razorpay order, returns orderId + amount |
| verifyPayment() | paymentController.js | HMAC-SHA256 signature verification |
| refundPayment() | paymentController.js | Initiates Razorpay refund |
| webhook() | paymentController.js | Handles Razorpay webhook events |

**Business Logic:**
- Payment flow: createOrder -> Razorpay Checkout UI -> verifyPayment
- Signature verification: HMAC-SHA256(orderId + "|" + paymentId, RAZORPAY_KEY_SECRET)
- On successful verification: booking.status set to Confirmed, property.availableRooms decremented
- On failed verification: returns HTTP 400
- Refund: calls Razorpay refund API, updates booking.cancellation.refundStatus
- BookingModal shows a receipt screen after successful payment with all booking details

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/payments/create-order | User JWT | Create Razorpay order |
| POST | /api/payments/verify | User JWT | Verify payment signature |
| POST | /api/payments/refund/:bookingId | User JWT | Request refund |
| POST | /api/payments/webhook | None | Razorpay webhook handler |

---

### Module 5: Admin Panel

**Problem Solved:** Complete platform management — property verification, user management, booking oversight, and data export.

**Files Involved:**
- server/controllers/adminController.js
- server/routes/adminRoutes.js
- client/src/pages/AdminDashboard.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| getAdminStats() | adminController.js | 12 KPI metrics + revenue + monthly chart data |
| getAllProperties() | adminController.js | Paginated properties with status/city/type filters |
| getPendingProperties() | adminController.js | Properties awaiting verification |
| updatePropertyStatus() | adminController.js | Verify or reject a property |
| deletePropertyAdmin() | adminController.js | Admin force-delete any property |
| getAllUsers() | adminController.js | Paginated users with search and role filter |
| deleteUser() | adminController.js | Delete user (admin deletion blocked) |
| changeUserRole() | adminController.js | Change user role inline |
| getAllBookings() | adminController.js | Paginated bookings with status filter |
| getAllReviews() | adminController.js | Paginated reviews |
| deleteReview() | adminController.js | Admin delete any review |
| exportData() | adminController.js | Export 6 CSV types with UTF-8 BOM |

**Business Logic:**
- All admin routes are protected by protect + authorize('admin') middleware chain
- Admin cannot delete other admin accounts
- When a property is Verified, isActive is set to true making it visible in search
- When a property is Rejected, isActive remains false
- CSV export prepends UTF-8 BOM for Excel compatibility with Indian characters
- 6 export types: all, properties, pending, owners, users, bookings

---

### Module 6: Chatbot

**Problem Solved:** Instant multilingual assistance for users without requiring human support agents.

**Files Involved:**
- server/controllers/chatbotController.js
- server/routes/chatbotRoutes.js
- client/src/components/Chatbot.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| chat() | chatbotController.js | Main handler: entity extraction, intent detection, response |
| extractCity() | chatbotController.js | Matches city from DB distinct list |
| extractBudget() | chatbotController.js | Regex: /(d+)s*k/ for 8k, /(d[d,]{2,})/ for 8000 |
| extractType() | chatbotController.js | Keyword match for PG/Hostel/Flat/Cot |
| detectLang() | chatbotController.js | Devanagari regex + Marathi word list |
| R[lang][intent]() | chatbotController.js | Template functions for all 20 intents in 3 languages |

**Business Logic:**
- 20 intent flags evaluated in priority order to prevent false matches
- isOwner is checked BEFORE isSearch to prevent "list my property" being caught by "list" keyword
- isRefund has !isTrial guard to prevent trial queries being caught by refund handler
- isBooking uses word boundary regex to avoid false matches
- Live MongoDB queries are executed for each matched intent (not static responses)
- Language detection: pure English uses provided lang param; Devanagari script detected by Unicode range; Marathi distinguished from Hindi by word list

**20 Intents (in priority order):**

isGreeting -> isOwner -> isTrial -> isRefund -> isAgreement -> isVibe -> isContact -> isStats -> isNight -> isWomen -> isBooking -> isReview -> isCities -> isVeg -> isAmenity -> isPricing+cityMatch -> isPricing -> isSearch -> isCityInfo -> fallback

---

### Module 7: ML Recommendation Engine

**Problem Solved:** Personalised property recommendations using machine learning instead of simple keyword matching.

**Files Involved:**
- python-recommender/recommender.py
- python-recommender/app.py
- server/controllers/propertyController.js (getRecommendations)
- client/src/components/RecommendationWidget.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| build_property_vector() | recommender.py | Builds 27-dim feature vector for a property |
| build_user_vector() | recommender.py | Builds 27-dim preference vector for user |
| get_recommendations() | recommender.py | Full pipeline: DB fetch, vectors, cosine sim, rank |
| calculate_vibe_score() | recommender.py | Single property vs user prefs vibe score |
| suggest_budget() | recommender.py | City+type budget range from CITY_BUDGETS dict |
| getRecommendations() | propertyController.js | Calls Python service, fallback to DB sort |

**Business Logic:**
- 27-dimensional feature vector: [budget_score, type x4, gender x3, city_match, rating_norm, verified, women_friendly, veg, night_shift, amenity x13]
- Composite score = cosine_similarity + city_bonus(0.05) + type_bonus(0.05) + budget_bonus(0.05) + rating_bonus(up to 0.05)
- VibeScore = max(40, min(100, composite x 100)) — floor at 40 so it never looks terrible
- Fallback: if Python service is unavailable, Express falls back to MongoDB sort by rating
- RecommendationWidget shows ML badge when source='ml', supports horizontal and grid layouts

---

### Module 8: Rent Trend Analysis

**Problem Solved:** Shows tenants whether rents in a city are rising, falling, or stable to help with negotiation.

**Files Involved:**
- server/controllers/rentTrendController.js
- server/routes/rentTrend.js
- client/src/components/RentTrendWidget.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| getRentTrend() | rentTrendController.js | 6-month bucket analysis, trend classification |

**Business Logic:**
- Fetches all active verified properties for city/type
- Creates 6 monthly buckets for the last 6 months
- Assigns each property to its createdAt month bucket
- Calculates average rent per bucket; fills empty buckets with overall average
- changePct = ((avg(last3) - avg(first3)) / avg(first3)) x 100
- Classification: greater than 3% = rising (red), less than -3% = falling (green), else stable (blue)

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/rent-trend | None | Get rent trend for city/type/area |

---

### Module 9: Similar to Me Personalisation

**Problem Solved:** Personalised property suggestions based on the user's own search history patterns.

**Files Involved:**
- server/controllers/similarController.js
- server/routes/similar.js
- client/src/components/SimilarToMeWidget.jsx
- client/src/pages/UserDashboard.jsx
- client/src/pages/Search.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| getSimilarToMe() | similarController.js | Analyses search history, returns personalised properties |
| saveSearchHistory() | similarController.js | Appends query to user.searchHistory (max 20) |

**Business Logic:**
- Reads user.searchHistory (last 20 entries)
- Parses each query JSON, counts city and type frequency
- topCity = most frequent city, topType = most frequent type
- Queries properties: city matches topCity, type matches topType, price <= budget x 1.2, excludes saved properties
- Fallback: relaxes to price <= budget x 1.5, removes city/type filter
- Search.jsx calls saveSearchHistory on every fetch for logged-in users
- SimilarToMeWidget shown at top of UserDashboard as horizontal scroll cards

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/similar-to-me | User JWT | Get personalised property suggestions |
| POST | /api/search-history | User JWT | Save a search query to history |

---

### Module 10: Reviews

**Problem Solved:** Verified, multi-dimensional review system that updates property ratings in real time.

**Files Involved:**
- server/controllers/reviewController.js
- server/routes/reviewRoutes.js
- server/models/Review.js
- client/src/pages/PropertyDetails.jsx

**Key Functions:**

| Function | File | Description |
|----------|------|-------------|
| createReview() | reviewController.js | Creates review, recalculates all 5 property rating dimensions |
| getPropertyReviews() | reviewController.js | Returns all reviews for a property |

**Business Logic:**
- Reviews have 5 rating dimensions: vibe, cleanliness, food (optional), ownerBehaviour, location
- Comment minimum length: 20 characters
- After each new review, all 5 rating dimensions are recalculated as averages across all reviews
- ratings.overall is recalculated as the mean of all dimension averages
- bypassDocumentValidation: true used to avoid MongoDB-level validator conflicts
- isVerified flag marks reviews from confirmed bookings

**API Endpoints:**

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/reviews | User JWT | Submit a review |
| GET | /api/reviews/:propertyId | None | Get reviews for a property |

---

## 5. Database and Data Models

AAshray uses MongoDB with Mongoose ODM. There are 4 collections with well-defined schemas, relationships, and indexes.

### 5.1 Collection Relationships

```
User (1) ----< Property (many)     [owner field]
User (1) ----< Booking (many)      [tenant field]
User (1) ----< Booking (many)      [owner field]
Property (1) ----< Booking (many)  [property field]
Property (1) ----< Review (many)   [property field]
User (1) ----< Review (many)       [reviewer field]
Booking (1) ----< Review (0..1)    [booking field, optional]
User (1) ----< User.savedProperties (many)  [ObjectId refs]
```

---

### 5.2 User Collection

**Model file:** server/models/User.js

| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| _id | ObjectId | PK | auto | MongoDB primary key |
| name | String | required, trim | - | Full name |
| email | String | required, unique, lowercase | - | Login email |
| password | String | required, minlength:6, select:false | - | bcrypt hash (12 rounds) |
| phone | String | optional | - | Contact number |
| role | String | enum: user/owner/admin | user | User role |
| avatar | String | - | '' | Profile image URL |
| preferences.tenantType | String | enum: Student/Working Professional/Family | Student | Tenant category |
| preferences.budget | Number | - | 10000 | Monthly budget in INR |
| preferences.preferredCity | String | - | '' | Preferred city |
| preferences.amenities | [String] | - | [] | Preferred amenities list |
| preferences.dietType | String | enum: Veg/Non-veg/Both | Both | Dietary preference |
| savedProperties | [ObjectId] | ref: Property | [] | Saved property IDs |
| searchHistory | [{query, timestamp}] | max 20 entries | [] | Search query history |
| isVerified | Boolean | - | false | Email verification status |
| createdAt | Date | - | Date.now | Account creation date |

**Pre-save Hook:** Hashes password with bcrypt (12 rounds) if modified.

**Instance Method:** comparePassword(candidatePassword) — bcrypt compare.

---

### 5.3 Property Collection

**Model file:** server/models/Property.js

| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| _id | ObjectId | PK | auto | MongoDB primary key |
| owner | ObjectId | required, ref: User | - | Property owner |
| name | String | required, trim | - | Property name |
| type | String | required, enum: PG/Hostel/Flat/Cot | - | Accommodation type |
| gender | String | required, enum: Boys/Girls/Family | - | Gender restriction |
| description | String | required | - | Full description |
| address.street | String | required | - | Street address |
| address.area | String | required | - | Area/locality |
| address.city | String | required | - | City name |
| address.state | String | required | - | State name |
| address.pincode | String | required | - | PIN code |
| address.coordinates | {lat, lng} | optional | - | GPS coordinates |
| pricing.monthly | Number | required | - | Monthly rent in INR |
| pricing.deposit | Number | required | - | Security deposit |
| pricing.advance | Number | auto-calculated | - | 30% of monthly (pre-save) |
| pricing.maintenance | Number | - | 0 | Monthly maintenance |
| pricing.allInclusive | Boolean | - | true | All-inclusive pricing flag |
| amenities | [String] | - | [] | List of amenities |
| media.photos | [{url, publicId}] | - | [] | Photo URLs |
| media.videos | [{url, publicId}] | - | [] | Video URLs |
| media.virtualTour | String | - | '' | 360 degree video URL |
| rules.veg | Boolean | - | false | Vegetarian only |
| rules.noAlcohol | Boolean | - | false | No alcohol rule |
| rules.noSmoking | Boolean | - | false | No smoking rule |
| rules.nightShiftFriendly | Boolean | - | false | 24/7 entry allowed |
| rules.guestsAllowed | Boolean | - | true | Guests permitted |
| womenFriendly.isVerified | Boolean | - | false | Women-friendly verified |
| womenFriendly.hasFemalWarden | Boolean | - | false | Female warden present |
| womenFriendly.hasCCTV | Boolean | - | false | CCTV installed |
| availability.status | String | enum: Available/Booked/Occupied | Available | Current status |
| availability.totalRooms | Number | - | 1 | Total room count |
| availability.availableRooms | Number | - | 1 | Available rooms |
| ratings.overall | Number | - | 0 | Overall rating (0-5) |
| ratings.vibe | Number | - | 0 | Vibe rating |
| ratings.cleanliness | Number | - | 0 | Cleanliness rating |
| ratings.food | Number | - | 0 | Food rating |
| ratings.ownerBehaviour | Number | - | 0 | Owner behaviour rating |
| ratings.location | Number | - | 0 | Location rating |
| ratings.count | Number | - | 0 | Total review count |
| vibeScore | Number | - | 50 | ML-computed vibe score (0-100) |
| bhk | String | enum: 1BHK/2BHK/3BHK/4BHK/Studio/'' | '' | BHK type (for flats) |
| verificationStatus | String | enum: Pending/Verified/Rejected | Pending | Admin verification state |
| isActive | Boolean | - | false | Visible in search (set true on Verified) |
| nearbyPlaces | [{name, type, distance}] | - | [] | Nearby landmarks |
| createdAt | Date | - | Date.now | Creation date |
| updatedAt | Date | - | Date.now | Last update date |

**Pre-save Hook:** Calculates pricing.advance = monthly * 0.3, updates updatedAt.

**Indexes:**
- { 'address.city': 1, 'pricing.monthly': 1, type: 1 } — compound index for search queries
- { verificationStatus: 1, isActive: 1 } — index for admin filtering

---

### 5.4 Booking Collection

**Model file:** server/models/Booking.js

| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| _id | ObjectId | PK | auto | MongoDB primary key |
| property | ObjectId | required, ref: Property | - | Booked property |
| tenant | ObjectId | required, ref: User | - | Booking tenant |
| owner | ObjectId | required, ref: User | - | Property owner |
| moveInDate | Date | required | - | Planned move-in date |
| duration | Number | required | - | Booking duration in months |
| payment.advanceAmount | Number | required | - | Advance paid |
| payment.totalRent | Number | required | - | Total rent amount |
| payment.razorpayOrderId | String | - | - | Razorpay order ID |
| payment.razorpayPaymentId | String | - | - | Razorpay payment ID |
| payment.razorpaySignature | String | - | - | HMAC signature |
| payment.status | String | enum: Pending/Paid/Refunded/Failed | Pending | Payment status |
| payment.paidAt | Date | - | - | Payment timestamp |
| status | String | enum: Pending/Confirmed/Active/Completed/Cancelled | Pending | Booking status |
| cancellation.requestedAt | Date | - | - | Cancellation request time |
| cancellation.reason | String | - | - | Cancellation reason |
| cancellation.refundStatus | String | enum: Not Applicable/Processing/Refunded | Not Applicable | Refund state |
| cancellation.refundId | String | - | - | Razorpay refund ID |
| bookingType | String | enum: Regular/Trial | Regular | Booking type |
| createdAt | Date | - | Date.now | Creation date |

---

### 5.5 Review Collection

**Model file:** server/models/Review.js

| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| _id | ObjectId | PK | auto | MongoDB primary key |
| property | ObjectId | required, ref: Property | - | Reviewed property |
| reviewer | ObjectId | required, ref: User | - | Review author |
| booking | ObjectId | optional, ref: Booking | - | Associated booking |
| ratings.vibe | Number | required, min:1, max:5 | - | Vibe/atmosphere rating |
| ratings.cleanliness | Number | required, min:1, max:5 | - | Cleanliness rating |
| ratings.food | Number | optional, min:1, max:5 | - | Food quality rating |
| ratings.ownerBehaviour | Number | required, min:1, max:5 | - | Owner behaviour rating |
| ratings.location | Number | required, min:1, max:5 | - | Location rating |
| comment | String | required, minlength:20 | - | Review text |
| media | [{url, type}] | - | [] | Review photos/videos |
| isVerified | Boolean | - | false | Verified booking review |
| createdAt | Date | - | Date.now | Review date |

---

## 6. Complete API Documentation

### 6.1 Authentication API — /api/auth

| Method | Route | Auth Required | Request Body | Response |
|--------|-------|---------------|--------------|----------|
| POST | /api/auth/register | None | {name, email, password, phone, role} | {success, token, user} |
| POST | /api/auth/login | None | {email, password} | {success, token, user} |
| GET | /api/auth/me | JWT | - | {success, user} |
| PUT | /api/auth/profile | JWT | {name, phone, preferences} | {success, user} |

---

### 6.2 Properties API — /api/properties

| Method | Route | Auth Required | Query/Body | Response |
|--------|-------|---------------|------------|----------|
| GET | /api/properties/stats | None | - | {success, stats: {totalProperties, totalCities, totalTenants, totalBookings}} |
| GET | /api/properties/featured | None | - | {success, properties[]} |
| GET | /api/properties/recommend | None | ?city&type&budget&gender&amenities | {success, source, properties[]} |
| GET | /api/properties/my | Owner JWT | - | {success, properties[]} |
| GET | /api/properties | None | ?city&type&gender&minPrice&maxPrice&sort&veg&noAlcohol&noSmoking&nightShift&womenFriendly&amenities&page&limit | {success, total, pages, properties[]} |
| GET | /api/properties/:id | None | - | {success, property, recommendations[]} |
| POST | /api/properties | Owner JWT | FormData: name, type, gender, description, address (JSON), pricing (JSON), amenities (JSON), rules (JSON), availability (JSON), files (photos/videos/tour360) | {success, property} |
| PUT | /api/properties/:id | Owner/Admin JWT | FormData (same as POST) | {success, property} |
| DELETE | /api/properties/:id | Owner/Admin JWT | - | {success, message} |
| PUT | /api/properties/:id/save | User JWT | - | {success, saved, savedProperties[]} |

**Search Filter Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| city | String | City name (regex match) |
| type | String | PG / Hostel / Flat / Cot |
| gender | String | Boys / Girls / Family |
| minPrice | Number | Minimum monthly rent |
| maxPrice | Number | Maximum monthly rent |
| sort | String | price_asc / price_desc / rating / createdAt |
| veg | Boolean | Vegetarian only |
| noAlcohol | Boolean | No alcohol rule |
| noSmoking | Boolean | No smoking rule |
| nightShift | Boolean | Night shift friendly |
| womenFriendly | Boolean | Women-friendly verified |
| amenities | String | Comma-separated amenity list |
| page | Number | Page number (default: 1) |
| limit | Number | Results per page (default: 10) |

---

### 6.3 Bookings API — /api/bookings

| Method | Route | Auth Required | Request Body | Response |
|--------|-------|---------------|--------------|----------|
| GET | /api/bookings/my | User JWT | - | {success, bookings[]} |
| GET | /api/bookings/owner | Owner JWT | - | {success, bookings[]} |
| POST | /api/bookings/trial | User JWT | {propertyId, moveInDate} | {success, booking, trialAmount} |
| GET | /api/bookings/:id | JWT | - | {success, booking} |

---

### 6.4 Payments API — /api/payments

| Method | Route | Auth Required | Request Body | Response |
|--------|-------|---------------|--------------|----------|
| POST | /api/payments/create-order | User JWT | {propertyId, moveInDate, duration, bookingType} | {success, orderId, amount, bookingId, key} |
| POST | /api/payments/verify | User JWT | {razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId} | {success, message, booking} |
| POST | /api/payments/refund/:bookingId | User JWT | - | {success, message, refundId} |
| POST | /api/payments/webhook | None (Razorpay) | Razorpay event payload | {status: 'ok'} |

---

### 6.5 Admin API — /api/admin (all require Admin JWT)

| Method | Route | Query/Body | Response |
|--------|-------|------------|----------|
| GET | /api/admin/stats | - | {success, stats{12 metrics}, recentBookings[], recentProperties[], monthlyBookings[]} |
| GET | /api/admin/properties | ?status&city&type&page&limit | {success, properties[], total, pages} |
| GET | /api/admin/properties/pending | - | {success, properties[]} |
| PUT | /api/admin/properties/:id/status | {verificationStatus} | {success, property, message} |
| DELETE | /api/admin/properties/:id | - | {success, message} |
| GET | /api/admin/users | ?role&search&page&limit | {success, users[], total, pages} |
| DELETE | /api/admin/users/:id | - | {success, message} |
| PUT | /api/admin/users/:id/role | {role} | {success, user, message} |
| GET | /api/admin/bookings | ?status&page&limit | {success, bookings[], total, pages} |
| GET | /api/admin/reviews | ?page&limit | {success, reviews[], total, pages} |
| DELETE | /api/admin/reviews/:id | - | {success, message} |
| GET | /api/admin/export/:type | type: all/properties/pending/owners/users/bookings | CSV blob (UTF-8 BOM) |

**Admin Stats Response (12 metrics):**

| Metric | Description |
|--------|-------------|
| totalProperties | All properties in DB |
| verifiedProperties | Properties with Verified status |
| pendingProperties | Properties awaiting approval |
| rejectedProperties | Rejected properties |
| totalUsers | Users with role=user |
| totalOwners | Users with role=owner |
| totalBookings | All bookings |
| confirmedBookings | Bookings with Confirmed status |
| totalRevenue | Sum of all paid booking amounts |
| totalReviews | All reviews |
| totalCities | Distinct cities with active properties |
| verificationRate | verifiedProperties / totalProperties * 100 |

---

### 6.6 Chatbot API — /api/chatbot

| Method | Route | Auth Required | Request Body | Response |
|--------|-------|---------------|--------------|----------|
| POST | /api/chatbot/message | None | {message, lang} | {success, response} |

**lang values:** en (English), hi (Hindi), mr (Marathi)

---

### 6.7 Reviews API — /api/reviews

| Method | Route | Auth Required | Request Body | Response |
|--------|-------|---------------|--------------|----------|
| POST | /api/reviews | User JWT | {propertyId, bookingId, ratings: {vibe, cleanliness, food, ownerBehaviour, location}, comment} | {success, review} |
| GET | /api/reviews/:propertyId | None | - | {success, reviews[]} |

---

### 6.8 Rent Trend API — /api/rent-trend

| Method | Route | Auth Required | Query | Response |
|--------|-------|---------------|-------|----------|
| GET | /api/rent-trend | None | ?city&type&area | {success, trend, trendLabel, trendColor, changePct, chartData[], stats, insight} |

**Response Fields:**

| Field | Description |
|-------|-------------|
| trend | rising / falling / stable |
| trendLabel | Human-readable label |
| trendColor | CSS color class |
| changePct | Percentage change over 6 months |
| chartData[] | Array of {month, avgRent} for bar chart |
| stats | {min, max, avg, count} |
| insight | Natural language insight string |

---

### 6.9 Similar to Me API — /api

| Method | Route | Auth Required | Request | Response |
|--------|-------|---------------|---------|----------|
| GET | /api/similar-to-me | User JWT | - | {success, properties[], profile} |
| POST | /api/search-history | User JWT | {query} | {success} |

---

### 6.10 Python ML Service API — Port 5001

| Method | Route | Request Body | Response |
|--------|-------|--------------|----------|
| GET | /health | - | {status, version, endpoints[]} |
| POST | /recommend | {city, budget, type, gender, amenities[], womenFriendly, veg, nightShift, excludeId, limit} | {success, count, recommendations[]} |
| POST | /vibe-score | {userPreferences, propertyData} | {success, vibeScore} |
| POST | /budget-suggestion | {city, type} | {success, suggestion: {min, max, recommended, insight}} |
| POST | /similar | {propertyId, city, type, budget, limit} | {success, count, similar[]} |

---

## 7. Authentication and Security

### 7.1 JWT Authentication Flow

```
1. User submits credentials to POST /api/auth/login
2. Server validates email + bcrypt.compare(password, hash)
3. Server signs JWT: jwt.sign({id: user._id}, JWT_SECRET, {expiresIn: JWT_EXPIRE})
4. Token returned to client in response body
5. Client stores token in localStorage as 'aashray_token'
6. Axios interceptor reads token and injects: Authorization: Bearer <token>
7. Every protected request passes through protect middleware
8. protect: extracts Bearer token, calls jwt.verify(), attaches req.user
9. authorize(...roles): checks req.user.role against allowed roles array
10. 401 response: Axios interceptor clears localStorage, redirects to /login
```

### 7.2 Role-Based Access Control (RBAC)

| Route Category | Required Role | Middleware Chain |
|----------------|---------------|-----------------|
| /api/auth/me | Any authenticated | protect |
| /api/auth/profile | Any authenticated | protect |
| /api/properties/my | owner | protect, authorize('owner') |
| POST /api/properties | owner | protect, authorize('owner') |
| PUT/DELETE /api/properties/:id | owner or admin | protect, authorize('owner', 'admin') |
| /api/bookings/my | user | protect, authorize('user') |
| /api/bookings/owner | owner | protect, authorize('owner') |
| /api/bookings/trial | user | protect, authorize('user') |
| /api/payments/* | user | protect |
| /api/admin/* | admin | protect, authorize('admin') |
| /api/reviews POST | user | protect |
| /api/similar-to-me | Any authenticated | protect |
| /api/search-history | Any authenticated | protect |

### 7.3 Security Middleware

| Middleware | Package | Configuration | Purpose |
|-----------|---------|---------------|---------|
| Helmet | helmet 7.1.0 | crossOriginResourcePolicy: false | 15+ HTTP security headers |
| CORS | cors 2.8.5 | origin: [CLIENT_URL, localhost:5174] | Cross-origin request control |
| Rate Limiting | express-rate-limit 7.1.5 | 200 req / 15 min per IP | Brute force protection |
| Body Parser | express built-in | limit: 50mb | Request size limit |
| Static Files | express.static | /uploads path | Serve uploaded media |

### 7.4 Password Security

- Algorithm: bcrypt with 12 salt rounds
- Implementation: Mongoose pre-save hook on User model
- The password field has select: false — never returned in queries by default
- comparePassword() instance method uses bcrypt.compare()

### 7.5 Payment Security

- Razorpay signature verification uses HMAC-SHA256
- Formula: HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)
- Expected signature compared with received signature using === (constant-time comparison)
- Mismatch returns HTTP 400 with error message

### 7.6 Admin Security

- Admin role cannot be self-registered (downgraded to 'user' in register controller)
- Admin cannot delete other admin accounts (checked in deleteUser controller)
- All admin routes require both protect AND authorize('admin') middleware

### 7.7 MongoDB Validator Bypass

On server startup, collection validators are cleared via collMod command:
```javascript
await db.command({ collMod: 'properties', validator: {}, validationLevel: 'off' });
```
This prevents MongoDB-level JSON schema validators from blocking Mongoose inserts.
Mongoose-level validation still runs normally.

### 7.8 Environment Variables

| Variable | Service | Description |
|----------|---------|-------------|
| PORT | Server | Express server port (default: 5000) |
| MONGO_URI | Server | MongoDB connection string |
| JWT_SECRET | Server | JWT signing secret |
| JWT_EXPIRE | Server | JWT expiry duration (e.g., 7d) |
| CLIENT_URL | Server | Frontend URL for CORS whitelist |
| RAZORPAY_KEY_ID | Server | Razorpay public key |
| RAZORPAY_KEY_SECRET | Server | Razorpay secret key (HMAC signing) |
| PYTHON_SERVICE_URL | Server | ML service URL (default: http://localhost:5001) |
| EMAIL_HOST | Server | SMTP host for Nodemailer |
| EMAIL_PORT | Server | SMTP port |
| EMAIL_USER | Server | SMTP username |
| EMAIL_PASS | Server | SMTP password |
| MONGO_URI | Python | MongoDB connection string for ML service |
| PORT | Python | Flask service port (default: 5001) |

---

## 8. Key Algorithms

### 8.1 ML Recommendation Engine (Cosine Similarity)

**File:** python-recommender/recommender.py

**Step-by-step:**

**Step 1 — Pre-filter MongoDB:**
Query: isActive=true, verificationStatus=Verified, city (regex), type, gender, budget <= budget*1.2, womenFriendly, veg, nightShift, excludeId. Fetch up to 50 candidates.

**Step 2 — Build 27-dimensional property feature vectors:**

| Dimension | Index | Description |
|-----------|-------|-------------|
| budget_score | [0] | 1.0 - (rent/budget)*0.3 if within budget; penalised if over |
| type_PG | [1] | 1 if type=PG, else 0 |
| type_Hostel | [2] | 1 if type=Hostel, else 0 |
| type_Flat | [3] | 1 if type=Flat, else 0 |
| type_Cot | [4] | 1 if type=Cot, else 0 |
| gender_Boys | [5] | 1 if gender=Boys, else 0 |
| gender_Girls | [6] | 1 if gender=Girls, else 0 |
| gender_Family | [7] | 1 if gender=Family, else 0 |
| city_match | [8] | 1 if city matches, else 0 |
| rating_norm | [9] | ratings.overall / 5.0 |
| verified | [10] | 1 if Verified, else 0 |
| women_friendly | [11] | 1 if womenFriendly.isVerified, else 0 |
| veg | [12] | 1 if rules.veg, else 0 |
| night_shift | [13] | 1 if rules.nightShiftFriendly, else 0 |
| amenity_AC | [14] | 1 if AC in amenities, else 0 |
| amenity_WiFi | [15] | 1 if WiFi in amenities, else 0 |
| amenity_Food | [16] | 1 if Food in amenities, else 0 |
| amenity_Laundry | [17] | 1 if Laundry in amenities, else 0 |
| amenity_CCTV | [18] | 1 if CCTV in amenities, else 0 |
| amenity_Parking | [19] | 1 if Parking in amenities, else 0 |
| amenity_Gym | [20] | 1 if Gym in amenities, else 0 |
| amenity_Fridge | [21] | 1 if Fridge in amenities, else 0 |
| amenity_Geyser | [22] | 1 if Geyser in amenities, else 0 |
| amenity_TV | [23] | 1 if TV in amenities, else 0 |
| amenity_Attached Washroom | [24] | 1 if Attached Washroom in amenities, else 0 |
| amenity_Power Backup | [25] | 1 if Power Backup in amenities, else 0 |
| amenity_Security | [26] | 1 if Security in amenities, else 0 |

**Step 3 — Build user preference vector (same 27 dims):**
- budget_score = 0.8 (user wants properties at ~80% of budget)
- type/gender: one-hot if specified, else equal weights (0.25 / 0.33)
- city_match = 1.0 (user always wants city match)
- rating_norm = 0.8 (user prefers high-rated)
- verified = 1.0
- women_friendly/veg/night_shift = 1.0 if requested, else 0.5
- amenities: 1.0 if in preferences, else 0.3 (mild preference for all)

**Step 4 — Cosine Similarity:**
```python
similarities = cosine_similarity(user_vec.reshape(1,-1), prop_matrix)[0]
```

**Step 5 — Composite Score:**
```
composite = cos_sim + city_bonus(0.05) + type_bonus(0.05) + budget_bonus(0.05) + rating_bonus(up to 0.05)
composite = min(composite, 1.0)
```

**Step 6 — VibeScore:**
```
vibeScore = max(40, min(100, composite * 100))
```
Floor at 40 ensures no property ever shows a discouraging score.

**Step 7 — Sort and Return:**
Sort by composite descending, return top-N with vibeScore attached.

---

### 8.2 Rent Trend Analysis

**File:** server/controllers/rentTrendController.js

**Step 1:** Fetch all active verified properties for the given city/type combination.

**Step 2:** Create 6 monthly buckets for the last 6 months (current month and 5 prior).

**Step 3:** Assign each property to its createdAt month bucket.

**Step 4:** Calculate average rent per bucket. Fill empty buckets with the overall average rent.

**Step 5:** Calculate percentage change:
```
changePct = ((avg(last3months) - avg(first3months)) / avg(first3months)) * 100
```

**Step 6:** Classify trend:
- changePct > 3%: trend = "rising" (red color)
- changePct < -3%: trend = "falling" (green color)
- else: trend = "stable" (blue color)

**Output:** {trend, trendLabel, trendColor, changePct, chartData[6], stats{min,max,avg,count}, insight}

---

### 8.3 Similar to Me Personalisation

**File:** server/controllers/similarController.js

**Step 1:** Read user.searchHistory (last 20 entries from MongoDB).

**Step 2:** Parse each query JSON string, extract city and type fields.

**Step 3:** Count frequency of each city and type across all history entries.

**Step 4:** topCity = city with highest frequency; topType = type with highest frequency.

**Step 5:** Query MongoDB:
```
{
  isActive: true,
  verificationStatus: 'Verified',
  'address.city': regex(topCity),
  type: topType,
  'pricing.monthly': { $lte: user.preferences.budget * 1.2 },
  _id: { $nin: user.savedProperties }
}
```

**Step 6 — Fallback:** If no results, relax to price <= budget*1.5, remove city/type filter.

---

### 8.4 Chatbot NLP Intent Detection

**File:** server/controllers/chatbotController.js

**Step 1:** Lowercase and trim the incoming message.

**Step 2:** Extract entities:
- City: match against DB distinct city list (case-insensitive)
- Budget: regex /(d+)s*k/ for "8k" format; /(d[d,]{2,})/ for "8000" format (4+ digits to avoid matching "3 BHK")
- Type: keyword match (pg, hostel, flat/apartment/bhk, cot/bed space)

**Step 3:** Detect language:
- No Devanagari script: use provided lang param (default: en)
- Devanagari present: check Marathi word list [ahe, aahet, mala, tumhi, namaskar, bhade, malmatta, shehar, partava, kholi, kasa, kiti, sanga]
- If Marathi word found: lang = mr; else lang = hi

**Step 4:** Evaluate 20 intent flags in priority order (critical ordering prevents false matches):
- isOwner checked BEFORE isSearch (prevents "list my property" matching "list")
- isRefund has !isTrial guard (prevents "trial refund" matching refund)
- isBooking uses word boundary /book/ (prevents "Facebook" matching)

**Step 5:** Execute live MongoDB queries for matched intent (counts, property lists, stats).

**Step 6:** Build response from R[lang][intent]() template function.

**Step 7:** Return {success: true, response: string}.

---

### 8.5 Razorpay Payment Verification

**File:** server/controllers/paymentController.js

**Step 1:** Receive from client: razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId.

**Step 2:** Construct sign string:
```
sign = razorpay_order_id + "|" + razorpay_payment_id
```

**Step 3:** Compute expected signature:
```javascript
const expectedSign = crypto
  .createHmac('sha256', RAZORPAY_KEY_SECRET)
  .update(sign)
  .digest('hex');
```

**Step 4:** Compare signatures:
```javascript
if (expectedSign === razorpay_signature) { // valid }
```

**Step 5 — On match:**
- booking.payment.status = 'Paid'
- booking.payment.paidAt = Date.now()
- booking.status = 'Confirmed'
- property.availability.availableRooms -= 1
- Save both documents

**Step 6 — On mismatch:** Return HTTP 400 with error message.

---

### 8.6 Property Search and Filter

**File:** server/controllers/propertyController.js — getAllProperties()

**Step 1:** Build base query:
```javascript
{ isActive: true, verificationStatus: 'Verified' }
```

**Step 2:** Add optional filters:
- type: exact match
- gender: exact match
- city: { $regex: city, $options: 'i' }
- price range: { $gte: minPrice, $lte: maxPrice }

**Step 3:** Add lifestyle flags (if truthy in query):
- rules.veg: true
- rules.noAlcohol: true
- rules.noSmoking: true
- rules.nightShiftFriendly: true
- womenFriendly.isVerified: true

**Step 4:** Add amenities filter (ALL must be present):
```javascript
amenities: { $all: amenitiesList }
```

**Step 5:** Apply sort:
- price_asc: { 'pricing.monthly': 1 }
- price_desc: { 'pricing.monthly': -1 }
- rating: { 'ratings.overall': -1 }
- default: { createdAt: -1 }

**Step 6:** Paginate:
```javascript
.skip((page - 1) * limit).limit(limit)
```

---

## 9. Multilingual System

### 9.1 Overview

AAshray supports three languages throughout the entire application:

| Language | Code | Native Label | Flag |
|----------|------|--------------|------|
| English | en | English | UK flag |
| Hindi | hi | हिंदी | India flag |
| Marathi | mr | मराठी | Orange circle |

### 9.2 Architecture

**LanguageContext (client/src/context/LanguageContext.jsx):**
- Stores current language in React state
- Persists to localStorage under key 'aashray_lang'
- Provides changeLang(code) function
- Exports LANGUAGES array with code, label, nativeLabel, flag

**translations.js (client/src/i18n/translations.js):**
- T object with en/hi/mr keys
- Covers sections: nav, home, search, login, register, chatbot, common, dashboard
- useT(lang) hook returns T[lang] || T.en (English fallback)

**Navbar Language Switcher:**
- Dropdown with flag icons and native labels
- Available on both desktop and mobile
- Checkmark indicator on currently active language
- Calls changeLang() from LanguageContext

### 9.3 Components Using Multilingual System

| Component/Page | Multilingual Elements |
|----------------|----------------------|
| Navbar.jsx | Language switcher dropdown, nav links |
| Home.jsx | Hero text, section headings, CTA buttons |
| Search.jsx | Search placeholder, filter labels, results text |
| Login.jsx | Form labels, button text, error messages |
| Register.jsx | Form labels, role selector, button text |
| UserDashboard.jsx | Tab labels, section headings |
| Chatbot.jsx | Greeting message, quick reply buttons, sends lang to backend |
| PropertyCard.jsx | Badge labels, button text |

### 9.4 Chatbot Language Detection

The chatbot uses a two-stage language detection algorithm:

**Stage 1 — Script Detection:**
```javascript
if (!/[ऀ-ॿ]/.test(msg)) return provided || 'en';
```
If no Devanagari Unicode characters found, use the provided lang parameter (defaults to 'en').

**Stage 2 — Hindi vs Marathi Disambiguation:**
```javascript
const mr = ['ahe', 'aahet', 'mala', 'tumhi', 'namaskar', 'bhade',
            'malmatta', 'shehar', 'partava', 'kholi', 'kasa', 'kiti', 'sanga'];
return mr.some(w => msg.includes(w)) ? 'mr' : 'hi';
```
If any Marathi-specific word is found, classify as Marathi; otherwise Hindi.

### 9.5 Chatbot Response Templates (R Object)

The R object in chatbotController.js contains template functions for all 20 intents in all 3 languages:

```javascript
R = {
  en: { greeting, noProps, foundProps, cityInfo, pricing, booking,
        refund, trial, women, owner, reviews, cities, amenity, vibe,
        contact, stats, nightShift, veg, agreement, fallback },
  hi: { /* same 20 keys in Hindi */ },
  mr: { /* same 20 keys in Marathi */ }
}
```

Each template function receives live data from MongoDB queries and returns a formatted string response.

### 9.6 Language Persistence

- Language preference stored in localStorage key 'aashray_lang'
- Persists across browser sessions
- Chatbot greeting resets on language change via useEffect([lang])
- Backend receives lang in every chatbot request body

---

## 10. Admin Panel

### 10.1 Overview

The Admin Dashboard (client/src/pages/AdminDashboard.jsx) provides complete platform management through 7 tabs.

### 10.2 KPI Statistics (Overview Tab)

**8 Primary KPI Cards:**

| KPI | Description |
|-----|-------------|
| Total Properties | All properties in the system |
| Pending Approval | Properties awaiting verification |
| Verified | Active verified properties |
| Total Users | Registered tenant accounts |
| Owners | Registered owner accounts |
| Bookings | Total bookings made |
| Revenue (INR) | Total revenue from paid bookings |
| Reviews | Total reviews submitted |

**3 Summary Cards:**
- Verification Rate % (verified / total * 100)
- Total Revenue (formatted in INR)
- Pending Actions count

**Monthly Bookings Chart:** Bar chart showing booking volume for last 6 months.

### 10.3 Tab Structure

| Tab | Content | Key Actions |
|-----|---------|-------------|
| Overview | KPI cards, monthly chart, recent activity | View only |
| Pending | Properties awaiting verification with full details | Verify / Reject |
| Properties | Paginated table (15/page), filter by status/city/type | Verify / Reject / Delete |
| Users | Paginated table, search by name/email/phone, filter by role | Change Role / Delete |
| Bookings | Paginated table, filter by status | View details |
| Reviews | Paginated table, all 4 rating dimensions | Delete |
| Export | 6 CSV export types | Download CSV |

### 10.4 Property Verification Workflow

1. Owner submits property (verificationStatus: Pending, isActive: false)
2. Admin sees property in Pending tab with full details (photos, address, pricing)
3. Admin clicks Verify: verificationStatus = Verified, isActive = true
4. Property now appears in search results for tenants
5. Admin clicks Reject: verificationStatus = Rejected, isActive remains false
6. Confirm-delete modal prevents accidental deletions

### 10.5 User Management

- Paginated table with 15 users per page
- Search by name, email, or phone number
- Filter by role (user / owner / admin)
- Inline role change dropdown (user <-> owner)
- Delete user (admin accounts cannot be deleted)

### 10.6 CSV Export

| Export Type | Contents |
|-------------|---------|
| all | All platform data combined |
| properties | All properties with owner details |
| pending | Only pending properties |
| owners | All owner accounts |
| users | All tenant accounts |
| bookings | All bookings with payment details |

All CSV files include UTF-8 BOM (\uFEFF) prepended for Excel compatibility with Indian language characters (Hindi/Marathi names in property and user data).

### 10.7 Admin API Routes

All routes under /api/admin require: protect middleware + authorize('admin') middleware.

```javascript
router.use(protect, authorize('admin'));
```

This ensures no admin endpoint can be accessed without a valid admin JWT.

---

## 11. Notable Implementation Details

### 11.1 Chatbot Intent Priority Fix

**Problem:** "list my property" was being caught by the isSearch intent (which checks for "list" keyword) instead of the isOwner intent.

**Solution:** isOwner flag is evaluated BEFORE isSearch in the intent priority chain:
```javascript
// Owner intent — check BEFORE isSearch to avoid "list my property" being caught by "list"
const isOwner = msg.includes('list my') || msg.includes('add property') || ...
// ... later in priority order ...
} else if (isOwner) {
  // handled first
} else if (isSearch) {
  // only reached if not owner intent
}
```

### 11.2 Budget Extraction Regex

**Problem:** "3 BHK" was being matched as a budget of 3000 by a naive number regex.

**Solution:** Two-stage regex:
```javascript
const kMatch = msg.match(/(d+)s*k/);        // matches "8k" -> 8000
if (kMatch) return parseInt(kMatch[1]) * 1000;
const numMatch = msg.match(/(d[d,]{2,})/);    // matches 4+ digit numbers only
```
The second regex requires at least 4 characters (digit + 2 more), so "3" in "3 BHK" is never matched.

### 11.3 3-Day Trial Stay Feature

- Prominent purple card on PropertyDetails page
- Trial amount = 10% of monthly rent
- bookingType: 'Trial' stored in Booking document
- Supported in both createOrder (payment flow) and createTrialBooking (direct booking)
- Full refund policy if tenant is not satisfied

### 11.4 MonthlyPaymentWidget — 4 Payment Plans

| Plan | Description | Advance |
|------|-------------|---------|
| Full | Single payment | 30% of monthly |
| Split-2 | Two equal payments | 15% + 15% |
| Split-3 | Three equal payments | 10% + 10% + 10% |
| EMI-6 | 6 monthly installments | 1.5% interest/month |

Each plan shows a detailed payment schedule with dates and amounts.

### 11.5 VibeMatch Score Display

- **PropertyDetails:** Circular SVG gauge (VibeGauge component) with score breakdown bars for each dimension
- **PropertyCard:** Pill badge with color coding:
  - 85+ = Excellent (emerald green)
  - 70-84 = Good (sky blue)
  - 55-69 = Fair (amber)
  - Below 55 = Low (red)
- **RecommendationWidget:** VibeBadge circular SVG with score

### 11.6 360 Virtual Tour

- Owner uploads a video file via multer (stored in server/uploads/videos/)
- URL stored in property.media.virtualTour
- PropertyDetails shows a "360 Tour" button when virtualTour URL exists
- Clicking opens a modal with a video player

### 11.7 Property Creation with FormData

Property creation uses multipart/form-data because it includes file uploads:
```javascript
// Nested objects are JSON-stringified before appending to FormData
formData.append('address', JSON.stringify(addressObj));
formData.append('pricing', JSON.stringify(pricingObj));
formData.append('amenities', JSON.stringify(amenitiesArray));
// Files appended directly
formData.append('photos', file);
formData.append('tour360', videoFile);
```
Multer uses .fields() to handle multiple file types simultaneously.

### 11.8 MongoDB Validator Cleanup

On every server startup, collection-level JSON schema validators are cleared:
```javascript
await db.command({ collMod: 'properties', validator: {}, validationLevel: 'off' });
```
This prevents conflicts between MongoDB-level validators (set by older migrations) and Mongoose schema validation. Mongoose validation still runs normally.

### 11.9 Search History Persistence

- Search.jsx calls POST /api/search-history after every property fetch for logged-in users
- searchHistory array capped at 20 entries (oldest removed when limit reached)
- Used by SimilarToMeWidget to build personalised recommendations
- Shown at top of UserDashboard as horizontal scroll cards

### 11.10 Admin CSV Export with UTF-8 BOM

```javascript
const BOM = '﻿';
res.setHeader('Content-Type', 'text/csv; charset=utf-8');
res.send(BOM + csvContent);
```
The UTF-8 BOM ensures Microsoft Excel correctly interprets Indian language characters (Hindi/Marathi names, city names) without garbling.

### 11.11 WhatsApp Integration

PropertyDetails includes a direct WhatsApp link:
```javascript
const waLink = 'https://wa.me/' + ownerPhone + '?text=' + encodeURIComponent(message);
```
Pre-filled message includes property name and tenant's interest.

### 11.12 Rent Negotiation Feature

PropertyDetails includes a "Send Best Offer" section where tenants can propose a custom rent amount to the owner. This is a UI feature that generates a pre-filled WhatsApp/email message.

### 11.13 Move-in Checklist

PropertyDetails right column includes a static move-in checklist to help tenants prepare:
- Verify documents
- Check amenities
- Inspect room condition
- Confirm rules
- Sign agreement

### 11.14 Booking Modal Receipt Screen

After successful Razorpay payment verification, BookingModal transitions to a receipt screen showing:
- Booking ID
- Property name and address
- Move-in date
- Duration
- Amount paid
- Payment ID

### 11.15 RecommendationWidget Source Badge

RecommendationWidget displays an "ML" badge when the recommendations came from the Python ML service (source='ml'). When the ML service is unavailable and Express falls back to DB sort, no ML badge is shown.

---

*Document generated from source code analysis of AAshray v1.0.0*
*Last updated: 2025*
