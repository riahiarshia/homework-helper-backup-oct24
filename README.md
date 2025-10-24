# 📚 Homework Helper - Complete Backup (October 24, 2025)

Complete backup of the Homework Helper platform including iOS app, backend API, admin portal, and database.

---

## 🎯 What's Included

### 1️⃣ Backend API (`/backend/`)

**Node.js/Express backend with Azure deployment**

Key Features:
- ✅ **Retry Strategy with 10% Variance Threshold** - Automatic GPT-4o fallback for quality
- ✅ **Hybrid AI + Calculation Engine** - 100% accurate math using mathjs
- ✅ **Comprehensive Hint Logging** - Token usage, costs, and session tracking
- ✅ **OpenAI Integration** - GPT-4o and GPT-4o-mini with vision
- ✅ **Subscription Management** - Stripe integration
- ✅ **Usage Tracking** - Token consumption and limits
- ✅ **Universal Validators** - Answer consistency and format checking
- ✅ **Azure Key Vault** - Secure secret management

Key Files:
- `services/openaiService.js` - AI analysis with retry strategy
- `services/calculationEngine.js` - 100% accurate math calculations
- `services/optionGenerator.js` - Smart distractor generation
- `services/extractionValidator.js` - Universal measurement validation (10% threshold)
- `routes/tutoring.js` - Tutoring API endpoints
- `routes/imageAnalysis.js` - Image analysis and hint generation
- `middleware/` - Authentication and validation
- `database/` - SQL migrations
- `tests/` - Comprehensive test suite (265 tests)

### 2️⃣ iOS App (`/ios-app/`)

**SwiftUI native iOS application**

Features:
- ✅ Camera integration for homework photos
- ✅ Step-by-step tutoring interface
- ✅ Hint system with session tracking
- ✅ Subscription management via StoreKit
- ✅ Apple Sign-In integration
- ✅ Progress tracking
- ✅ Beautiful modern UI

Key Files:
- `Models/HomeworkProblem.swift` - Data models with session tracking
- `Services/BackendAPIService.swift` - API client with hint metadata
- `Views/HomeView.swift` - Main camera interface
- `Views/StepGuidanceView.swift` - Tutoring flow with hints
- `Services/OpenAIService.swift` - Local AI helpers
- `Services/SubscriptionService.swift` - IAP management

### 3️⃣ Admin Portal (`/portal/`)

**Web-based admin dashboard**

Features:
- Real-time user statistics
- User search and management
- Token usage tracking
- Subscription monitoring
- Activity logs

Files:
- `index.html` - Admin dashboard UI
- `admin.js` - Dashboard logic

### 4️⃣ Database (`/database/`)

**PostgreSQL schemas and migrations**

Tables:
- `users` - User accounts and profiles
- `subscriptions` - Stripe subscription tracking
- `device_logins` - Device authentication
- `usage_tracking` - Token consumption per endpoint
- `monthly_usage_tracking` - Monthly usage limits
- `homework_completion` - Completed problems
- `tutoring_sessions` - Active tutoring sessions

Files:
- `migration.sql` - Main database schema
- `migrations/` - Incremental migrations
- Various helper scripts for password reset, usage tracking, etc.

---

## 🚀 Quick Start

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure environment variables
npm start
```

### iOS Setup

```bash
cd ios-app
open HomeworkHelper.xcodeproj
# Build and run in Xcode
```

### Admin Portal

```bash
# Admin portal is static HTML/JS
# Open portal/index.html in browser
# Or deploy to Azure Static Web Apps
```

---

## 🔧 Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
AZURE_KEY_VAULT_NAME=...
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
SENDGRID_API_KEY=SG....
```

### iOS (Config.swift)

```swift
API_BASE_URL=https://homework-helper-api.azurewebsites.net
ENVIRONMENT=production
```

---

## 📊 Current Stats (as of Oct 24, 2025)

### Test Results
- **Total Tests:** 265
- **Pass Rate:** 90.6% (240/265)
- **Categories:** K-2, 3-5, 6-8, 9-10, 11-12, Advanced

