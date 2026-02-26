const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { isAuthenticated, isCoach, isAdmin, isCoachOrAdmin } = require('../middleware/auth');
const Progress = require('../models/Progress');
const User = require('../models/User');

/**
 * @route   GET /api/progress
 * @desc    Get all progress entries (admin only)
 * @access  Private/Admin
 */
router.get('/', isAuthenticated, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const progress = await Progress.find()
      .populate('client', 'name email profilePicture')
      .populate('createdBy', 'name role')
      .sort({ date: -1 });

    res.json({ progress });
  } catch (err) {
    console.error('Error fetching progress entries:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/progress/client/:clientId
 * @desc    Get all progress entries for a specific client
 * @access  Private (client can see own progress, coach can see their clients' progress)
 */
router.get('/client/:clientId', isAuthenticated, async (req, res) => {
  try {
    const clientId = req.params.clientId;

    // Check if user is authorized to view this client's progress
    if (
      req.user.role !== 'admin' && 
      req.user.role !== 'coach' && 
      req.user._id.toString() !== clientId
    ) {
      return res.status(403).json({ message: 'Not authorized to view this client\'s progress' });
    }

    const progress = await Progress.find({ client: clientId })
      .populate('client', 'name email profilePicture')
      .populate('createdBy', 'name role')
      .sort({ date: -1 });

    res.json({ progress });
  } catch (err) {
    console.error('Error fetching client progress:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/progress/stats/client/:clientId
 * @desc    Get progress statistics for a specific client
 * @access  Private (client can see own stats, coach can see their clients' stats)
 */
router.get('/stats/client/:clientId', isAuthenticated, async (req, res) => {
  try {
    const clientId = req.params.clientId;

    // Check if user is authorized to view this client's progress
    if (
      req.user.role !== 'admin' && 
      req.user.role !== 'coach' && 
      req.user._id.toString() !== clientId
    ) {
      return res.status(403).json({ message: 'Not authorized to view this client\'s progress' });
    }

    // Get all progress entries for the client, sorted by date
    const progressEntries = await Progress.find({ client: clientId })
      .sort({ date: 1 });

    if (progressEntries.length === 0) {
      return res.json({ 
        stats: {
          first: null,
          latest: null,
          changes: null,
          dateRange: null
        }
      });
    }

    // Get first and latest entries
    const first = progressEntries[0];
    const latest = progressEntries[progressEntries.length - 1];

    // Calculate changes
    const changes = {
      weight: latest.weight && first.weight ? 
        (latest.weight - first.weight).toFixed(1) : null,
      bodyFat: latest.bodyFat && first.bodyFat ? 
        (latest.bodyFat - first.bodyFat).toFixed(1) : null,
      measurements: {}
    };

    // Calculate changes for measurements if they exist
    if (first.measurements && latest.measurements) {
      for (const key in latest.measurements) {
        if (first.measurements[key]) {
          changes.measurements[key] = (latest.measurements[key] - first.measurements[key]).toFixed(1);
        }
      }
    }

    // Calculate date range
    const dateRange = {
      start: first.date,
      end: latest.date,
      days: Math.round((new Date(latest.date) - new Date(first.date)) / (1000 * 60 * 60 * 24))
    };

    res.json({ 
      stats: {
        first,
        latest,
        changes,
        dateRange
      }
    });
  } catch (err) {
    console.error('Error fetching client stats:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/progress/:id
 * @desc    Get progress entry by ID
 * @access  Private (client can see own progress, coach can see their clients' progress)
 */
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const progress = await Progress.findById(req.params.id)
      .populate('client', 'name email profilePicture')
      .populate('createdBy', 'name role');

    if (!progress) {
      return res.status(404).json({ message: 'Progress entry not found' });
    }

    // Check if user is authorized to view this progress entry
    if (
      req.user.role !== 'admin' && 
      req.user.role !== 'coach' && 
      req.user._id.toString() !== progress.client._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to view this progress entry' });
    }

    res.json({ progress });
  } catch (err) {
    console.error('Error fetching progress entry:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Progress entry not found' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/progress
 * @desc    Create a new progress entry
 * @access  Private (coach only)
 */
router.post('/', isAuthenticated, isCoachOrAdmin, async (req, res) => {
  try {
    const { client, date, weight, bodyFat, measurements, fitness, nutrition, sleep, ratings, photos, notes } = req.body;
    
    if (!client || !date) {
      return res.status(400).json({ message: 'Client and date are required' });
    }

    // Check if client exists
    const clientUser = await User.findById(client);
    if (!clientUser) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Create new progress entry
    const newProgress = new Progress({
      client,
      createdBy: req.user.id,
      date,
      weight,
      bodyFat,
      measurements,
      fitness,
      nutrition,
      sleep,
      ratings,
      photos,
      notes
    });

    const progress = await newProgress.save();

    res.status(201).json({
      message: 'Progress entry created successfully',
      progress
    });
  } catch (err) {
    console.error('Error creating progress entry:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   PUT /api/progress/:id
 * @desc    Update a progress entry
 * @access  Private (coach only)
 */
router.put('/:id', isAuthenticated, isCoachOrAdmin, async (req, res) => {
  try {
    // Find the progress entry
    let progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({ message: 'Progress entry not found' });
    }

    // Update fields
    const {
      date,
      weight,
      bodyFat,
      measurements,
      fitness,
      nutrition,
      sleep,
      ratings,
      photos,
      notes
    } = req.body;

    // Build progress object
    const progressFields = {};
    if (date) progressFields.date = date;
    if (weight !== undefined) progressFields.weight = weight;
    if (bodyFat !== undefined) progressFields.bodyFat = bodyFat;
    if (measurements) progressFields.measurements = measurements;
    if (fitness) progressFields.fitness = fitness;
    if (nutrition) progressFields.nutrition = nutrition;
    if (sleep) progressFields.sleep = sleep;
    if (ratings) progressFields.ratings = ratings;
    if (photos) progressFields.photos = photos;
    if (notes !== undefined) progressFields.notes = notes;

    // Update progress entry
    progress = await Progress.findByIdAndUpdate(
      req.params.id,
      { $set: progressFields },
      { new: true }
    ).populate('client', 'name email profilePicture')
     .populate('createdBy', 'name role');

    res.json({
      message: 'Progress entry updated successfully',
      progress
    });
  } catch (err) {
    console.error('Error updating progress entry:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Progress entry not found' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   DELETE /api/progress/:id
 * @desc    Delete a progress entry
 * @access  Private (coach only)
 */
router.delete('/:id', isAuthenticated, isCoachOrAdmin, async (req, res) => {
  try {
    // Find the progress entry
    const progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({ message: 'Progress entry not found' });
    }

    // Delete the progress entry
    await progress.remove();

    res.json({ message: 'Progress entry removed successfully' });
  } catch (err) {
    console.error('Error deleting progress entry:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Progress entry not found' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
