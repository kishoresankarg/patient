const mongoose = require('mongoose');

const progressReportSchema = new mongoose.Schema({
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
  therapyPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TherapyPlan',
    required: true
  },
  reportDate: {
    type: Date,
    required: [true, 'Report date is required'],
    default: Date.now
  },
  reportPeriod: {
    startDate: {
      type: Date,
      required: [true, 'Period start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'Period end date is required']
    }
  },
  reportType: {
    type: String,
    enum: ['weekly', 'monthly', 'quarterly', 'annual', 'custom'],
    required: [true, 'Report type is required']
  },
  goalsProgress: [{
    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    description: String,
    baseline: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    currentProgress: {
      type: Number,
      min: 0,
      max: 100,
      required: [true, 'Current progress is required']
    },
    targetProgress: {
      type: Number,
      min: 0,
      max: 100,
      required: [true, 'Target progress is required']
    },
    status: {
      type: String,
      enum: ['on-track', 'behind', 'ahead', 'completed'],
      default: 'on-track'
    },
    notes: String
  }],
  activitiesCompleted: [{
    name: String,
    frequency: String,
    completionRate: {
      type: Number,
      min: 0,
      max: 100
    },
    effectiveness: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor'],
      default: 'good'
    },
    notes: String
  }],
  sessionsSummary: {
    totalSessions: {
      type: Number,
      default: 0
    },
    completedSessions: {
      type: Number,
      default: 0
    },
    cancelledSessions: {
      type: Number,
      default: 0
    },
    averageDuration: {
      type: Number,
      default: 0
    },
    attendanceRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  functionalImprovements: [{
    area: {
      type: String,
      required: [true, 'Improvement area is required'],
      enum: [
        'articulation',
        'fluency',
        'voice',
        'language-comprehension',
        'language-expression',
        'social-communication',
        'swallowing',
        'cognitive-communication',
        'other'
      ]
    },
    description: String,
    improvementLevel: {
      type: String,
      enum: ['significant', 'moderate', 'minimal', 'no-change'],
      default: 'moderate'
    },
    examples: [String]
  }],
  challenges: [{
    description: String,
    impact: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    strategies: [String]
  }],
  recommendations: {
    shortTerm: [String],
    longTerm: [String],
    modifications: [String]
  },
  nextSteps: [String],
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  notes: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
progressReportSchema.index({ patient: 1, reportDate: -1 });
progressReportSchema.index({ therapist: 1, reportDate: -1 });
progressReportSchema.index({ therapyPlan: 1, reportDate: -1 });
progressReportSchema.index({ reportType: 1, reportDate: -1 });

// Virtual for overall progress percentage
progressReportSchema.virtual('overallProgress').get(function() {
  if (this.goalsProgress.length === 0) return 0;
  const totalProgress = this.goalsProgress.reduce((sum, goal) => sum + goal.currentProgress, 0);
  return Math.round(totalProgress / this.goalsProgress.length);
});

// Virtual for progress trend
progressReportSchema.virtual('progressTrend').get(function() {
  if (this.goalsProgress.length === 0) return 'stable';
  
  let improved = 0;
  let declined = 0;
  
  this.goalsProgress.forEach(goal => {
    if (goal.currentProgress > goal.baseline) improved++;
    else if (goal.currentProgress < goal.baseline) declined++;
  });
  
  if (improved > declined) return 'improving';
  if (declined > improved) return 'declining';
  return 'stable';
});

// Ensure virtual fields are serialized
progressReportSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('ProgressReport', progressReportSchema);
