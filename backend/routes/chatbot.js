const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getChatHistory,
  endSession,
  getAllSessions,
  getChatbotStats
} = require('../controllers/chatbotController');

// Chatbot routes
router.post('/message', sendMessage);
router.get('/history/:sessionId', getChatHistory);
router.post('/end-session', endSession);
router.get('/sessions', getAllSessions);
router.get('/stats', getChatbotStats);

module.exports = router;
