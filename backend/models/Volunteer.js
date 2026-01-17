const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  // Personal Information
  fullName: {
    type: String,
    required: [true, 'Please provide your full name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Please provide contact number'],
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  age: {
    type: Number,
    required: [true, 'Please provide your age'],
    min: [18, 'Volunteers must be at least 18 years old'],
    max: [100, 'Please provide a valid age']
  },
  gender: {
    type: String,
    required: [true, 'Please specify gender'],
    enum: ['Male', 'Female', 'Other']
  },

  // Address Information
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
      required: [true, 'Please provide pincode'],
      match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit pincode']
    }
  },

  // Professional Information
  occupation: {
    type: String,
    required: [true, 'Please provide your occupation']
  },
  education: {
    type: String,
    enum: ['High School', 'Undergraduate', 'Graduate', 'Post Graduate', 'Doctorate', 'Other']
  },
  
  // Volunteer Skills and Preferences
  skills: [{
    type: String,
    enum: [
      'Medical Knowledge',
      'First Aid',
      'Counseling',
      'Transportation',
      'Administrative',
      'Fundraising',
      'Teaching',
      'Technical Support',
      'Language Translation',
      'Other'
    ]
  }],
  availability: {
    type: String,
    required: [true, 'Please specify your availability'],
    enum: ['Weekdays', 'Weekends', 'Both', 'Flexible']
  },
  hoursPerWeek: {
    type: Number,
    min: [1, 'Please specify at least 1 hour per week'],
    max: [168, 'Invalid hours per week']
  },
  preferredSupportType: [{
    type: String,
    enum: [
      'Medical Consultation',
      'Medicine Assistance',
      'Emergency Transport',
      'Home Care',
      'Financial Aid',
      'Counseling',
      'Other'
    ]
  }],

  // Experience
  previousVolunteerExperience: {
    type: String,
    maxlength: [500, 'Experience description cannot exceed 500 characters']
  },
  medicalBackground: {
    type: Boolean,
    default: false
  },
  medicalQualification: String,

  // Status and Activity
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'On Break'],
    default: 'Active'
  },
  verified: {
    type: Boolean,
    default: false
  },
  backgroundCheckCompleted: {
    type: Boolean,
    default: false
  },

  // Assignment tracking
  assignedPatients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient'
  }],
  currentAssignments: {
    type: Number,
    default: 0
  },
  totalAssignmentsCompleted: {
    type: Number,
    default: 0
  },

  // Rating and Performance
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  
  // AI Matching Score (for algorithm)
  matchingScore: Number,

  // Metadata
  registrationDate: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }

}, {
  timestamps: true
});

// Indexes for better performance
volunteerSchema.index({ email: 1 });
volunteerSchema.index({ status: 1, verified: 1 });
volunteerSchema.index({ 'address.city': 1 });
volunteerSchema.index({ skills: 1 });

// Pre-save middleware
volunteerSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

// Method to check availability
volunteerSchema.methods.isAvailable = function() {
  return this.status === 'Active' && this.verified && this.currentAssignments < 5;
};

// Method to calculate average rating
volunteerSchema.methods.calculateAverageRating = function() {
  if (this.totalRatings === 0) return 0;
  return (this.rating / this.totalRatings).toFixed(1);
};

// Virtual for full address
volunteerSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} - ${this.address.pincode}`;
});

module.exports = mongoose.model('Volunteer', volunteerSchema);
