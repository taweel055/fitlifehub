const express = require('express');
const Exercise = require('../models/Exercise');
const { isAuthenticated, isCoach } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/exercises
 * @desc    Get all exercises with optional filtering
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const {
      search,
      muscleGroup,
      difficulty,
      equipment,
      sort,
      limit = 20,
      page = 1
    } = req.query;
    
    // Build query
    const query = { isPublic: true }; // Only return public exercises by default
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }
    
    // Muscle group filter
    if (muscleGroup) {
      query.muscleGroup = muscleGroup;
    }
    
    // Difficulty filter
    if (difficulty) {
      query.difficulty = difficulty;
    }
    
    // Equipment filter
    if (equipment) {
      query.equipment = { $in: [equipment] };
    }
    
    // Sorting
    let sortOption = { name: 1 }; // Default sort by name
    
    if (sort) {
      switch (sort) {
        case 'name-asc':
          sortOption = { name: 1 };
          break;
        case 'name-desc':
          sortOption = { name: -1 };
          break;
        case 'newest':
          sortOption = { createdAt: -1 };
          break;
        default:
          sortOption = { name: 1 };
      }
    }
    
    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    const limitNum = Number(limit);
    
    // Execute query
    const exercises = await Exercise.find(query)
      .populate('createdBy', 'name profilePicture')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);
    
    // Get total count for pagination
    const total = await Exercise.countDocuments(query);
    
    res.json({
      exercises,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    console.error('Error fetching exercises:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/exercises/:id
 * @desc    Get exercise by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findById(req.params.id)
      .populate('createdBy', 'name profilePicture');
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    // If exercise is not public, only the creator can view it
    if (!exercise.isPublic) {
      if (!req.isAuthenticated() || req.user.id !== exercise.createdBy.id) {
        return res.status(403).json({ message: 'This exercise is not public' });
      }
    }
    
    res.json({ exercise });
  } catch (err) {
    console.error('Error fetching exercise:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/exercises/coach
 * @desc    Get all exercises created by the logged-in coach
 * @access  Private (Coach only)
 */
router.get('/coach', isAuthenticated, isCoach, async (req, res) => {
  try {
    const exercises = await Exercise.find({ createdBy: req.user.id })
      .sort({ name: 1 });
    
    res.json({ exercises });
  } catch (err) {
    console.error('Error fetching coach exercises:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/exercises
 * @desc    Create a new exercise
 * @access  Private (Coach only)
 */
router.post('/', isAuthenticated, isCoach, async (req, res) => {
  try {
    const newExercise = new Exercise({
      ...req.body,
      createdBy: req.user.id
    });
    
    const exercise = await newExercise.save();
    
    res.status(201).json({
      message: 'Exercise created successfully',
      exercise
    });
  } catch (err) {
    console.error('Error creating exercise:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   PUT /api/exercises/:id
 * @desc    Update an exercise
 * @access  Private (Coach only, own exercises)
 */
router.put('/:id', isAuthenticated, isCoach, async (req, res) => {
  try {
    const exercise = await Exercise.findById(req.params.id);
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    // Check if user is the creator of the exercise
    if (exercise.createdBy && exercise.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this exercise' });
    }
    
    // Update fields
    const updatedExercise = await Exercise.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    res.json({
      message: 'Exercise updated successfully',
      exercise: updatedExercise
    });
  } catch (err) {
    console.error('Error updating exercise:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   DELETE /api/exercises/:id
 * @desc    Delete an exercise
 * @access  Private (Coach only, own exercises)
 */
router.delete('/:id', isAuthenticated, isCoach, async (req, res) => {
  try {
    const exercise = await Exercise.findById(req.params.id);
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    // Check if user is the creator of the exercise
    if (exercise.createdBy && exercise.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this exercise' });
    }
    
    await exercise.remove();
    
    res.json({ message: 'Exercise deleted successfully' });
  } catch (err) {
    console.error('Error deleting exercise:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
