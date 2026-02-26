# CLAUDE.md — FitLife Hub

## Project Overview

FitLife Hub is a comprehensive fitness and nutrition platform with two major components:

1. **Web Application** — A full-stack MERN app (MongoDB, Express, React, Node.js) for workout tracking, coaching, AI-powered form analysis, meal planning, progress tracking, real-time messaging, and payments.
2. **Nutrition PDF Generator** — A Python tool that generates personalized nutrition plan PDFs using the Serious Shift protocol, based on InBody analysis and member data.

## Repository Structure

```
fitlifehub/
├── client/                          # React frontend
│   ├── .env.example                 # Client env template
│   ├── package.json
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   └── src/
│       ├── App.js                   # Root component with routing
│       ├── index.js                 # Entry point
│       ├── components/
│       │   └── Layout.js            # App shell (nav, sidebar, footer)
│       ├── context/
│       │   ├── AuthContext.js        # Auth state, login/logout/register
│       │   ├── MessageContext.js     # Real-time messaging state
│       │   └── NotificationContext.js # Push notification state
│       ├── pages/
│       │   ├── DashboardPage.js
│       │   ├── HomePage.js
│       │   ├── LoginPage.js
│       │   ├── RegisterPage.js
│       │   └── NotFoundPage.js
│       ├── services/
│       │   ├── api.js               # Axios instance + mock API
│       │   └── poseDetection.js     # TensorFlow.js pose estimation
│       └── utils/
│           └── theme.js             # MUI custom theme (green/blue)
├── server/                          # Node.js/Express backend
│   ├── .env.example                 # Server env template
│   ├── package.json
│   ├── server.js                    # Express app + Socket.io + DB setup
│   ├── config/
│   │   └── passport.js              # Passport local + JWT strategies
│   ├── middleware/
│   │   └── auth.js                  # isAuthenticated, isCoach, isAdmin, isCoachOrAdmin
│   ├── models/
│   │   ├── User.js                  # User/coach/admin with roles, profile, subscriptions
│   │   ├── Exercise.js              # Exercise catalog with muscle groups, media
│   │   ├── Progress.js              # Body measurements, nutrition, sleep, mood
│   │   └── Notification.js          # Push notifications with scheduling
│   ├── routes/
│   │   ├── auth.js                  # POST /register, /login; GET /current, /logout
│   │   ├── users.js                 # CRUD users, coaches, clients
│   │   ├── exercises.js             # Exercise catalog with search/filter
│   │   ├── foods.js                 # Food database with macros
│   │   ├── plans.js                 # Workout/diet/combined plans
│   │   ├── progress.js              # Progress tracking + stats
│   │   ├── messages.js              # Real-time conversations
│   │   ├── notifications.js         # Push + scheduled notifications
│   │   ├── payments.js              # Stripe checkout with coupons
│   │   └── poseDetection.js         # AI exercise form analysis
│   ├── scripts/
│   │   └── generate-vapid-keys.js   # Web Push VAPID key generator
│   └── utils/
│       └── notificationScheduler.js # node-cron scheduled notifications
├── data/                            # Nutrition PDF generator data
│   ├── members.csv                  # Member profiles
│   ├── inbody.csv                   # InBody analysis results
│   ├── meals_database.json          # Food items, macros, recipes, meal templates
│   └── template.docx                # Branded DOCX template (generated)
├── generate_nutrition_pdfs.py       # Python: main nutrition PDF generator
├── create_template.py               # Python: one-time template creator
├── requirements.txt                 # Python dependencies
├── package.json                     # Root: concurrently, npm scripts
├── run.sh                           # Startup script
├── start.sh                         # Startup script with dependency checks
├── README.md
└── CLAUDE.md
```

## Common Commands

### Web Application (MERN)

```bash
# Install all dependencies (root + server + client)
npm run install-all

# Run both frontend and backend in dev mode
npm run dev

# Run backend only (with nodemon)
npm run server

# Run frontend only
npm run client

# Build client for production
npm run build

# Generate VAPID keys for push notifications
npm run generate-vapid-keys

# Seed database with sample data
npm run seed
```

