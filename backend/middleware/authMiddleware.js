const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect: verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

// Authorize: only allow specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`,
      });
    }
    next();
  };
};

// Admin only shortcut
const adminOnly = authorize('Admin');

// Non-admin only (Employee, Manager, Reviewer can submit requests)
const notAdmin = (req, res, next) => {
  if (req.user.role === 'Admin') {
    return res.status(403).json({
      message: 'Admins cannot perform this action',
    });
  }
  next();
};

module.exports = { protect, authorize, adminOnly, notAdmin };