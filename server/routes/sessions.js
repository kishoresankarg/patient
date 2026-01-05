const express = require('express');
const { body, validationResult } = require('express-validator');
const Session = require('../models/Session');
const { protect, therapistOnly, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/sessions
// @desc    Get therapy sessions
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = { isActive: true };

    // Filter by role
    if (req.user.role === 'therapist') {
      query.therapist = req.user._id;
    } else if (req.user.role === 'patient') {
      query.patient = req.user._id;
    }

    const sessions = await Session.find(query)
      .populate('patient', 'user diagnosis')
      .populate('therapist', 'firstName lastName email')
      .populate('therapyPlan', 'title description')
      .populate('patient.user', 'firstName lastName')
      .sort({ sessionDate: -1 });

    res.json({
      success: true,
      count: sessions.length,
      data: sessions
    });

  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching sessions',
      error: error.message
    });
  }
});

// @route   POST /api/sessions
// @desc    Create therapy session (Therapist only)
// @access  Private
router.post('/', [
  protect,
  therapistOnly,
  body('patient').isMongoId().withMessage('Valid patient ID is required'),
  body('therapyPlan').isMongoId().withMessage('Valid therapy plan ID is required'),
  body('sessionDate').isISO8601().withMessage('Valid session date is required'),
  body('duration').isInt({ min: 1, max: 480 }).withMessage('Valid duration is required'),
  body('sessionType').isIn(['individual', 'group', 'assessment', 'evaluation', 'follow-up']).withMessage('Valid session type is required'),
  body('activities').isArray().withMessage('Activities must be an array'),
  body('goals').isArray().withMessage('Goals must be an array'),
  body('overallProgress').isInt({ min: 0, max: 100 }).withMessage('Valid progress percentage is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const session = new Session({
      ...req.body,
      therapist: req.user._id
    });

    await session.save();

    await session.populate([
      { path: 'patient', select: 'user diagnosis' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' },
      { path: 'therapyPlan', select: 'title description' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: session
    });

  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating session',
      error: error.message
    });
  }
});

// @route   PUT /api/sessions/:id
// @desc    Update therapy session
// @access  Private
router.put('/:id', [
  protect,
  checkOwnership('Session'),
  body('sessionDate').optional().isISO8601().withMessage('Valid session date is required'),
  body('duration').optional().isInt({ min: 1, max: 480 }).withMessage('Valid duration is required'),
  body('overallProgress').optional().isInt({ min: 0, max: 100 }).withMessage('Valid progress percentage is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const session = await Session.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate([
      { path: 'patient', select: 'user diagnosis' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' },
      { path: 'therapyPlan', select: 'title description' }
    ]);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      message: 'Session updated successfully',
      data: session
    });

  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating session',
      error: error.message
    });
  }
});

module.exports = router;
