const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Progress Schema
const ProgressSchema = new Schema({
  client: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  weight: {
    type: Number
  },
  bodyFat: {
    type: Number
  },
  measurements: {
    chest: {
      type: Number
    },
    waist: {
      type: Number
    },
    hips: {
      type: Number
    },
    thighs: {
      type: Number
    },
    arms: {
      type: Number
    },
    shoulders: {
      type: Number
    }
  },
  fitness: {
    cardioCapacity: {
      type: String
    },
    strength: {
      type: String
    },
    flexibility: {
      type: String
    },
    endurance: {
      type: String
    }
  },
  nutrition: {
    caloriesConsumed: {
      type: Number
    },
    proteinIntake: {
      type: Number
    },
    carbIntake: {
      type: Number
    },
    fatIntake: {
      type: Number
    },
    waterIntake: {
      type: Number
    }
  },
  sleep: {
    hoursSlept: {
      type: Number
    },
    sleepQuality: {
      type: Number,
      min: 1,
      max: 10
    }
  },
  ratings: {
    energy: {
      type: Number,
      min: 1,
      max: 10
    },
    mood: {
      type: Number,
      min: 1,
      max: 10
    },
    stress: {
      type: Number,
      min: 1,
      max: 10
    },
    motivation: {
      type: Number,
      min: 1,
      max: 10
    }
  },
  photos: [
    {
      url: {
        type: String
      },
      description: {
        type: String
      },
      uploadDate: {
        type: Date,
        default: Date.now
      }
    }
  ],
  notes: {
    type: String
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
ProgressSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Progress', ProgressSchema);
