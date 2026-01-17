const Patient = require('../models/Patient');
const { sendEmail } = require('../utils/emailService');
const { matchVolunteer } = require('../utils/matchingAlgorithm');
const axios = require('axios');

// @desc    Create new patient request
// @route   POST /api/patients
// @access  Public
exports.createPatient = async (req, res, next) => {
  try {
    const patientData = req.body;

    // Call Python AI service for urgency classification
    try {
      const aiResponse = await axios.post(`${process.env.PYTHON_AI_URL}/analyze-urgency`, {
        medicalCondition: patientData.medicalCondition,
        additionalNotes: patientData.additionalNotes || ''
      });

      if (aiResponse.data) {
        patientData.aiUrgencyScore = aiResponse.data.urgencyScore;
        patientData.aiSummary = aiResponse.data.summary;
        patientData.aiRecommendations = aiResponse.data.recommendations;
        
        // Update urgency level based on AI score
        if (aiResponse.data.urgencyScore >= 80) {
          patientData.urgencyLevel = 'Critical';
        } else if (aiResponse.data.urgencyScore >= 60) {
          patientData.urgencyLevel = 'High';
        } else if (aiResponse.data.urgencyScore >= 40) {
          patientData.urgencyLevel = 'Medium';
        } else {
          patientData.urgencyLevel = 'Low';
        }
      }
    } catch (aiError) {
      console.warn('AI service unavailable, using default urgency level:', aiError.message);
    }

    // Create patient
    const patient = await Patient.create(patientData);

    // Send auto-response email
    if (patient.email) {
      try {
        await sendEmail({
          to: patient.email,
          subject: 'Support Request Received - Jarurat Care',
          html: `
            <h2>Dear ${patient.fullName},</h2>
            <p>Thank you for reaching out to Jarurat Care. We have received your support request.</p>
            <h3>Request Details:</h3>
            <ul>
              <li><strong>Request ID:</strong> ${patient._id}</li>
              <li><strong>Support Type:</strong> ${patient.supportType}</li>
              <li><strong>Urgency Level:</strong> ${patient.urgencyLevel}</li>
              <li><strong>Date:</strong> ${new Date(patient.requestDate).toLocaleDateString()}</li>
            </ul>
            <p>Our team will review your request and assign a volunteer shortly. You will receive updates via this email.</p>
            ${patient.aiRecommendations && patient.aiRecommendations.length > 0 ? `
              <h3>Immediate Recommendations:</h3>
              <ul>
                ${patient.aiRecommendations.map(rec => `<li>${rec}</li>`).join('')}
              </ul>
            ` : ''}
            <p>For urgent matters, please contact our helpline: <strong>+91-XXXXXXXXXX</strong></p>
            <p>Stay safe and healthy!</p>
            <p><strong>Team Jarurat Care</strong></p>
          `
        });
        
        patient.autoResponseSent = true;
        patient.autoResponseDate = new Date();
        await patient.save();
      } catch (emailError) {
        console.error('Email sending failed:', emailError.message);
      }
    }

    // Try to match with available volunteer
    if (patient.urgencyLevel === 'High' || patient.urgencyLevel === 'Critical') {
      try {
        const matchedVolunteer = await matchVolunteer(patient);
        if (matchedVolunteer) {
          patient.assignedVolunteer = matchedVolunteer._id;
          patient.status = 'In Progress';
          await patient.save();
        }
      } catch (matchError) {
        console.warn('Volunteer matching failed:', matchError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Patient request created successfully',
      data: patient
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private
exports.getAllPatients = async (req, res, next) => {
  try {
    const { status, urgencyLevel, city, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (urgencyLevel) filter.urgencyLevel = urgencyLevel;
    if (city) filter['address.city'] = new RegExp(city, 'i');

    // Pagination
    const skip = (page - 1) * limit;

    const patients = await Patient.find(filter)
      .populate('assignedVolunteer', 'fullName phone email')
      .sort({ requestDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Patient.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: patients.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: patients
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Private
exports.getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedVolunteer', 'fullName phone email skills');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.status(200).json({
      success: true,
      data: patient
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Private
exports.updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Patient updated successfully',
      data: patient
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Private
exports.deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Patient deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get patient statistics
// @route   GET /api/patients/stats
// @access  Private
exports.getPatientStats = async (req, res, next) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const urgencyStats = await Patient.aggregate([
      {
        $group: {
          _id: '$urgencyLevel',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        byStatus: stats,
        byUrgency: urgencyStats
      }
    });

  } catch (error) {
    next(error);
  }
};
