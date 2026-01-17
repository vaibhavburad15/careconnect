const ChatHistory = require('../models/ChatHistory');
const axios = require('axios');

// @desc    Send message to chatbot
// @route   POST /api/chatbot/message
// @access  Public
exports.sendMessage = async (req, res, next) => {
  try {
    const { message, sessionId, userId } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Message and sessionId are required'
      });
    }

    // Find or create chat session
    let chatSession = await ChatHistory.findOne({ sessionId });
    
    if (!chatSession) {
      chatSession = await ChatHistory.create({
        sessionId,
        userId: userId || 'anonymous',
        messages: [],
        startTime: new Date()
      });
    }

    // Add user message to history
    chatSession.addMessage('user', message);

    // Prepare context from previous messages
    const conversationHistory = chatSession.messages.slice(-10).map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    // Call Python AI service for chatbot response
    let botResponse = '';
    let category = 'General Inquiry';
    let sentiment = 'Neutral';

    try {
      const aiResponse = await axios.post(`${process.env.PYTHON_AI_URL}/chat`, {
        message,
        history: conversationHistory,
        context: 'healthcare_ngo'
      }, {
        timeout: 30000 // 30 seconds timeout
      });

      if (aiResponse.data) {
        botResponse = aiResponse.data.response;
        category = aiResponse.data.category || category;
        sentiment = aiResponse.data.sentiment || sentiment;
      }
    } catch (aiError) {
      console.error('AI service error:', aiError.message);
      
      // Fallback response if AI service fails
      botResponse = `Thank you for your message. I'm currently experiencing technical difficulties. 
      
For immediate assistance, please:
- Call our helpline: +91-899419978
- Email us at: buradvaibhav5@gmail.com


Our team will get back to you as soon as possible.`;
    }

    // Add bot response to history
    chatSession.addMessage('assistant', botResponse);
    
    // Update category and sentiment
    chatSession.category = category;
    chatSession.sentiment = sentiment;

    // Check for emergency keywords
    const emergencyKeywords = ['emergency', 'urgent', 'critical', 'dying', 'suicide', 'accident'];
    const containsEmergency = emergencyKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    );

    if (containsEmergency) {
      chatSession.containsEmergency = true;
      chatSession.sentiment = 'Urgent';
      
      // Add emergency response
      const emergencyMessage = `\n\n⚠️ EMERGENCY NOTICE: If this is a medical emergency, please call emergency services immediately at 108 or your local emergency number.`;
      botResponse += emergencyMessage;
    }

    await chatSession.save();

    res.status(200).json({
      success: true,
      data: {
        response: botResponse,
        sessionId: chatSession.sessionId,
        category: chatSession.category,
        sentiment: chatSession.sentiment,
        messageCount: chatSession.messageCount,
        timestamp: new Date()
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get chat history
// @route   GET /api/chatbot/history/:sessionId
// @access  Public
exports.getChatHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const chatSession = await ChatHistory.findOne({ sessionId });

    if (!chatSession) {
      return res.status(404).json({
        success: false,
        message: 'Chat session not found'
      });
    }

    res.status(200).json({
      success: true,
      data: chatSession
    });

  } catch (error) {
    next(error);
  }
};

// @desc    End chat session
// @route   POST /api/chatbot/end-session
// @access  Public
exports.endSession = async (req, res, next) => {
  try {
    const { sessionId, resolved } = req.body;

    const chatSession = await ChatHistory.findOne({ sessionId });

    if (!chatSession) {
      return res.status(404).json({
        success: false,
        message: 'Chat session not found'
      });
    }

    chatSession.endSession();
    if (resolved !== undefined) {
      chatSession.resolved = resolved;
    }
    
    await chatSession.save();

    res.status(200).json({
      success: true,
      message: 'Chat session ended',
      data: {
        sessionId: chatSession.sessionId,
        duration: chatSession.duration,
        messageCount: chatSession.messageCount
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get all chat sessions
// @route   GET /api/chatbot/sessions
// @access  Private
exports.getAllSessions = async (req, res, next) => {
  try {
    const { category, sentiment, resolved, page = 1, limit = 20 } = req.query;

    // Build filter
    const filter = {};
    if (category) filter.category = category;
    if (sentiment) filter.sentiment = sentiment;
    if (resolved !== undefined) filter.resolved = resolved === 'true';

    // Pagination
    const skip = (page - 1) * limit;

    const sessions = await ChatHistory.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-messages'); // Exclude messages for performance

    const total = await ChatHistory.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: sessions.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: sessions
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get chatbot statistics
// @route   GET /api/chatbot/stats
// @access  Private
exports.getChatbotStats = async (req, res, next) => {
  try {
    const totalSessions = await ChatHistory.countDocuments();
    const activeSessions = await ChatHistory.countDocuments({ endTime: { $exists: false } });
    const resolvedSessions = await ChatHistory.countDocuments({ resolved: true });

    const categoryStats = await ChatHistory.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const sentimentStats = await ChatHistory.aggregate([
      {
        $group: {
          _id: '$sentiment',
          count: { $sum: 1 }
        }
      }
    ]);

    const avgStats = await ChatHistory.aggregate([
      {
        $group: {
          _id: null,
          avgDuration: { $avg: '$duration' },
          avgMessages: { $avg: '$messageCount' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: totalSessions,
        active: activeSessions,
        resolved: resolvedSessions,
        resolvedRate: totalSessions > 0 ? ((resolvedSessions / totalSessions) * 100).toFixed(2) : 0,
        categoryDistribution: categoryStats,
        sentimentDistribution: sentimentStats,
        averages: avgStats[0] || { avgDuration: 0, avgMessages: 0 }
      }
    });

  } catch (error) {
    next(error);
  }
};
