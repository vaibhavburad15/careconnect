import React, { useState } from 'react';
import axios from 'axios';

const PatientForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    gender: '',
    phone: '',
    email: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: ''
    },
    medicalCondition: '',
    urgencyLevel: 'Medium',
    supportType: '',
    additionalNotes: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.post('/api/patients', formData);
      
      setMessage({
        type: 'success',
        text: `Request submitted successfully! Your Request ID: ${response.data.data._id}`
      });

      // Reset form
      setFormData({
        fullName: '',
        age: '',
        gender: '',
        phone: '',
        email: '',
        address: { street: '', city: '', state: '', pincode: '' },
        medicalCondition: '',
        urgencyLevel: 'Medium',
        supportType: '',
        additionalNotes: ''
      });

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to submit request. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="container">
        <div className="form-header">
          <h1>Patient Support Request Form</h1>
          <p>Fill out this form to request healthcare support from Jarurat Care</p>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        <form className="patient-form" onSubmit={handleSubmit}>
          {/* Personal Information */}
          <section className="form-section">
            <h3>Personal Information</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label>Age *</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  min="0"
                  max="150"
                  placeholder="Enter age"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email (Optional)</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
              />
            </div>
          </section>

          {/* Address Information */}
          <section className="form-section">
            <h3>Address Information</h3>
            
            <div className="form-group">
              <label>Street Address</label>
              <input
                type="text"
                name="address.street"
                value={formData.address.street}
                onChange={handleChange}
                placeholder="Enter street address"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  required
                  placeholder="Enter city"
                />
              </div>

              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleChange}
                  required
                  placeholder="Enter state"
                />
              </div>

              <div className="form-group">
                <label>Pincode</label>
                <input
                  type="text"
                  name="address.pincode"
                  value={formData.address.pincode}
                  onChange={handleChange}
                  pattern="[0-9]{6}"
                  placeholder="6-digit pincode"
                />
              </div>
            </div>
          </section>

          {/* Medical Information */}
          <section className="form-section">
            <h3>Medical Information</h3>
            
            <div className="form-group">
              <label>Medical Condition *</label>
              <textarea
                name="medicalCondition"
                value={formData.medicalCondition}
                onChange={handleChange}
                required
                rows="4"
                maxLength="500"
                placeholder="Please describe your medical condition..."
              />
              <small>{formData.medicalCondition.length}/500 characters</small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Support Type Needed *</label>
                <select
                  name="supportType"
                  value={formData.supportType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Support Type</option>
                  <option value="Medical Consultation">Medical Consultation</option>
                  <option value="Medicine Assistance">Medicine Assistance</option>
                  <option value="Emergency Transport">Emergency Transport</option>
                  <option value="Home Care">Home Care</option>
                  <option value="Financial Aid">Financial Aid</option>
                  <option value="Counseling">Counseling</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Urgency Level *</label>
                <select
                  name="urgencyLevel"
                  value={formData.urgencyLevel}
                  onChange={handleChange}
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Additional Notes</label>
              <textarea
                name="additionalNotes"
                value={formData.additionalNotes}
                onChange={handleChange}
                rows="4"
                maxLength="1000"
                placeholder="Any additional information..."
              />
              <small>{formData.additionalNotes.length}/1000 characters</small>
            </div>
          </section>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>

          <div className="form-help">
            <p><strong>Need immediate help?</strong></p>
            <p>Call our helpline: <a href="tel:+918999419978">+91-8999419978</a></p>
            <p>For emergencies: <a href="tel:108">108</a></p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
