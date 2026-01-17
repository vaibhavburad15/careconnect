const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  // Personal Information
  fullName: {
    type: String,
    required: [true, 'Please provide patient full name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  age: {
    type: Number,
    required: [true, 'Please provide patient age'],
    min: [0, 'Age must be a positive number'],
    max: [150, 'Please provide a valid age']
  },
  gender: {
    type: String,
    required: [true, 'Please specify gender'],
    enum: ['Male', 'Female', 'Other']
  },
  phone: {
    type: String,
    required: [true, 'Please provide contact number'],
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  address: {
    street: String,
    city: {
      type: String,
      required: [true, 'Please provide city']
    },
    state: {
      type: String,
      required: [true, 'Please provide state']
    },
    pincode: {
      type: String,
      match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit pincode']
    }
  },

  // Medical Information
  medicalCondition: {
    type: String,
    required: [true, 'Please describe the medical condition'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  urgencyLevel: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  supportType: {
    type: String,
    required: [true, 'Please specify type of support needed'],
    enum: [
      'Medical Consultation',
      'Medicine Assistance',
      'Emergency Transport',
      'Home Care',
      'Financial Aid',
      'Counseling',
      'Other'
    ]
  },
  additionalNotes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },

  // Status and Assignment
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  assignedVolunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Volunteer'
  },
  
  // AI Generated Fields
  aiUrgencyScore: {
    type: Number,
    min: 0,
    max: 100
  },
  aiSummary: String,
  aiRecommendations: [String],

  // Metadata
  requestDate: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  completedDate: Date,
  
  // Auto-response tracking
  autoResponseSent: {
    type: Boolean,
    default: false
  },
  autoResponseDate: Date

}, {
  timestamps: true
});

// Indexes for better query performance
patientSchema.index({ status: 1, urgencyLevel: -1 });
patientSchema.index({ requestDate: -1 });
patientSchema.index({ city: 1 });

// Pre-save middleware to update lastUpdated
patientSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

// Virtual for days since request
patientSchema.virtual('daysSinceRequest').get(function() {
  return Math.floor((Date.now() - this.requestDate) / (1000 * 60 * 60 * 24));
});

// Method to check if urgent
patientSchema.methods.isUrgent = function() {
  return this.urgencyLevel === 'High' || this.urgencyLevel === 'Critical';
};

module.exports = mongoose.model('Patient', patientSchema);
