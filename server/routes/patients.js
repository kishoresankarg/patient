const express = require('express');
const { body, validationResult } = require('express-validator');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { protect, supervisorOnly, supervisorOrTherapist, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/patients
// @desc    Get all patients (Supervisor/Therapist)
// @access  Private
router.get('/', protect, supervisorOrTherapist, async (req, res) => {
  try {
    let query = { isActive: true };

    // If therapist, only show assigned patients
    if (req.user.role === 'therapist') {
      query.assignedTherapist = req.user._id;
    }

    const patients = await Patient.find(query)
      .populate('user', 'firstName lastName email phone')
      .populate('assignedTherapist', 'firstName lastName email')
      .populate('supervisor', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: patients.length,
      data: patients
    });

  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching patients',
      error: error.message
    });
  }
});

// @route   GET /api/patients/:id
// @desc    Get single patient
// @access  Private
router.get('/:id', protect, checkOwnership('Patient'), async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('user', 'firstName lastName email phone dateOfBirth gender')
      .populate('assignedTherapist', 'firstName lastName email phone')
      .populate('supervisor', 'firstName lastName email')
      .populate('therapyHistory.therapist', 'firstName lastName');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      data: patient
    });

  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching patient',
      error: error.message
    });
  }
});

// @route   POST /api/patients
// @desc    Create new patient (Supervisor only)
// @access  Private
router.post('/', [
  protect,
  supervisorOnly,
  body('user').isMongoId().withMessage('Valid user ID is required'),
  body('assignedTherapist').isMongoId().withMessage('Valid therapist ID is required')
    .custom(async (value) => {
      const therapist = await User.findById(value);
      if (!therapist || therapist.role !== 'therapist') {
        return Promise.reject('Therapist must exist and have therapist role');
      }
    }),
  body('diagnosis').trim().notEmpty().withMessage('Diagnosis is required'),
  body('speechDisorder').isIn([
    'articulation', 'fluency', 'voice', 'language', 
    'cognitive-communication', 'swallowing', 'multiple', 'other'
  ]).withMessage('Valid speech disorder type is required'),
  body('severity').isIn(['mild', 'moderate', 'severe']).withMessage('Valid severity level is required'),
  body('age').isInt({ min: 0, max: 120 }).withMessage('Valid age is required'),
  body('guardianName').trim().notEmpty().withMessage('Guardian name is required'),
  body('guardianPhone').trim().notEmpty().withMessage('Guardian phone is required'),
  body('guardianEmail').isEmail().normalizeEmail().withMessage('Valid guardian email is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { 
      user, assignedTherapist, diagnosis, speechDisorder, 
      severity, age, guardianName, guardianPhone, guardianEmail 
    } = req.body;

    // Create new patient
    const newPatient = new Patient({
      user,
      assignedTherapist,
      supervisor: req.user._id,
      diagnosis,
      speechDisorder,
      severity,
      age,
      guardianName,
      guardianPhone,
      guardianEmail
    });

    const patient = await newPatient.save();

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: patient
    });

  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating patient',
      error: error.message
    });
  }
});

// @route   PUT /api/patients/:id
// @desc    Update patient
// @access  Private
router.put('/:id', [
  protect,
  checkOwnership('Patient'),
  body('diagnosis').optional().trim().notEmpty().withMessage('Diagnosis cannot be empty'),
  body('speechDisorder').optional().isIn([
    'articulation', 'fluency', 'voice', 'language', 
    'cognitive-communication', 'swallowing', 'multiple', 'other'
  ]).withMessage('Valid speech disorder type is required'),
  body('severity').optional().isIn(['mild', 'moderate', 'severe']).withMessage('Valid severity level is required'),
  body('age').optional().isInt({ min: 0, max: 120 }).withMessage('Valid age is required'),
  body('guardianName').optional().trim().notEmpty().withMessage('Guardian name cannot be empty'),
  body('guardianPhone').optional().trim().notEmpty().withMessage('Guardian phone cannot be empty'),
  body('guardianEmail').optional().isEmail().normalizeEmail().withMessage('Valid guardian email is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate([
      { path: 'user', select: 'firstName lastName email' },
      { path: 'assignedTherapist', select: 'firstName lastName email' },
      { path: 'supervisor', select: 'firstName lastName email' }
    ]);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: patient
    });

  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating patient',
      error: error.message
    });
  }
});

// @route   PUT /api/patients/:id/assign-therapist
// @desc    Assign patient to therapist (Supervisor only)
// @access  Private
router.put('/:id/assign-therapist', [
  protect,
  supervisorOnly,
  body('therapistId').isMongoId().withMessage('Valid therapist ID is required')
], async (req, res) => {
  try {
    const { therapistId } = req.body;

    // Verify therapist exists and is a therapist
    const therapist = await User.findById(therapistId);
    if (!therapist || therapist.role !== 'therapist') {
      return res.status(400).json({
        success: false,
        message: 'Therapist must exist and have therapist role'
      });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { assignedTherapist: therapistId },
      { new: true }
    ).populate([
      { path: 'user', select: 'firstName lastName email' },
      { path: 'assignedTherapist', select: 'firstName lastName email' },
      { path: 'supervisor', select: 'firstName lastName email' }
    ]);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient assigned to therapist successfully',
      data: patient
    });

  } catch (error) {
    console.error('Assign therapist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning therapist',
      error: error.message
    });
  }
});

// @route   DELETE /api/patients/:id
// @desc    Deactivate patient (Supervisor only)
// @access  Private
router.delete('/:id', protect, supervisorOnly, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient deactivated successfully'
    });

  } catch (error) {
    console.error('Deactivate patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deactivating patient',
      error: error.message
    });
  }
});

module.exports = router;
