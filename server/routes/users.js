const express = require('express');
const User = require('../models/User');
const { isAuthenticated, isCoach, isAdmin, isCoachOrAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/users
 * @desc    Get all users (admin only)
 * @access  Private/Admin
 */
router.get('/', isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/users/coaches
 * @desc    Get all coaches
 * @access  Public
 */
router.get('/coaches', async (req, res) => {
  try {
    const coaches = await User.find({ role: 'coach' }).select('-password');
    res.json(coaches);
  } catch (err) {
    console.error('Error fetching coaches:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/users/clients
 * @desc    Get all clients (coach/admin only)
 * @access  Private/Coach/Admin
 */
router.get('/clients', isCoachOrAdmin, async (req, res) => {
  try {
    // If coach, only return their clients
    if (req.user.role === 'coach') {
      const clients = await User.find({ coach: req.user.id }).select('-password');
      return res.json(clients);
    }
    
    // If admin, return all clients
    const clients = await User.find({ role: 'client' }).select('-password');
    res.json(clients);
  } catch (err) {
    console.error('Error fetching clients:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // If regular user, only allow access to own profile or coach
    if (req.user.role === 'client' && 
        req.user.id !== user.id && 
        (!user.role === 'coach' || user.id !== req.user.coach)) {
      return res.status(403).json({ message: 'Not authorized to view this profile' });
    }
    
    // If coach, only allow access to own profile or clients
    if (req.user.role === 'coach' && 
        req.user.id !== user.id && 
        user.coach !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view this profile' });
    }
    
    res.json(user);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Update user by ID (admin only)
 * @access  Private/Admin
 */
router.put('/:id', isAdmin, async (req, res) => {
  try {
    const { name, email, role, bio, specialties } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update fields if provided
    if (name) user.name = name;
    if (email) user.email = email.toLowerCase();
    if (role) user.role = role;
    if (bio !== undefined) user.bio = bio;
    if (specialties) user.specialties = specialties;
    
    await user.save();
    
    res.json({
      message: 'User updated successfully',
      user: user.getProfile()
    });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user by ID (admin only)
 * @access  Private/Admin
 */
router.delete('/:id', isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await user.remove();
    
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/users/assign-coach
 * @desc    Assign a coach to a client
 * @access  Private/Admin
 */
router.post('/assign-coach', isAdmin, async (req, res) => {
  try {
    const { clientId, coachId } = req.body;
    
    if (!clientId || !coachId) {
      return res.status(400).json({ message: 'Client ID and Coach ID are required' });
    }
    
    // Find client and coach
    const client = await User.findById(clientId);
    const coach = await User.findById(coachId);
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
    if (!coach) {
      return res.status(404).json({ message: 'Coach not found' });
    }
    
    if (coach.role !== 'coach') {
      return res.status(400).json({ message: 'Selected user is not a coach' });
    }
    
    // Assign coach to client
    client.coach = coachId;
    await client.save();
    
    // Add client to coach's clients list if not already there
    if (!coach.clients.includes(clientId)) {
      coach.clients.push(clientId);
      await coach.save();
    }
    
    res.json({ message: 'Coach assigned successfully' });
  } catch (err) {
    console.error('Error assigning coach:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/users/remove-coach
 * @desc    Remove a coach from a client
 * @access  Private/Admin
 */
router.post('/remove-coach', isAdmin, async (req, res) => {
  try {
    const { clientId } = req.body;
    
    if (!clientId) {
      return res.status(400).json({ message: 'Client ID is required' });
    }
    
    // Find client
    const client = await User.findById(clientId);
    
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    
    if (!client.coach) {
      return res.status(400).json({ message: 'Client does not have a coach assigned' });
    }
    
    // Find coach
    const coach = await User.findById(client.coach);
    
    // Remove coach from client
    client.coach = null;
    await client.save();
    
    // Remove client from coach's clients list
    if (coach) {
      coach.clients = coach.clients.filter(id => id.toString() !== clientId);
      await coach.save();
    }
    
    res.json({ message: 'Coach removed successfully' });
  } catch (err) {
    console.error('Error removing coach:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
