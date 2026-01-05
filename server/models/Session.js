const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  therapist: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  therapyPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'TherapyPlan', required: true },
  sessionDate: { type: Date, required: true },
  duration: { type: Number, required: true }, // in minutes
  sessionType: { type: String, enum: ['individual', 'group', 'assessment', 'evaluation', 'follow-up'], required: true },
  notes: String,
  overallProgress: { type: Number, min: 0, max: 100 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Session', sessionSchema);
