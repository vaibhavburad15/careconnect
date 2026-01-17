const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Volunteer = require('../models/Volunteer');
const ChatHistory = require('../models/ChatHistory');

// @desc    Get dashboard summary
// @route   GET /api/analytics/summary
// @access  Private
router.get('/summary', async (req, res) => {
  try {
    // Patient statistics
    const totalPatients = await Patient.countDocuments();
    const pendingPatients = await Patient.countDocuments({ status: 'Pending' });
    const completedPatients = await Patient.countDocuments({ status: 'Completed' });
    const urgentCases = await Patient.countDocuments({ 
      urgencyLevel: { $in: ['High', 'Critical'] },
      status: { $ne: 'Completed' }
    });

    // Volunteer statistics
    const totalVolunteers = await Volunteer.countDocuments();
    const activeVolunteers = await Volunteer.countDocuments({ status: 'Active' });
    const availableVolunteers = await Volunteer.countDocuments({
      status: 'Active',
      verified: true,
      currentAssignments: { $lt: 5 }
    });

    // Chatbot statistics
    const totalChats = await ChatHistory.countDocuments();
    const activeChats = await ChatHistory.countDocuments({ endTime: { $exists: false } });

    // Recent activity
    const recentPatients = await Patient.find()
      .sort({ requestDate: -1 })
      .limit(5)
      .select('fullName supportType urgencyLevel status requestDate');

    const recentVolunteers = await Volunteer.find()
      .sort({ registrationDate: -1 })
      .limit(5)
      .select('fullName skills status registrationDate');

    // Trends (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentPatientsCount = await Patient.countDocuments({
      requestDate: { $gte: thirtyDaysAgo }
    });

    const recentVolunteersCount = await Volunteer.countDocuments({
      registrationDate: { $gte: thirtyDaysAgo }
    });

    res.status(200).json({
      success: true,
      data: {
        patients: {
          total: totalPatients,
          pending: pendingPatients,
          completed: completedPatients,
          urgent: urgentCases,
          recent: recentPatientsCount
        },
        volunteers: {
          total: totalVolunteers,
          active: activeVolunteers,
          available: availableVolunteers,
          recent: recentVolunteersCount
        },
        chatbot: {
          total: totalChats,
          active: activeChats
        },
        recentActivity: {
          patients: recentPatients,
          volunteers: recentVolunteers
        }
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Generate detailed reports
// @route   GET /api/analytics/reports
// @access  Private
router.get('/reports', async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    let report = {};

    if (type === 'patients' || !type) {
      // Patient report
      const patientsByStatus = await Patient.aggregate([
        ...(Object.keys(dateFilter).length > 0 ? [{ $match: { requestDate: dateFilter } }] : []),
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgUrgencyScore: { $avg: '$aiUrgencyScore' }
          }
        }
      ]);

      const patientsByUrgency = await Patient.aggregate([
        ...(Object.keys(dateFilter).length > 0 ? [{ $match: { requestDate: dateFilter } }] : []),
        {
          $group: {
            _id: '$urgencyLevel',
            count: { $sum: 1 }
          }
        }
      ]);

      const patientsByCity = await Patient.aggregate([
        ...(Object.keys(dateFilter).length > 0 ? [{ $match: { requestDate: dateFilter } }] : []),
        {
          $group: {
            _id: '$address.city',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      report.patients = {
        byStatus: patientsByStatus,
        byUrgency: patientsByUrgency,
        byCity: patientsByCity
      };
    }

    if (type === 'volunteers' || !type) {
      // Volunteer report
      const volunteersByStatus = await Volunteer.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgRating: { $avg: '$rating' }
          }
        }
      ]);

      const volunteersBySkills = await Volunteer.aggregate([
        { $unwind: '$skills' },
        {
          $group: {
            _id: '$skills',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]);

      report.volunteers = {
        byStatus: volunteersByStatus,
        bySkills: volunteersBySkills
      };
    }

    res.status(200).json({
      success: true,
      data: report
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
