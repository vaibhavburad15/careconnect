const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  
  next();
};

// Patient validation rules
const patientValidationRules = () => {
  return [
    body('fullName')
      .trim()
      .notEmpty().withMessage('Full name is required')
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    
    body('age')
      .isInt({ min: 0, max: 150 }).withMessage('Please provide a valid age'),
    
    body('gender')
      .isIn(['Male', 'Female', 'Other']).withMessage('Please select a valid gender'),
    
    body('phone')
      .matches(/^[0-9]{10}$/).withMessage('Please provide a valid 10-digit phone number'),
    
    body('email')
      .optional()
      .isEmail().withMessage('Please provide a valid email'),
    
    body('address.city')
      .notEmpty().withMessage('City is required'),
    
    body('address.state')
      .notEmpty().withMessage('State is required'),
    
    body('medicalCondition')
      .notEmpty().withMessage('Please describe the medical condition')
      .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
    
    body('supportType')
      .isIn([
        'Medical Consultation',
        'Medicine Assistance',
        'Emergency Transport',
        'Home Care',
        'Financial Aid',
        'Counseling',
        'Other'
      ]).withMessage('Please select a valid support type')
  ];
};

// Volunteer validation rules
const volunteerValidationRules = () => {
  return [
    body('fullName')
      .trim()
      .notEmpty().withMessage('Full name is required')
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    
    body('email')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail(),
    
    body('phone')
      .matches(/^[0-9]{10}$/).withMessage('Please provide a valid 10-digit phone number'),
    
    body('age')
      .isInt({ min: 18, max: 100 }).withMessage('Volunteers must be at least 18 years old'),
    
    body('gender')
      .isIn(['Male', 'Female', 'Other']).withMessage('Please select a valid gender'),
    
    body('address.city')
      .notEmpty().withMessage('City is required'),
    
    body('address.state')
      .notEmpty().withMessage('State is required'),
    
    body('address.pincode')
      .matches(/^[0-9]{6}$/).withMessage('Please provide a valid 6-digit pincode'),
    
    body('occupation')
      .notEmpty().withMessage('Occupation is required'),
    
    body('availability')
      .isIn(['Weekdays', 'Weekends', 'Both', 'Flexible']).withMessage('Please select valid availability')
  ];
};

// Chatbot message validation
const chatMessageValidationRules = () => {
  return [
    body('message')
      .trim()
      .notEmpty().withMessage('Message is required')
      .isLength({ max: 1000 }).withMessage('Message cannot exceed 1000 characters'),
    
    body('sessionId')
      .notEmpty().withMessage('Session ID is required')
  ];
};

module.exports = {
  validate,
  patientValidationRules,
  volunteerValidationRules,
  chatMessageValidationRules
};
