const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true
  },
  muscleGroup: {
    type: String,
    enum: [
      'chest',
      'back',
      'shoulders',
      'biceps',
      'triceps',
      'forearms',
      'quadriceps',
      'hamstrings',
      'calves',
      'glutes',
      'abs',
      'obliques',
      'lower_back',
      'full_body',
      'other'
    ],
    required: true,
    index: true
  },
  targetMuscles: {
    type: [String],
    default: []
  },
  antagonistMuscles: {
    type: [String],
    default: []
  },
  supportingMuscles: {
    type: [String],
    default: []
  },
  equipment: {
    type: [String],
    default: []
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate'
  },
  videoUrl: {
    type: String,
    trim: true
  },
  imageUrl: {
    type: String,
    trim: true
  },
  gifUrl: {
    type: String,
    trim: true
  },
  instructions: {
    type: String,
    trim: true
  },
  tips: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
ExerciseSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Create text index for search
ExerciseSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Exercise = mongoose.model('Exercise', ExerciseSchema);

module.exports = Exercise;
