import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import PatientForm from './components/PatientForm';
import VolunteerForm from './components/VolunteerForm';
import Dashboard from './components/Dashboard';
import Chatbot from './components/Chatbot';

function App() {
  const [showChatbot, setShowChatbot] = useState(false);

  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/patient-form" element={<PatientForm />} />
            <Route path="/volunteer-form" element={<VolunteerForm />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
        <Footer />
        
        {/* Chatbot Toggle Button */}
        <button 
          className="chatbot-toggle"
          onClick={() => setShowChatbot(!showChatbot)}
          aria-label="Toggle Chatbot"
        >
          {showChatbot ? '✕' : '💬'}
        </button>
        
        {/* Chatbot Component */}
        {showChatbot && <Chatbot onClose={() => setShowChatbot(false)} />}
      </div>
    </Router>
  );
}

export default App;