### Nutrition PDF Generator (Python)

```bash
# Install Python dependencies
pip install -r requirements.txt

# Generate the branded DOCX template (one-time)
python create_template.py

# Generate nutrition plans for all members
python generate_nutrition_pdfs.py

# Generate for a specific member
python generate_nutrition_pdfs.py --member M001

# Custom output directory
python generate_nutrition_pdfs.py --output ./plans
```

### Ports

- **Backend**: `9999` (default, configurable via PORT env var)
- **Frontend**: `3002` (set in client/package.json)
- Socket.io CORS allows `localhost:3000` and `localhost:3002`

## Architecture

### Web Application

**Frontend** (React 19 + MUI v6):
- React Router v7 for client-side routing
- Context API for state management (AuthContext, MessageContext, NotificationContext)
- `ProtectedRoute` component with role-based access (client, coach, admin)
- Axios with interceptors for auth token injection and auto-logout on 401
- TensorFlow.js (MoveNet) for real-time pose detection
- Chart.js for progress visualization
- Socket.io client for real-time features

**Backend** (Express + Mongoose):
- RESTful API under `/api/*` prefix
- Passport.js (local strategy + JWT) for authentication
- Role-based middleware: `isAuthenticated`, `isCoach`, `isAdmin`, `isCoachOrAdmin`
- Socket.io for real-time messaging, notifications, workout sessions, pose analysis
- Stripe for payment processing (with coupon codes: WELCOME10, SUMMER20)
- node-cron for scheduled notification delivery
- Web Push API for push notifications
- Mock DB mode (`USE_MOCK_DB=true`) for running without MongoDB

**Database** (MongoDB + Mongoose):
- `User` — roles (client/coach/admin), profile, coach-client relationships, push subscriptions
- `Exercise` — catalog with muscle groups, difficulty, media, text search index
- `Progress` — measurements, nutrition (macros, water), sleep, mood/energy/stress (1-10)
- `Notification` — types (system/reminder/message/custom), scheduling, read status

### Nutrition PDF Generator (Python)

| Class | Responsibility |
|---|---|
| `Config` | Protocol constants, file paths, meal distribution percentages |
| `MacroEngine` | TDEE calculation, daily macros (P/C/F), per-meal distribution |
| `MealSelector` | Loads meals_database.json, scales portions to hit macro targets |
| `DocumentAssembler` | Injects data into DOCX template via placeholder replacement |
| `PDFConverter` | DOCX-to-PDF conversion (LibreOffice > Pandoc > docx2pdf fallback) |
| `NutritionPlanGenerator` | Orchestrator: loads data, runs pipeline per member |

**Serious Shift Protocol:**
- Protein = LBM (kg) x 2.2g
- Fat = LBM (kg) x 0.8g
- Carbs = (TDEE - protein_cal - fat_cal) / 4, minus 10%
- All portions rounded to nearest 5g
- Meal distribution: Breakfast 25%, Snack 1 10%, Lunch 30%, Snack 2 10%, Dinner 25%
- Goal adjustments: Fat Loss -500 kcal, Muscle Gain +300, Recomposition/Maintenance +0

## API Routes

| Route | Methods | Auth | Description |
|-------|---------|------|-------------|
| `/api/auth` | POST, GET, PUT | Mixed | Register, login, logout, current user, profile update |
| `/api/users` | GET, PUT | Auth/Admin | User CRUD, list coaches/clients |
| `/api/exercises` | GET | Public | Exercise catalog with search, filter, pagination |
| `/api/foods` | GET | Public | Food database with macro info |
| `/api/plans` | GET | Public | Workout/diet/combined plans with pricing |
| `/api/progress` | GET | Auth | Progress tracking and statistics |
| `/api/messages` | GET, POST | Auth | Conversations and messages (Socket.io) |
| `/api/notifications` | GET, POST, PUT, DELETE | Auth | Push notifications, scheduling, read status |
| `/api/payments` | POST | Auth | Stripe checkout with coupon support |
| `/api/pose-detection` | GET, POST | Auth | AI form analysis, session saving |