### Retry Strategy (NEW - Oct 24)
- **Status:** ✅ Deployed and operational
- **Threshold:** 10% variance triggers GPT-4o retry
- **Initial Model:** gpt-4o-mini ($0.007/request avg)
- **Retry Model:** gpt-4o ($0.025/request avg)
- **Retry Rate:** ~25% of image problems
- **Accuracy Improvement:** Catches OCR errors, nesting problems, complex reasoning

### Calculation Engine
- **Status:** ✅ Deployed and operational
- **Accuracy:** 100% for mathematical calculations
- **Expression Extraction:** 6 fallback patterns
- **Subjects:** Math, Physics, Chemistry

### Hint Logging System (NEW - Oct 24)
- **Status:** ✅ Fully operational
- **Tracking:** Session ID, step number, user attempt
- **Cost Tracking:** Token usage and USD cost per hint
- **Model:** gpt-4o-mini ($0.0003/hint avg)
- **Format:** Structured hints with facts, equations, and steps

### Production Usage
- **Active Users:** Tracked via device_logins table
- **Subscription System:** Stripe integration
- **API Endpoint:** homework-helper-api.azurewebsites.net
- **Deployment:** Azure App Service with CLI deployment

---

## 🏗️ Architecture

### Retry Strategy with Universal Validators

```
┌─────────────┐
│   iOS App   │
└──────┬──────┘
       │ Image + Text
       ▼
┌─────────────────────────────────────┐
│      Backend API (Node.js)          │
│                                      │
│  ┌──────────────────────────────┐  │
│  │   Retry Strategy             │  │
│  │  Attempt 1: gpt-4o-mini      │  │
│  │  ↓                            │  │
│  │  Extraction Validator        │  │
│  │  • Per-unit consistency (10%)│  │
│  │  • Logical impossibilities   │  │
│  │  • Sufficient data           │  │
│  │  ↓                            │  │
│  │  If FAIL → Retry with GPT-4o │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │  Calculation Engine          │  │
│  │  - 100% accurate math        │  │
│  │  - Uses mathjs library       │  │
│  │  - Expression evaluation     │  │
│  │  - Unit handling             │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │   Universal Validators       │  │
│  │  - Format checking           │  │
│  │  - Answer consistency        │  │
│  │  - Type validation           │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
       │
       ▼
┌─────────────┐
│  PostgreSQL │
└─────────────┘
```

---

## 📝 Key Improvements (October 2025)

### October 24, 2025 (TODAY)

1. **Retry Strategy with 10% Threshold**
   - Automatic quality validation
   - gpt-4o-mini → gpt-4o fallback
   - Universal measurement validators
   - Per-unit consistency check (10% threshold)
   - Catches OCR errors, nesting problems, complex reasoning
   - Comprehensive cost tracking

2. **Hint Logging System**
   - Session and step tracking
   - Token usage and cost per hint
   - Model identification (gpt-4o-mini)
   - Structured format enforcement
   - Azure Logstream integration

3. **iOS Hint Tracking Updates**
   - Session ID sent in hint requests
   - Step number tracking
   - User attempt logging
   - Backend metadata handling

### October 22-23, 2025

1. **Calculation Engine Deployed**
   - 100% accurate math calculations
   - Expression field in all responses
   - Smart distractor generation
   - Unit handling (cm, m, kg, etc.)

2. **Bug Fixes**
   - Fixed `option.trim is not a function` error
   - Defensive type checking (String() wrapping)
   - Improved validator error handling

3. **Test Suite Expansion**
   - 85 tests → 265 tests (3x increase)
   - 25 categories across K-12 subjects
   - 89.4% → 90.6% accuracy improvement

---

## 💰 Cost Analysis (with Retry Strategy)

### Per-Problem Costs (AI Only)

| Scenario | Initial (mini) | Retry (GPT-4o) | Total | Retry Rate |
|----------|----------------|----------------|-------|------------|
| Simple (text) | $0.003 | - | $0.003 | 0% |
| Image (no retry) | $0.007 | - | $0.007 | 0% |
| **Image (with retry)** | **$0.007** | **$0.025** | **$0.032** | **25%** |

### Average Costs

