import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">Welcome to CareConnect</h1>
            <p className="hero-subtitle">AI-Powered Healthcare Support Platform</p>
            <p className="hero-description">
              Connecting patients with volunteers for accessible healthcare. 
              Powered by artificial intelligence to serve better.
            </p>
            <div className="hero-buttons">
              <Link to="/patient-form" className="btn btn-primary">
                Request Support
              </Link>
              <Link to="/volunteer-form" className="btn btn-secondary">
                Become a Volunteer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2>Our Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3>AI Chatbot</h3>
              <p>24/7 intelligent chatbot for instant healthcare guidance and FAQs</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Quick Response</h3>
              <p>Automated patient request processing with urgency classification</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Smart Matching</h3>
              <p>AI-powered volunteer-patient matching algorithm</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Analytics Dashboard</h3>
              <p>Real-time insights and data-driven decision making</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📧</div>
              <h3>Auto Notifications</h3>
              <p>Automated email updates and status notifications</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Secure & Private</h3>
              <p>Your data is encrypted and kept confidential</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services">
        <div className="container">
          <h2>Our Services</h2>
          <div className="services-grid">
            <div className="service-item">
              <h4>🩺 Medical Consultation</h4>
              <p>Free medical consultations with qualified professionals</p>
            </div>
            
            <div className="service-item">
              <h4>💊 Medicine Assistance</h4>
              <p>Help with obtaining necessary medications</p>
            </div>
            
            <div className="service-item">
              <h4>🚑 Emergency Transport</h4>
              <p>Ambulance and emergency transportation services</p>
            </div>
            
            <div className="service-item">
              <h4>🏠 Home Care</h4>
              <p>Professional home healthcare services</p>
            </div>
            
            <div className="service-item">
              <h4>💰 Financial Aid</h4>
              <p>Financial assistance for medical expenses</p>
            </div>
            
            <div className="service-item">
              <h4>🧠 Counseling</h4>
              <p>Mental health and emotional support counseling</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <h3>1000+</h3>
              <p>Patients Helped</p>
            </div>
            
            <div className="stat-item">
              <h3>500+</h3>
              <p>Active Volunteers</p>
            </div>
            
            <div className="stat-item">
              <h3>50+</h3>
              <p>Cities Covered</p>
            </div>
            
            <div className="stat-item">
              <h3>24/7</h3>
              <p>AI Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <h2>Make a Difference Today</h2>
          <p>Join us in making healthcare accessible to everyone</p>
          <div className="cta-buttons">
            <Link to="/patient-form" className="btn btn-light">
              Get Help Now
            </Link>
            <Link to="/volunteer-form" className="btn btn-outline">
              Join as Volunteer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
