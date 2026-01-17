import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>CareConnect</h3>
            <p>AI-Powered Healthcare Support Platform</p>
            <p className="ngo-name">Jarurat Care NGO</p>
          </div>
          
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/patient-form">Request Support</a></li>
              <li><a href="/volunteer-form">Volunteer</a></li>
              <li><a href="/dashboard">Dashboard</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contact Us</h4>
            <p>📞 Helpline: +91-899419978</p>
            <p>📧 Email: buradvaibhav5@gmail.com</p>
            <p>🌐 Website: www.jaruratcare.org</p>
            <p>🚨 Emergency: 108</p>
          </div>
          
          <div className="footer-section">
            <h4>Our Services</h4>
            <ul>
              <li>Medical Consultations</li>
              <li>Medicine Assistance</li>
              <li>Emergency Transport</li>
              <li>Home Care</li>
              <li>Financial Aid</li>
              <li>Counseling</li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2026 CareConnect - Created By Vaibhav Burad. All rights reserved.</p>
          <p className="made-with">Made with ❤️ for healthcare accessibility</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
