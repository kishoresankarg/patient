const express = require('express');
const { body, validationResult } = require('express-validator');
const ProgressReport = require('../models/ProgressReport');
const { protect, therapistOnly, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/progress-reports
// @desc    Get progress reports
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

    const progressReports = await ProgressReport.find(query)
      .populate('patient', 'user diagnosis speechDisorder severity')
      .populate('therapist', 'firstName lastName email')
      .populate('therapyPlan', 'title description')
      .populate('patient.user', 'firstName lastName')
      .sort({ reportDate: -1 });

    res.json({
      success: true,
      count: progressReports.length,
      data: progressReports
    });

  } catch (error) {
    console.error('Get progress reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching progress reports',
      error: error.message
    });
  }
});

// @route   POST /api/progress-reports
// @desc    Create progress report (Therapist only)
// @access  Private
router.post('/', [
  protect,
  therapistOnly,
  body('patient').isMongoId().withMessage('Valid patient ID is required'),
  body('therapyPlan').isMongoId().withMessage('Valid therapy plan ID is required'),
  body('reportType').isIn(['weekly', 'monthly', 'quarterly', 'annual', 'custom']).withMessage('Valid report type is required'),
  body('reportPeriod.startDate').isISO8601().withMessage('Valid start date is required'),
  body('reportPeriod.endDate').isISO8601().withMessage('Valid end date is required'),
  body('goalsProgress').isArray().withMessage('Goals progress must be an array'),
  body('goalsProgress.*.goalId').isMongoId().withMessage('Valid goal ID is required'),
  body('goalsProgress.*.currentProgress').isInt({ min: 0, max: 100 }).withMessage('Valid progress percentage is required'),
  body('goalsProgress.*.targetProgress').isInt({ min: 0, max: 100 }).withMessage('Valid target progress is required')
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

    const progressReport = new ProgressReport({
      ...req.body,
      therapist: req.user._id
    });

    await progressReport.save();

    await progressReport.populate([
      { path: 'patient', select: 'user diagnosis speechDisorder severity' },
      { path: 'patient.user', select: 'firstName lastName' },
      { path: 'therapist', select: 'firstName lastName email' },
      { path: 'therapyPlan', select: 'title description' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Progress report created successfully',
      data: progressReport
    });

  } catch (error) {
    console.error('Create progress report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating progress report',
      error: error.message
    });
  }
});

// @route   GET /api/progress-reports/charts
// @desc    Get chart data for progress visualization
// @access  Private
router.get('/charts', protect, async (req, res) => {
  try {
    let query = { isActive: true };

    // Filter by role
    if (req.user.role === 'therapist') {
      query.therapist = req.user._id;
    } else if (req.user.role === 'patient') {
      query.patient = req.user._id;
    }

    const progressReports = await ProgressReport.find(query)
      .select('reportDate overallProgress goalsProgress')
      .sort({ reportDate: 1 })
      .limit(12); // Last 12 reports

    const chartData = {
      labels: progressReports.map(report => new Date(report.reportDate).toLocaleDateString()),
      overallProgress: progressReports.map(report => report.overallProgress),
      goalsProgress: progressReports.map(report => report.goalsProgress)
    };

    res.json({
      success: true,
      data: chartData
    });

  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching chart data',
      error: error.message
    });
  }
});

module.exports = router;
