const Volunteer = require('../models/Volunteer');

/**
 * Smart volunteer matching algorithm
 * Matches patients with suitable volunteers based on multiple factors
 */
const matchVolunteer = async (patient) => {
  try {
    // Find available volunteers
    const availableVolunteers = await Volunteer.find({
      status: 'Active',
      verified: true,
      currentAssignments: { $lt: 5 }
    });

    if (availableVolunteers.length === 0) {
      return null;
    }

    // Calculate matching score for each volunteer
    const scoredVolunteers = availableVolunteers.map(volunteer => {
      let score = 0;

      // Factor 1: Location matching (highest priority)
      if (volunteer.address.city === patient.address.city) {
        score += 50;
      } else if (volunteer.address.state === patient.address.state) {
        score += 25;
      }

      // Factor 2: Skills matching
      const patientSupportType = patient.supportType;
      
      if (patientSupportType === 'Medical Consultation' && volunteer.skills.includes('Medical Knowledge')) {
        score += 30;
      } else if (patientSupportType === 'Emergency Transport' && volunteer.skills.includes('Transportation')) {
        score += 30;
      } else if (patientSupportType === 'Counseling' && volunteer.skills.includes('Counseling')) {
        score += 30;
      } else if (volunteer.preferredSupportType.includes(patientSupportType)) {
        score += 20;
      }

      // Factor 3: Medical background for medical cases
      if (volunteer.medicalBackground && 
          (patientSupportType === 'Medical Consultation' || patientSupportType === 'Medicine Assistance')) {
        score += 20;
      }

      // Factor 4: Current workload (lower is better)
      const workloadScore = (5 - volunteer.currentAssignments) * 3;
      score += workloadScore;

      // Factor 5: Performance rating
      const ratingScore = volunteer.rating * 2;
      score += ratingScore;

      // Factor 6: Experience
      const experienceScore = volunteer.totalAssignmentsCompleted > 0 ? 
        Math.min(volunteer.totalAssignmentsCompleted, 10) : 0;
      score += experienceScore;

      // Factor 7: Availability
      if (volunteer.availability === 'Both' || volunteer.availability === 'Flexible') {
        score += 5;
      }

      return {
        volunteer,
        score
      };
    });

    // Sort by score (descending)
    scoredVolunteers.sort((a, b) => b.score - a.score);

    // Return best match
    const bestMatch = scoredVolunteers[0];

    if (bestMatch && bestMatch.score >= 30) { // Minimum threshold
      // Update volunteer assignment
      const volunteer = bestMatch.volunteer;
      volunteer.currentAssignments += 1;
      volunteer.assignedPatients.push(patient._id);
      volunteer.lastActive = Date.now();
      await volunteer.save();

      console.log(`✅ Matched patient ${patient._id} with volunteer ${volunteer._id} (Score: ${bestMatch.score})`);
      
      return volunteer;
    }

    return null;

  } catch (error) {
    console.error('❌ Volunteer matching error:', error.message);
    throw error;
  }
};

/**
 * Release volunteer from assignment
 */
const releaseVolunteer = async (volunteerId, patientId) => {
  try {
    const volunteer = await Volunteer.findById(volunteerId);
    
    if (!volunteer) {
      throw new Error('Volunteer not found');
    }

    // Remove patient from assignments
    volunteer.assignedPatients = volunteer.assignedPatients.filter(
      id => id.toString() !== patientId.toString()
    );
    
    volunteer.currentAssignments = Math.max(0, volunteer.currentAssignments - 1);
    volunteer.totalAssignmentsCompleted += 1;
    volunteer.lastActive = Date.now();
    
    await volunteer.save();

    console.log(`✅ Released volunteer ${volunteerId} from patient ${patientId}`);
    
    return volunteer;

  } catch (error) {
    console.error('❌ Release volunteer error:', error.message);
    throw error;
  }
};

/**
 * Get matching recommendations for a patient
 */
const getMatchingRecommendations = async (patientId) => {
  try {
    const Patient = require('../models/Patient');
    const patient = await Patient.findById(patientId);

    if (!patient) {
      throw new Error('Patient not found');
    }

    const availableVolunteers = await Volunteer.find({
      status: 'Active',
      verified: true,
      currentAssignments: { $lt: 5 }
    }).limit(5);

    const recommendations = availableVolunteers.map(volunteer => {
      // Calculate compatibility score
      let compatibility = 0;

      if (volunteer.address.city === patient.address.city) compatibility += 40;
      if (volunteer.preferredSupportType.includes(patient.supportType)) compatibility += 30;
      if (volunteer.medicalBackground) compatibility += 15;
      compatibility += volunteer.rating * 3;

      return {
        volunteerId: volunteer._id,
        volunteerName: volunteer.fullName,
        skills: volunteer.skills,
        location: `${volunteer.address.city}, ${volunteer.address.state}`,
        currentLoad: volunteer.currentAssignments,
        rating: volunteer.rating,
        compatibility: Math.min(compatibility, 100)
      };
    });

    recommendations.sort((a, b) => b.compatibility - a.compatibility);

    return recommendations;

  } catch (error) {
    console.error('❌ Get recommendations error:', error.message);
    throw error;
  }
};

module.exports = {
  matchVolunteer,
  releaseVolunteer,
  getMatchingRecommendations
};
