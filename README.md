# FitLifeHub

FitLifeHub is a comprehensive fitness and nutrition platform that combines the best features from FitCoach, fitcoach-react, NutriFit, and FitNutrition into a single unified application.

## Features

- **Workout Planning & Tracking**: Create and follow personalized workout plans
- **AI-Powered Form Analysis**: Get real-time feedback on your exercise form using pose detection
- **Nutrition Planning**: Plan meals and track your nutrition
- **Progress Tracking**: Monitor your fitness journey with detailed progress tracking
- **Coaching**: Connect with fitness coaches for personalized guidance
- **Community**: Join a community of fitness enthusiasts
- **Mobile-Friendly**: Access your fitness data on any device

## Tech Stack

- **Frontend**: React, Material-UI, TensorFlow.js
- **Backend**: Node.js, Express, MongoDB
- **Real-time Communication**: Socket.io
- **Authentication**: JWT, Passport.js
- **Payment Processing**: Stripe
- **Notifications**: Web Push API

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/fitlifehub.git
   cd fitlifehub
   ```

2. Install dependencies for the main project, server, and client:
   ```
   npm run install-all
   ```

3. Generate VAPID keys for web push notifications:
   ```
   npm run generate-vapid-keys
   ```
   This will generate the necessary VAPID keys for web push notifications and provide instructions on how to add them to your .env file.

4. Create a `.env` file in the server directory with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/fitlifehub
   JWT_SECRET=your_jwt_secret
   SESSION_SECRET=your_session_secret
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_email_password
   VAPID_PUBLIC_KEY=your_vapid_public_key
   VAPID_PRIVATE_KEY=your_vapid_private_key
   VAPID_SUBJECT=mailto:your_email@example.com
   ```

5. Create a `.env` file in the client directory with the following variables:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   REACT_APP_FIREBASE_PROJECT_ID=your_firebase_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
   REACT_APP_FIREBASE_APP_ID=your_firebase_app_id
   ```

### Running the Application

You can run the application using one of the following methods:

#### Method 1: Using the start script (Recommended)

1. Make the start script executable (if not already):
   ```
   chmod +x start.sh
   ```

2. Run the start script:
   ```
   ./start.sh
   ```
   
   This script will:
   - Check if Node.js and npm are installed
   - Verify if .env files exist
   - Install dependencies if needed
   - Start both the frontend and backend servers

3. Open your browser and navigate to `http://localhost:3000`

#### Method 2: Using npm

1. Start the development server (both frontend and backend):
   ```
   npm run dev
   ```

2. Open your browser and navigate to `http://localhost:3000`

### Seeding the Database

To populate the database with sample data:
```
npm run seed
```

## Project Structure

```
fitlifehub/
├── client/                 # Frontend React application
│   ├── public/             # Public assets
│   └── src/                # React source code
│       ├── components/     # Reusable components
│       ├── context/        # Context providers
│       ├── pages/          # Page components
│       ├── services/       # API services
│       └── utils/          # Utility functions
├── server/                 # Backend Node.js application
│   ├── config/             # Configuration files
│   ├── middleware/         # Express middleware
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   └── utils/              # Utility functions
└── package.json            # Project dependencies and scripts
```

## Deployment

### Heroku Deployment

1. Create a Heroku account and install the Heroku CLI
2. Login to Heroku:
   ```
   heroku login
   ```
3. Create a new Heroku app:
   ```
   heroku create fitlifehub
   ```
4. Add MongoDB add-on:
   ```
   heroku addons:create mongodb
   ```
5. Set environment variables:
   ```
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your_jwt_secret
   # Add other environment variables
   ```
6. Deploy to Heroku:
   ```
   git push heroku main
   ```

## License

This project is licensed under the MIT License - see the LICENSE file for details.
