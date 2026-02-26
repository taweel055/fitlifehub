const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  role: {
    type: String,
    enum: ['client', 'coach', 'admin'],
    default: 'client'
  },
  profilePicture: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    default: ''
  },
  specialties: {
    type: [String],
    default: []
  },
  // Coach-client relationship fields
  coach: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  clients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Client-specific fields
  age: {
    type: Number,
    min: 0,
    max: 120
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer not to say']
  },
  height: {
    type: Number, // in cm
    min: 0
  },
  weight: {
    type: Number, // in kg
    min: 0
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'light', 'moderate', 'active', 'very active']
  },
  goals: {
    type: [String],
    default: []
  },
  dietaryRestrictions: {
    type: [String],
    default: []
  },
  allergies: {
    type: [String],
    default: []
  },
  medicalConditions: {
    type: [String],
    default: []
  },
  savedFoods: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Food'
  }],
  purchasedPlans: [{
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan'
    },
    purchaseDate: {
      type: Date,
      default: Date.now
    }
  }],
  createdPlans: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan'
  }],
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  // Notification related fields
  pushSubscription: {
    type: Object,
    default: null
  },
  notificationsEnabled: {
    type: Boolean,
    default: true
  },
  notificationPreferences: {
    mealReminders: {
      type: Boolean,
      default: true
    },
    workoutReminders: {
      type: Boolean,
      default: true
    },
    systemUpdates: {
      type: Boolean,
      default: true
    },
    coachMessages: {
      type: Boolean,
      default: true
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  // Only hash the password if it's modified or new
  if (!this.isModified('password')) return next();
  
  try {
    // Generate salt
    const salt = await bcrypt.genSalt(10);
    // Hash password
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get user profile (without sensitive info)
UserSchema.methods.getProfile = function() {
  const profile = {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    profilePicture: this.profilePicture,
    bio: this.bio,
    specialties: this.specialties,
    notificationsEnabled: this.notificationsEnabled,
    notificationPreferences: this.notificationPreferences,
    createdAt: this.createdAt
  };
  
  // Add coach-client relationship fields if they exist
  if (this.coach) profile.coach = this.coach;
  if (this.clients && this.clients.length > 0) profile.clients = this.clients;
  
  // Add client-specific fields if they exist
  if (this.age) profile.age = this.age;
  if (this.gender) profile.gender = this.gender;
  if (this.height) profile.height = this.height;
  if (this.weight) profile.weight = this.weight;
  if (this.activityLevel) profile.activityLevel = this.activityLevel;
  if (this.goals && this.goals.length > 0) profile.goals = this.goals;
  if (this.dietaryRestrictions && this.dietaryRestrictions.length > 0) profile.dietaryRestrictions = this.dietaryRestrictions;
  if (this.allergies && this.allergies.length > 0) profile.allergies = this.allergies;
  if (this.medicalConditions && this.medicalConditions.length > 0) profile.medicalConditions = this.medicalConditions;
  
  return profile;
};

// Method to check if user is a coach
UserSchema.methods.isCoach = function() {
  return this.role === 'coach';
};

// Method to check if user is an admin
UserSchema.methods.isAdmin = function() {
  return this.role === 'admin';
};

const User = mongoose.model('User', UserSchema);

module.exports = User;