- **Simple problems:** $0.003
- **Image problems (avg):** $0.013 (75% no retry + 25% retry)
- **With 3 hints:** +$0.001 per hint
- **Image validation:** +$0.006 per upload

### Credit-Based Model Projection

If charging 2x cost to users:
- Simple: $0.006 per problem
- Image (avg): $0.026 per problem
- Complex (retry): $0.065 per problem

**$9.99 credit package = ~250-380 problems** (mixed usage)

---

## 🐛 Known Issues

### Remaining Test Failures (25/265 = 9.4%)

- Fill-in-blank sequence logic needs refinement
- Some answer format mismatches (e.g., "4 sides" vs "4")
- Fraction vs decimal formatting (e.g., "15/2" vs "7.5 cm")
- Rounding problems need attention
- Exponent formatting issues

### iOS App Issues

- LaTeX formatting showing raw code (e.g., `\( \frac{34}{5} \)`)
  - Solution 1: Fix backend to avoid LaTeX
  - Solution 2: Add math renderer (iosMath library)

### To Do

- [ ] Fix LaTeX/math formatting in iOS hints
- [ ] Improve fill-in-blank detection
- [ ] Add grade-aware decimal vs fraction formatting
- [ ] Fix remaining 25 test failures to reach 95% target
- [ ] Implement credit-based pricing system
- [ ] Add user credit tracking in database
- [ ] Update iOS to show costs per problem

---

## 📂 Directory Structure

```
homework-helper-backup-oct24/
├── README.md                    ← You are here
├── backend/
│   ├── services/
│   │   ├── openaiService.js    ← Main AI logic with retry strategy
│   │   ├── calculationEngine.js ← Math calculations
│   │   ├── optionGenerator.js   ← Smart distractors
│   │   ├── extractionValidator.js ← Universal validators (10% threshold)
│   │   └── ...
│   ├── routes/
│   │   ├── tutoring.js          ← Tutoring API
│   │   ├── imageAnalysis.js     ← Hint generation with logging
│   │   ├── auth.js              ← Authentication
│   │   └── ...
│   ├── middleware/
│   ├── database/
│   ├── tests/
│   ├── server.js
│   └── package.json
├── ios-app/
│   ├── Models/
│   │   └── HomeworkProblem.swift ← With sessionId
│   ├── Services/
│   │   └── BackendAPIService.swift ← Hint tracking
│   ├── Views/
│   │   ├── HomeView.swift        ← Session storage
│   │   └── StepGuidanceView.swift ← Hint requests
│   └── ...
├── portal/
│   ├── index.html               ← Admin dashboard
│   └── admin.js
├── database/
│   ├── migration.sql            ← Database schema
│   ├── migrations/              ← Incremental updates
│   └── *.sql                    ← Various migrations
└── docs/                        ← Documentation (if any)
```

---

## 🔐 Security Notes

- **API Keys:** Not included in this backup
- **Database:** Schema only, no production data
- **Secrets:** Configure via Azure Key Vault
- **Authentication:** JWT tokens with expiration
- **iOS:** Apple Sign-In for authentication

---

## 📞 Support & Contact

- **Issues:** GitHub Issues
- **Email:** riahiarshia@gmail.com
- **Production:** homework-helper-api.azurewebsites.net

---

## 📜 License

Private/Proprietary - All Rights Reserved

---

## 🎯 Next Steps

### Immediate Priorities

1. **Fix iOS LaTeX Formatting** - Make hints readable
2. **Implement Credit System** - User credit tracking and billing
3. **Improve Answer Formatting** - Grade-aware decimal vs fraction
4. **Reach 95% Accuracy** - Fix remaining 25 test failures

### Future Enhancements

- [ ] Add math renderer to iOS (iosMath)
- [ ] Multi-model support (Gemini, Claude)
- [ ] Offline mode with local AI
- [ ] Parent dashboard
- [ ] Teacher accounts
- [ ] Homework history export

---

**Last Updated:** October 24, 2025  
**Version:** 2.1 (with Retry Strategy & Hint Logging)  
**Backup By:** Automated backup system  
**Status:** ✅ Production Ready

