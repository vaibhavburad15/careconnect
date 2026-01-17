const express = require('express');
const router = express.Router();
const {
  registerVolunteer,
  getAllVolunteers,
  getVolunteerById,
  updateVolunteer,
  deleteVolunteer,
  getAvailableVolunteers,
  getVolunteerStats
} = require('../controllers/volunteerController');

// Volunteer routes
router.post('/', registerVolunteer);
router.get('/', getAllVolunteers);
router.get('/available', getAvailableVolunteers);
router.get('/stats', getVolunteerStats);
router.get('/:id', getVolunteerById);
router.put('/:id', updateVolunteer);
router.delete('/:id', deleteVolunteer);

module.exports = router;
