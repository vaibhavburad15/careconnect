const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  userId: {
    type: String,
    default: 'anonymous'
  },
  messages: [{
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Metadata
  category: {
    type: String,
    enum: [
      'General Inquiry',
      'Medical Question',
      'Appointment',
      'Volunteer Info',
      'NGO Services',
      'Emergency',
      'Other'
    ],
    default: 'General Inquiry'
  },
  sentiment: {
    type: String,
    enum: ['Positive', 'Neutral', 'Negative', 'Urgent'],
    default: 'Neutral'
  },
  resolved: {
    type: Boolean,
    default: false
  },
  
  // Analytics
  messageCount: {
    type: Number,
    default: 0
  },
  averageResponseTime: Number,
  
  // Session info
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  duration: Number, // in seconds
  
  // Device and location info
  deviceInfo: {
    userAgent: String,
    platform: String,
    language: String
  },
  
  // Flags
  escalatedToHuman: {
    type: Boolean,
    default: false
  },
  containsEmergency: {
    type: Boolean,
    default: false
  }

}, {
  timestamps: true
});

// Indexes
chatHistorySchema.index({ sessionId: 1, createdAt: -1 });
chatHistorySchema.index({ category: 1 });
chatHistorySchema.index({ sentiment: 1 });

// Pre-save middleware to update message count
chatHistorySchema.pre('save', function(next) {
  this.messageCount = this.messages.length;
  
  // Calculate duration if session ended
  if (this.endTime) {
    this.duration = Math.floor((this.endTime - this.startTime) / 1000);
  }
  
  next();
});

// Method to add message
chatHistorySchema.methods.addMessage = function(role, content) {
  this.messages.push({
    role,
    content,
    timestamp: new Date()
  });
  this.messageCount = this.messages.length;
};

// Method to end session
chatHistorySchema.methods.endSession = function() {
  this.endTime = new Date();
  this.duration = Math.floor((this.endTime - this.startTime) / 1000);
};

// Static method to get active sessions
chatHistorySchema.statics.getActiveSessions = function() {
  return this.find({ endTime: { $exists: false } });
};

// Static method to get session statistics
chatHistorySchema.statics.getSessionStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgDuration: { $avg: '$duration' },
        avgMessages: { $avg: '$messageCount' }
      }
    }
  ]);
  return stats;
};

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
