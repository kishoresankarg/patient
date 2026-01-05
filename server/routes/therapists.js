const express = require('express');
const User = require('../models/User');
const Therapist = require('../models/Therapist');
const { protect, supervisorOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/therapists
// @desc    Get all therapists
// @access  Private (Supervisor only)
router.get('/', protect, supervisorOnly, async (req, res) => {
  try {
    // First try to fetch from Therapist collection
    let therapists = await Therapist.find({ isActive: true })
      .populate('user', 'firstName lastName email phone dateOfBirth gender createdAt')
      .sort({ createdAt: 1 });

    // If no therapists found in Therapist collection, fallback to User collection
    if (therapists.length === 0) {
      console.log('No therapists found in Therapist collection, checking User collection...');
      const therapistUsers = await User.find({ role: 'therapist', isActive: true })
        .select('firstName lastName email phone dateOfBirth gender createdAt')
        .sort({ createdAt: 1 });
      
      // Convert User documents to therapist format
      therapists = therapistUsers.map(user => ({
        _id: user._id,
        user: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        createdAt: user.createdAt,
        specialization: null,
        experience: null,
        qualifications: null
      }));
    }

    // Map to flatten therapist details for frontend (prefer direct fields, fallback to user)
    const therapistList = therapists.map(t => ({
      _id: t._id,
      userId: t.user?._id || t._id,
      firstName: t.firstName || t.user?.firstName,
      lastName: t.lastName || t.user?.lastName,
      email: t.email || t.user?.email,
      phone: t.user?.phone,
      dateOfBirth: t.user?.dateOfBirth,
      gender: t.user?.gender,
      createdAt: t.user?.createdAt || t.createdAt,
      specialization: t.specialization,
      experience: t.experience,
      qualifications: t.qualifications
    }));

    console.log(`Found ${therapistList.length} therapists`);
    res.json({
      success: true,
      count: therapistList.length,
      data: therapistList
    });
  } catch (error) {
    console.error('Get therapists error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching therapists',
      error: error.message
    });
  }
});

// @route   POST /api/therapists/sync
// @desc    Sync therapist users with therapist documents
// @access  Private (Supervisor only)
router.post('/sync', protect, supervisorOnly, async (req, res) => {
  try {
    // Find all users with role 'therapist' who don't have corresponding Therapist documents
    const therapistUsers = await User.find({ role: 'therapist', isActive: true });
    const existingTherapists = await Therapist.find({ isActive: true });
    const existingUserIds = existingTherapists.map(t => t.user.toString());
    
    const usersToSync = therapistUsers.filter(user => !existingUserIds.includes(user._id.toString()));
    
    let syncedCount = 0;
    for (const user of usersToSync) {
      try {
        await Therapist.create({
          user: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          password: user.password
        });
        syncedCount++;
        console.log(`Synced therapist document for user: ${user.email}`);
      } catch (error) {
        console.error(`Failed to sync therapist for user ${user.email}:`, error.message);
      }
    }
    
    res.json({
      success: true,
      message: `Synced ${syncedCount} therapist documents`,
      syncedCount,
      totalUsers: usersToSync.length
    });
  } catch (error) {
    console.error('Sync therapists error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while syncing therapists',
      error: error.message
    });
  }
});

// @route   GET /api/therapists/:id
// @desc    Get single therapist
// @access  Private (Supervisor only)
router.get('/:id', protect, supervisorOnly, async (req, res) => {
  try {
    const therapist = await User.findById(req.params.id)
      .select('firstName lastName email phone dateOfBirth gender createdAt lastLogin')
      .where({ role: 'therapist', isActive: true });

    if (!therapist) {
      return res.status(404).json({
        success: false,
        message: 'Therapist not found'
      });
    }

    res.json({
      success: true,
      data: therapist
    });

  } catch (error) {
    console.error('Get therapist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching therapist',
      error: error.message
    });
  }
});

module.exports = router;
