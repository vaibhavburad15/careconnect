import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-brand">
          <Link to="/">
            <h1>CareConnect</h1>
          </Link>
          <p className="tagline">Internship task by vaibhav burad for Jarurat Care NGO</p>
        </div>
        
        <ul className="navbar-menu">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/patient-form">Request Support</Link></li>
          <li><Link to="/volunteer-form">Volunteer</Link></li>
          <li><Link to="/dashboard">Dashboard</Link></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
