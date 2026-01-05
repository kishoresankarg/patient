const express = require('express');
const { body, validationResult } = require('express-validator');
const TherapyPlan = require('../models/TherapyPlan');
const { protect, therapistOnly, supervisorOnly, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/therapy-plans
// @desc    Get therapy plans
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

    const therapyPlans = await TherapyPlan.find(query)
      .populate('patient', 'user diagnosis speechDisorder severity')
      .populate('therapist', 'firstName lastName email')
      .populate('supervisor', 'firstName lastName email')
      .populate('patient.user', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: therapyPlans.length,
      data: therapyPlans
    });

  } catch (error) {
    console.error('Get therapy plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching therapy plans',
      error: error.message
    });
  }
});

// @route   POST /api/therapy-plans
// @desc    Create therapy plan (Therapist only)
// @access  Private
router.post('/', [
  protect,
  therapistOnly,
  body('patient').isMongoId().withMessage('Valid patient ID is required'),
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required'),
  body('goals').isArray({ min: 1 }).withMessage('At least one goal is required'),
  body('goals.*.description').trim().notEmpty().withMessage('Goal description is required'),
  body('goals.*.targetDate').isISO8601().withMessage('Valid target date is required'),
  body('activities').isArray({ min: 1 }).withMessage('At least one activity is required'),
  body('activities.*.name').trim().notEmpty().withMessage('Activity name is required'),
  body('activities.*.description').trim().notEmpty().withMessage('Activity description is required'),
  body('activities.*.duration').isInt({ min: 1 }).withMessage('Valid duration is required'),
  body('activities.*.frequency').isIn(['daily', 'weekly', 'bi-weekly', 'monthly']).withMessage('Valid frequency is required'),
  body('duration.startDate').isISO8601().withMessage('Valid start date is required'),
  body('duration.endDate').isISO8601().withMessage('Valid end date is required'),
  body('duration.estimatedSessions').isInt({ min: 1 }).withMessage('Valid estimated sessions is required')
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

    const therapyPlan = new TherapyPlan({
      ...req.body,
      therapist: req.user._id,
      status: 'pending-approval'
    });

    await therapyPlan.save();

    await therapyPlan.populate([
      { path: 'patient', select: 'user diagnosis speechDisorder severity' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' },
      { path: 'supervisor', select: 'firstName lastName email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Therapy plan created successfully',
      data: therapyPlan
    });

  } catch (error) {
    console.error('Create therapy plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating therapy plan',
      error: error.message
    });
  }
});

// @route   PUT /api/therapy-plans/:id/approve
// @desc    Approve therapy plan (Supervisor only)
// @access  Private
router.put('/:id/approve', [
  protect,
  supervisorOnly,
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const { notes } = req.body;

    const therapyPlan = await TherapyPlan.findByIdAndUpdate(
      req.params.id,
      {
        status: 'approved',
        'approvalStatus.approvedBy': req.user._id,
        'approvalStatus.approvedAt': new Date(),
        notes
      },
      { new: true }
    ).populate([
      { path: 'patient', select: 'user diagnosis speechDisorder severity' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' },
      { path: 'supervisor', select: 'firstName lastName email' }
    ]);

    if (!therapyPlan) {
      return res.status(404).json({
        success: false,
        message: 'Therapy plan not found'
      });
    }

    res.json({
      success: true,
      message: 'Therapy plan approved successfully',
      data: therapyPlan
    });

  } catch (error) {
    console.error('Approve therapy plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while approving therapy plan',
      error: error.message
    });
  }
});

// @route   PUT /api/therapy-plans/:id/reject
// @desc    Reject therapy plan (Supervisor only)
// @access  Private
router.put('/:id/reject', [
  protect,
  supervisorOnly,
  body('rejectionReason').trim().notEmpty().withMessage('Rejection reason is required')
], async (req, res) => {
  try {
    const { rejectionReason } = req.body;

    const therapyPlan = await TherapyPlan.findByIdAndUpdate(
      req.params.id,
      {
        status: 'rejected',
        'approvalStatus.rejectedBy': req.user._id,
        'approvalStatus.rejectedAt': new Date(),
        'approvalStatus.rejectionReason': rejectionReason
      },
      { new: true }
    ).populate([
      { path: 'patient', select: 'user diagnosis speechDisorder severity' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' },
      { path: 'supervisor', select: 'firstName lastName email' }
    ]);

    if (!therapyPlan) {
      return res.status(404).json({
        success: false,
        message: 'Therapy plan not found'
      });
    }

    res.json({
      success: true,
      message: 'Therapy plan rejected successfully',
      data: therapyPlan
    });

  } catch (error) {
    console.error('Reject therapy plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while rejecting therapy plan',
      error: error.message
    });
  }
});

module.exports = router;
