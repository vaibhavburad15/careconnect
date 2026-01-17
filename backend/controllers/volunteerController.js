const Volunteer = require('../models/Volunteer');
const Patient = require('../models/Patient');
const { sendEmail } = require('../utils/emailService');

// @desc    Register new volunteer
// @route   POST /api/volunteers
// @access  Public
exports.registerVolunteer = async (req, res, next) => {
  try {
    const volunteerData = req.body;

    // Check if email already exists
    const existingVolunteer = await Volunteer.findOne({ email: volunteerData.email });
    if (existingVolunteer) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create volunteer
    const volunteer = await Volunteer.create(volunteerData);

    // Send welcome email
    if (volunteer.email) {
      try {
        await sendEmail({
          to: volunteer.email,
          subject: 'Welcome to Jarurat Care - Volunteer Registration',
          html: `
            <h2>Welcome ${volunteer.fullName}!</h2>
            <p>Thank you for registering as a volunteer with Jarurat Care.</p>
            <h3>Registration Details:</h3>
            <ul>
              <li><strong>Volunteer ID:</strong> ${volunteer._id}</li>
              <li><strong>Email:</strong> ${volunteer.email}</li>
              <li><strong>Phone:</strong> ${volunteer.phone}</li>
              <li><strong>Registration Date:</strong> ${new Date(volunteer.registrationDate).toLocaleDateString()}</li>
            </ul>
            <p>Your profile is currently under verification. Our team will review your application and contact you within 2-3 business days.</p>
            <h3>Next Steps:</h3>
            <ol>
              <li>Complete background verification (if required)</li>
              <li>Attend orientation session</li>
              <li>Start making a difference!</li>
            </ol>
            <p>If you have any questions, feel free to reach out to us.</p>
            <p><strong>Team Jarurat Care</strong></p>
            <p><em>Together, we can make healthcare accessible to all.</em></p>
          `
        });
      } catch (emailError) {
        console.error('Welcome email failed:', emailError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Volunteer registered successfully',
      data: volunteer
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get all volunteers
// @route   GET /api/volunteers
// @access  Private
exports.getAllVolunteers = async (req, res, next) => {
  try {
    const { status, verified, city, skills, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (verified !== undefined) filter.verified = verified === 'true';
    if (city) filter['address.city'] = new RegExp(city, 'i');
    if (skills) filter.skills = { $in: skills.split(',') };

    // Pagination
    const skip = (page - 1) * limit;

    const volunteers = await Volunteer.find(filter)
      .populate('assignedPatients', 'fullName supportType urgencyLevel')
      .sort({ registrationDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Volunteer.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: volunteers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: volunteers
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get volunteer by ID
// @route   GET /api/volunteers/:id
// @access  Private
exports.getVolunteerById = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findById(req.params.id)
      .populate('assignedPatients', 'fullName supportType urgencyLevel status');

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: volunteer
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Update volunteer
// @route   PUT /api/volunteers/:id
// @access  Private
exports.updateVolunteer = async (req, res, next) => {
  try {
    // Update last active timestamp
    req.body.lastActive = Date.now();

    const volunteer = await Volunteer.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Volunteer updated successfully',
      data: volunteer
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Delete volunteer
// @route   DELETE /api/volunteers/:id
// @access  Private
exports.deleteVolunteer = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findByIdAndDelete(req.params.id);

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Volunteer deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get available volunteers
// @route   GET /api/volunteers/available
// @access  Private
exports.getAvailableVolunteers = async (req, res, next) => {
  try {
    const volunteers = await Volunteer.find({
      status: 'Active',
      verified: true,
      currentAssignments: { $lt: 5 }
    }).sort({ currentAssignments: 1, rating: -1 });

    res.status(200).json({
      success: true,
      count: volunteers.length,
      data: volunteers
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get volunteer statistics
// @route   GET /api/volunteers/stats
// @access  Private
exports.getVolunteerStats = async (req, res, next) => {
  try {
    const totalVolunteers = await Volunteer.countDocuments();
    const activeVolunteers = await Volunteer.countDocuments({ status: 'Active' });
    const verifiedVolunteers = await Volunteer.countDocuments({ verified: true });

    const skillsDistribution = await Volunteer.aggregate([
      { $unwind: '$skills' },
      {
        $group: {
          _id: '$skills',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const topVolunteers = await Volunteer.find()
      .sort({ totalAssignmentsCompleted: -1, rating: -1 })
      .limit(5)
      .select('fullName totalAssignmentsCompleted rating');

    res.status(200).json({
      success: true,
      data: {
        total: totalVolunteers,
        active: activeVolunteers,
        verified: verifiedVolunteers,
        skillsDistribution,
        topVolunteers
      }
    });

  } catch (error) {
    next(error);
  }
};