## Environment Variables

### Server (`server/.env`)
| Variable | Purpose |
|----------|---------|
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | development / production |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `SESSION_SECRET` | Express session secret |
| `STRIPE_SECRET_KEY` | Stripe server key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook verification |
| `EMAIL_SERVICE` / `EMAIL_USER` / `EMAIL_PASSWORD` | Nodemailer config |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Web Push keys |
| `ENABLE_NOTIFICATIONS` | Toggle notification system |
| `USE_MOCK_DB` | Run without MongoDB (in-memory mock) |

### Client (`client/.env`)
| Variable | Purpose |
|----------|---------|
| `REACT_APP_API_URL` | Backend API base URL |
| `REACT_APP_STRIPE_PUBLISHABLE_KEY` | Stripe client key |
| `REACT_APP_FIREBASE_*` | Firebase config (6 vars) |
| `REACT_APP_VAPID_PUBLIC_KEY` | Web Push public key |
| `REACT_APP_ENABLE_POSE_DETECTION` | Toggle AI pose detection |
| `REACT_APP_ENABLE_NOTIFICATIONS` | Toggle notifications |
| `REACT_APP_ENABLE_OFFLINE_MODE` | Toggle offline support |

Copy `.env.example` files in both `server/` and `client/` to `.env` and fill in values.

## Conventions and Code Style

### JavaScript (Web App)
- ES6+ syntax: arrow functions, async/await, destructuring
- Functional React components with hooks (no class components)
- Context API for global state (not Redux)
- PascalCase for components and models (`DashboardPage.js`, `User.js`)
- camelCase for services and utilities (`poseDetection.js`, `notificationScheduler.js`)
- Express routes use `router.get/post/put/delete` pattern
- Auth middleware applied per-route, not globally
- Mock data fallbacks throughout routes for `USE_MOCK_DB` mode

### Python (PDF Generator)
- Type hints on function signatures
- Google-style docstrings on all public classes and methods
- Classes organized with `# ===` section dividers
- Constants in UPPER_SNAKE_CASE within the `Config` class
- Pathlib `Path` for all file paths
- CLI via `argparse`

### General
- `.env.example` files document all required environment variables
- No committed `.env` files (gitignored)
- `output/` directory is gitignored — never commit generated PDFs

## Important Notes for AI Assistants

- **No tests exist.** The `test` script just echoes an error. When adding features, consider adding tests.
- **No linter/formatter config.** The client uses Create React App's built-in ESLint. No explicit Prettier, ESLint, or ruff configs. If adding, prefer `ruff` for Python, keep CRA defaults for JS.
- **No CI/CD pipeline.** Heroku deployment is supported via `heroku-postbuild` script.
- **Mock DB mode is forced on** in `server.js` (line 4: `process.env.USE_MOCK_DB = 'true'`). Routes return mock data when MongoDB is unavailable.
- **The template.docx is generated**, not hand-crafted. Edit `create_template.py` and regenerate — do not edit the `.docx` binary directly.
- **Template placeholders** in the DOCX: `{{MEMBER_INFO_TABLE}}`, `{{MACROS_TABLE}}`, `{{MEALS_CONTENT}}`
- **PDF output naming**: `{FirstName}_{LastName}_SeriousShift_Plan.pdf`
- **Node.js requirement**: v14+ (see `engines` in root package.json)
- **Calorie calculations are order-sensitive**: protein and fat are calculated from LBM first, carbs are the remainder minus 10%. Do not change this order.
- **User roles**: `client`, `coach`, `admin` — role-based middleware guards routes
- **Socket.io events**: `join`, `message`, `notification`, `workout_update`, `pose_analysis`
