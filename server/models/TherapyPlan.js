const mongoose = require('mongoose');

const therapyPlanSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  therapist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  diagnosis: { type: String, required: true },
  goals: [
    {
      description: String,
      targetDate: Date
    }
  ],
  activities: [
    {
      name: String,
      description: String,
      duration: Number,
      frequency: String
    }
  ],
  duration: {
    startDate: Date,
    endDate: Date,
    estimatedSessions: Number
  },
  approvalStatus: {
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: String
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TherapyPlan', therapyPlanSchema);
