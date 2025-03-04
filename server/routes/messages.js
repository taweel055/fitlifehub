const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { isAuthenticated } = require('../middleware/auth');

/**
 * @route   GET /api/messages
 * @desc    Get all conversations for the authenticated user
 * @access  Private
 */
router.get('/', isAuthenticated, async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const conversations = [
      {
        id: '1',
        participants: [
          {
            id: req.user.id,
            name: req.user.name,
            profilePicture: req.user.profilePicture || 'https://example.com/default-profile.jpg'
          },
          {
            id: '101',
            name: 'Coach Sarah',
            profilePicture: 'https://example.com/coach-sarah.jpg',
            role: 'coach'
          }
        ],
        lastMessage: {
          id: '123',
          sender: '101',
          content: 'How is your training going?',
          timestamp: new Date(Date.now() - 3600000), // 1 hour ago
          read: true
        },
        unreadCount: 0
      },
      {
        id: '2',
        participants: [
          {
            id: req.user.id,
            name: req.user.name,
            profilePicture: req.user.profilePicture || 'https://example.com/default-profile.jpg'
          },
          {
            id: '102',
            name: 'Nutritionist Emma',
            profilePicture: 'https://example.com/nutritionist-emma.jpg',
            role: 'nutritionist'
          }
        ],
        lastMessage: {
          id: '456',
          sender: '102',
          content: 'Remember to log your meals for today!',
          timestamp: new Date(Date.now() - 86400000), // 1 day ago
          read: false
        },
        unreadCount: 2
      }
    ];
    
    res.json({ conversations });
  } catch (err) {
    console.error('Error fetching conversations:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/messages/:conversationId
 * @desc    Get messages for a specific conversation
 * @access  Private
 */
router.get('/:conversationId', isAuthenticated, async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const conversations = {
      '1': {
        id: '1',
        participants: [
          {
            id: req.user.id,
            name: req.user.name,
            profilePicture: req.user.profilePicture || 'https://example.com/default-profile.jpg'
          },
          {
            id: '101',
            name: 'Coach Sarah',
            profilePicture: 'https://example.com/coach-sarah.jpg',
            role: 'coach'
          }
        ],
        messages: [
          {
            id: '121',
            sender: req.user.id,
            content: 'Hi Coach Sarah, I have a question about my workout plan.',
            timestamp: new Date(Date.now() - 7200000), // 2 hours ago
            read: true
          },
          {
            id: '122',
            sender: '101',
            content: 'Of course! What would you like to know?',
            timestamp: new Date(Date.now() - 7000000), // 1 hour 56 minutes ago
            read: true
          },
          {
            id: '123',
            sender: '101',
            content: 'How is your training going?',
            timestamp: new Date(Date.now() - 3600000), // 1 hour ago
            read: true
          }
        ]
      },
      '2': {
        id: '2',
        participants: [
          {
            id: req.user.id,
            name: req.user.name,
            profilePicture: req.user.profilePicture || 'https://example.com/default-profile.jpg'
          },
          {
            id: '102',
            name: 'Nutritionist Emma',
            profilePicture: 'https://example.com/nutritionist-emma.jpg',
            role: 'nutritionist'
          }
        ],
        messages: [
          {
            id: '451',
            sender: '102',
            content: 'Hello! I noticed you haven\'t logged your meals for the past few days.',
            timestamp: new Date(Date.now() - 172800000), // 2 days ago
            read: true
          },
          {
            id: '452',
            sender: req.user.id,
            content: 'Sorry about that, I\'ve been really busy with work.',
            timestamp: new Date(Date.now() - 100800000), // 1 day and 4 hours ago
            read: true
          },
          {
            id: '453',
            sender: '102',
            content: 'I understand, but tracking your nutrition is crucial for your progress.',
            timestamp: new Date(Date.now() - 100000000), // 1 day and 3 hours ago
            read: false
          },
          {
            id: '456',
            sender: '102',
            content: 'Remember to log your meals for today!',
            timestamp: new Date(Date.now() - 86400000), // 1 day ago
            read: false
          }
        ]
      }
    };
    
    const conversation = conversations[req.params.conversationId];
    
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    
    // Check if user is a participant in the conversation
    const isParticipant = conversation.participants.some(
      participant => participant.id === req.user.id
    );
    
    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to view this conversation' });
    }
    
    res.json({ conversation });
  } catch (err) {
    console.error('Error fetching conversation:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/messages/:conversationId
 * @desc    Send a message in a conversation
 * @access  Private
 */
router.post('/:conversationId', isAuthenticated, async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Message content is required' });
    }
    
    // In a real implementation, this would save to a database
    // For now, we'll return a mock response
    const newMessage = {
      id: Date.now().toString(),
      sender: req.user.id,
      content,
      timestamp: new Date(),
      read: false
    };
    
    res.status(201).json({
      message: 'Message sent successfully',
      newMessage
    });
  } catch (err) {
    console.error('Error sending message:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/messages/new
 * @desc    Start a new conversation
 * @access  Private
 */
router.post('/new', isAuthenticated, async (req, res) => {
  try {
    const { recipientId, content } = req.body;
    
    if (!recipientId) {
      return res.status(400).json({ message: 'Recipient ID is required' });
    }
    
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Message content is required' });
    }
    
    // In a real implementation, this would save to a database
    // For now, we'll return a mock response
    const newConversation = {
      id: Date.now().toString(),
      participants: [
        {
          id: req.user.id,
          name: req.user.name,
          profilePicture: req.user.profilePicture || 'https://example.com/default-profile.jpg'
        },
        {
          id: recipientId,
          name: 'New Contact',
          profilePicture: 'https://example.com/default-profile.jpg'
        }
      ],
      messages: [
        {
          id: Date.now().toString(),
          sender: req.user.id,
          content,
          timestamp: new Date(),
          read: false
        }
      ],
      lastMessage: {
        id: Date.now().toString(),
        sender: req.user.id,
        content,
        timestamp: new Date(),
        read: false
      },
      unreadCount: 0
    };
    
    res.status(201).json({
      message: 'Conversation started successfully',
      conversation: newConversation
    });
  } catch (err) {
    console.error('Error starting conversation:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   PUT /api/messages/:conversationId/read
 * @desc    Mark all messages in a conversation as read
 * @access  Private
 */
router.put('/:conversationId/read', isAuthenticated, async (req, res) => {
  try {
    // In a real implementation, this would update in a database
    // For now, we'll return a mock response
    
    res.json({
      message: 'Messages marked as read successfully'
    });
  } catch (err) {
    console.error('Error marking messages as read:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   DELETE /api/messages/:conversationId/:messageId
 * @desc    Delete a message
 * @access  Private
 */
router.delete('/:conversationId/:messageId', isAuthenticated, async (req, res) => {
  try {
    // In a real implementation, this would delete from a database
    // For now, we'll return a mock response
    
    res.json({
      message: 'Message deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
