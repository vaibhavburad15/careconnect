const express = require('express');
const router = express.Router();
const {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getPatientStats
} = require('../controllers/patientController');

// Patient routes
router.post('/', createPatient);
router.get('/', getAllPatients);
router.get('/stats', getPatientStats);
router.get('/:id', getPatientById);
router.put('/:id', updatePatient);
router.delete('/:id', deletePatient);

module.exports = router;
