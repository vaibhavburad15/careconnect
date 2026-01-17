import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await axios.get('/api/analytics/summary');
      setSummary(response.data.data);
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (!summary) {
    return <div className="error">Failed to load dashboard data</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <h1>Analytics Dashboard</h1>
        
        <div className="dashboard-grid">
          {/* Patient Stats */}
          <div className="dashboard-section">
            <h2>Patient Statistics</h2>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-number">{summary.patients.total}</div>
                <div className="stat-label">Total Patients</div>
              </div>
              <div className="stat-card urgent">
                <div className="stat-number">{summary.patients.urgent}</div>
                <div className="stat-label">Urgent Cases</div>
              </div>
              <div className="stat-card pending">
                <div className="stat-number">{summary.patients.pending}</div>
                <div className="stat-label">Pending</div>
              </div>
              <div className="stat-card completed">
                <div className="stat-number">{summary.patients.completed}</div>
                <div className="stat-label">Completed</div>
              </div>
            </div>
          </div>

          {/* Volunteer Stats */}
          <div className="dashboard-section">
            <h2>Volunteer Statistics</h2>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-number">{summary.volunteers.total}</div>
                <div className="stat-label">Total Volunteers</div>
              </div>
              <div className="stat-card active">
                <div className="stat-number">{summary.volunteers.active}</div>
                <div className="stat-label">Active</div>
              </div>
              <div className="stat-card available">
                <div className="stat-number">{summary.volunteers.available}</div>
                <div className="stat-label">Available</div>
              </div>
            </div>
          </div>

          {/* Chatbot Stats */}
          <div className="dashboard-section">
            <h2>AI Chatbot Activity</h2>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-number">{summary.chatbot.total}</div>
                <div className="stat-label">Total Conversations</div>
              </div>
              <div className="stat-card active">
                <div className="stat-number">{summary.chatbot.active}</div>
                <div className="stat-label">Active Chats</div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="dashboard-section full-width">
            <h2>Recent Patient Requests</h2>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Support Type</th>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentActivity.patients.map((patient) => (
                    <tr key={patient._id}>
                      <td>{patient.fullName}</td>
                      <td>{patient.supportType}</td>
                      <td>
                        <span className={`badge urgency-${patient.urgencyLevel.toLowerCase()}`}>
                          {patient.urgencyLevel}
                        </span>
                      </td>
                      <td>
                        <span className={`badge status-${patient.status.toLowerCase().replace(' ', '-')}`}>
                          {patient.status}
                        </span>
                      </td>
                      <td>{new Date(patient.requestDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Volunteers */}
          <div className="dashboard-section full-width">
            <h2>Recent Volunteer Registrations</h2>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Skills</th>
                    <th>Status</th>
                    <th>Registration Date</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentActivity.volunteers.map((volunteer) => (
                    <tr key={volunteer._id}>
                      <td>{volunteer.fullName}</td>
                      <td>{volunteer.skills.join(', ')}</td>
                      <td>
                        <span className={`badge status-${volunteer.status.toLowerCase()}`}>
                          {volunteer.status}
                        </span>
                      </td>
                      <td>{new Date(volunteer.registrationDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
