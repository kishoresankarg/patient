const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    try {
      // Verify token
      const jwtSecret = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
      const decoded = jwt.verify(token, jwtSecret);
      
      // Check if user still exists
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists.'
        });
      }

      // Check if user changed password after token was issued
      if (user.changedPasswordAfter(decoded.iat)) {
        return res.status(401).json({
          success: false,
          message: 'User recently changed password. Please log in again.'
        });
      }

      // Grant access to protected route
      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error.',
      error: error.message
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route.`
      });
    }

    next();
  };
};

// Specific role middleware
exports.supervisorOnly = exports.authorize('supervisor');
exports.therapistOnly = exports.authorize('therapist');
exports.patientOnly = exports.authorize('patient');
exports.supervisorOrTherapist = exports.authorize('supervisor', 'therapist');
exports.supervisorOrPatient = exports.authorize('supervisor', 'patient');
exports.therapistOrPatient = exports.authorize('therapist', 'patient');

// Check if user is the owner of the resource or has admin access
exports.checkOwnership = (modelName) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      const resource = await mongoose.model(modelName).findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource not found.'
        });
      }

      // Supervisors can access all resources
      if (req.user.role === 'supervisor') {
        return next();
      }

      // Check ownership based on model
      let isOwner = false;
      
      switch (modelName) {
        case 'Patient':
          isOwner = resource.assignedTherapist.toString() === req.user._id.toString() ||
                   resource.user.toString() === req.user._id.toString();
          break;
        case 'TherapyPlan':
          isOwner = resource.therapist.toString() === req.user._id.toString() ||
                   resource.patient.toString() === req.user._id.toString();
          break;
        case 'Session':
          isOwner = resource.therapist.toString() === req.user._id.toString() ||
                   resource.patient.toString() === req.user._id.toString();
          break;
        case 'ProgressReport':
          isOwner = resource.therapist.toString() === req.user._id.toString() ||
                   resource.patient.toString() === req.user._id.toString();
          break;
        case 'Feedback':
          isOwner = resource.therapist.toString() === req.user._id.toString() ||
                   resource.patient.toString() === req.user._id.toString();
          break;
        default:
          isOwner = resource.user && resource.user.toString() === req.user._id.toString();
      }

      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only access your own resources.'
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Authorization error.',
        error: error.message
      });
    }
  };
};
