const express = require('express');
const { body, validationResult } = require('express-validator');
const Feedback = require('../models/Feedback');
const { protect, patientOnly, therapistOnly, supervisorOnly, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/feedback
// @desc    Get feedback (Therapist/Supervisor)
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

    const feedback = await Feedback.find(query)
      .populate('patient', 'user diagnosis')
      .populate('therapist', 'firstName lastName email')
      .populate('session', 'sessionDate duration')
      .populate('therapyPlan', 'title description')
      .populate('patient.user', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: feedback.length,
      data: feedback
    });

  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching feedback',
      error: error.message
    });
  }
});

// @route   POST /api/feedback
// @desc    Submit feedback (Patient only)
// @access  Private
router.post('/', [
  protect,
  patientOnly,
  body('therapist').isMongoId().withMessage('Valid therapist ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
  body('categories').optional().isArray().withMessage('Categories must be an array'),
  body('categories.*.category').optional().isIn([
    'communication', 'professionalism', 'effectiveness', 'punctuality',
    'explanation', 'patience', 'overall-satisfaction'
  ]).withMessage('Valid category is required'),
  body('categories.*.score').optional().isInt({ min: 1, max: 5 }).withMessage('Category score must be between 1 and 5'),
  body('strengths').optional().isArray().withMessage('Strengths must be an array'),
  body('areasForImprovement').optional().isArray().withMessage('Areas for improvement must be an array'),
  body('wouldRecommend').optional().isBoolean().withMessage('Would recommend must be a boolean'),
  body('anonymous').optional().isBoolean().withMessage('Anonymous must be a boolean')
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

    const feedback = new Feedback({
      ...req.body,
      patient: req.user._id
    });

    await feedback.save();

    await feedback.populate([
      { path: 'patient', select: 'user diagnosis' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: feedback
    });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting feedback',
      error: error.message
    });
  }
});

// @route   PUT /api/feedback/:id/respond
// @desc    Respond to feedback (Therapist/Supervisor only)
// @access  Private
router.put('/:id/respond', [
  protect,
  therapistOnly,
  body('response').trim().notEmpty().isLength({ max: 1000 }).withMessage('Response is required and cannot exceed 1000 characters')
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

    const { response } = req.body;

    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      {
        response,
        responseDate: new Date(),
        status: 'addressed'
      },
      { new: true }
    ).populate([
      { path: 'patient', select: 'user diagnosis' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' }
    ]);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    res.json({
      success: true,
      message: 'Response added successfully',
      data: feedback
    });

  } catch (error) {
    console.error('Respond to feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while responding to feedback',
      error: error.message
    });
  }
});

// @route   GET /api/feedback/stats
// @desc    Get feedback statistics (Therapist/Supervisor only)
// @access  Private
router.get('/stats', protect, therapistOnly, async (req, res) => {
  try {
    const stats = await Feedback.aggregate([
      { $match: { therapist: req.user._id, isActive: true } },
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          averageRating: { $avg: '$rating' },
          totalRatings: { $sum: 1 },
          ratingDistribution: {
            $push: {
              rating: '$rating',
              count: 1
            }
          }
        }
      }
    ]);

    const ratingCounts = await Feedback.aggregate([
      { $match: { therapist: req.user._id, isActive: true } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const response = {
      totalFeedback: stats[0]?.totalFeedback || 0,
      averageRating: Math.round((stats[0]?.averageRating || 0) * 10) / 10,
      ratingDistribution: ratingCounts,
      recentFeedback: await Feedback.find({ therapist: req.user._id, isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('patient.user', 'firstName lastName')
    };

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('Get feedback stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching feedback statistics',
      error: error.message
    });
  }
});

module.exports = router;
