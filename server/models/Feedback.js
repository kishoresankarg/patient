const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session'
  },
  therapyPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TherapyPlan'
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  categories: [{
    category: {
      type: String,
      enum: [
        'communication',
        'professionalism',
        'effectiveness',
        'punctuality',
        'explanation',
        'patience',
        'overall-satisfaction'
      ]
    },
    score: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  comment: {
    type: String,
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  strengths: [String],
  areasForImprovement: [String],
  wouldRecommend: {
    type: Boolean,
    default: true
  },
  anonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'addressed', 'closed'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  response: {
    type: String,
    trim: true,
    maxlength: [1000, 'Response cannot exceed 1000 characters']
  },
  responseDate: Date,
  tags: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
feedbackSchema.index({ patient: 1, createdAt: -1 });
feedbackSchema.index({ therapist: 1, createdAt: -1 });
feedbackSchema.index({ rating: 1, createdAt: -1 });
feedbackSchema.index({ status: 1, createdAt: -1 });

// Virtual for average category score
feedbackSchema.virtual('averageCategoryScore').get(function() {
  if (this.categories.length === 0) return 0;
  const totalScore = this.categories.reduce((sum, cat) => sum + cat.score, 0);
  return Math.round((totalScore / this.categories.length) * 10) / 10;
});

// Virtual for feedback sentiment
feedbackSchema.virtual('sentiment').get(function() {
  if (this.rating >= 4) return 'positive';
  if (this.rating >= 3) return 'neutral';
  return 'negative';
});

// Virtual for response time
feedbackSchema.virtual('responseTime').get(function() {
  if (this.responseDate && this.createdAt) {
    const diffTime = Math.abs(this.responseDate - this.createdAt);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Ensure virtual fields are serialized
feedbackSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
