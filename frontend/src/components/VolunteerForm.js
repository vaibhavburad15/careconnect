import React, { useState } from 'react';
import axios from 'axios';

const VolunteerForm = () => {
  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', age: '', gender: '',
    address: { street: '', city: '', state: '', pincode: '' },
    occupation: '', education: '', skills: [], availability: '',
    hoursPerWeek: '', previousVolunteerExperience: '',
    medicalBackground: false, medicalQualification: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const skillsOptions = ['Medical Knowledge', 'First Aid', 'Counseling', 'Transportation', 
    'Administrative', 'Fundraising', 'Teaching', 'Technical Support'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({...prev, [parent]: {...prev[parent], [child]: value}}));
    } else if (type === 'checkbox' && name === 'skills') {
      setFormData(prev => ({
        ...prev,
        skills: checked ? [...prev.skills, value] : prev.skills.filter(s => s !== value)
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({...prev, [name]: checked}));
    } else {
      setFormData(prev => ({...prev, [name]: value}));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('/api/volunteers', formData);
      setMessage({ type: 'success', text: `Registration successful! ID: ${response.data.data._id}` });
      // Reset form
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="container">
        <h1>Volunteer Registration</h1>
        {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}
        
        <form onSubmit={handleSubmit} className="volunteer-form">
          <section className="form-section">
            <h3>Personal Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Age *</label>
                <input type="number" name="age" value={formData.age} onChange={handleChange} required min="18" />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} required>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required pattern="[0-9]{10}" />
              </div>
            </div>
            
            <div className="form-group">
              <label>Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
          </section>

          <section className="form-section">
            <h3>Address</h3>
            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input type="text" name="address.city" value={formData.address.city} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>State *</label>
                <input type="text" name="address.state" value={formData.address.state} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Pincode *</label>
                <input type="text" name="address.pincode" value={formData.address.pincode} onChange={handleChange} required pattern="[0-9]{6}" />
              </div>
            </div>
          </section>

          <section className="form-section">
            <h3>Professional Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Occupation *</label>
                <input type="text" name="occupation" value={formData.occupation} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Education</label>
                <select name="education" value={formData.education} onChange={handleChange}>
                  <option value="">Select Education</option>
                  <option value="High School">High School</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Post Graduate">Post Graduate</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Skills *</label>
              <div className="checkbox-group">
                {skillsOptions.map(skill => (
                  <label key={skill} className="checkbox-label">
                    <input type="checkbox" name="skills" value={skill} 
                      checked={formData.skills.includes(skill)} onChange={handleChange} />
                    {skill}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Availability *</label>
                <select name="availability" value={formData.availability} onChange={handleChange} required>
                  <option value="">Select Availability</option>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Both">Both</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
              <div className="form-group">
                <label>Hours per Week</label>
                <input type="number" name="hoursPerWeek" value={formData.hoursPerWeek} onChange={handleChange} min="1" />
              </div>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input type="checkbox" name="medicalBackground" checked={formData.medicalBackground} onChange={handleChange} />
                I have a medical background
              </label>
            </div>
          </section>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register as Volunteer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VolunteerForm;
