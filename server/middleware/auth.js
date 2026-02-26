const passport = require('passport');

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: 'Unauthorized' });
};

// Middleware to check if user is a coach
const isCoach = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'coach') {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden' });
};

// Middleware to check if user is an admin
const isAdmin = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden' });
};

// Middleware to check if user is a coach or admin
const isCoachOrAdmin = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'coach' || req.user.role === 'admin')) {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden' });
};

module.exports = {
  isAuthenticated,
  isCoach,
  isAdmin,
  isCoachOrAdmin
};
