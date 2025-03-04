const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');
const webpush = require('web-push');

// Configure web-push
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:example@fitlifehub.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// Get all notifications for the current user
router.get('/', isAuthenticated, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('sender', 'name profilePicture');
    
    const total = await Notification.countDocuments({ recipient: req.user.id });
    
    res.json({
      notifications,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get unread notification count
router.get('/unread-count', isAuthenticated, async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user.id,
      isRead: false
    });
    
    res.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark a notification as read
router.put('/:id/read', isAuthenticated, async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user.id
    });
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    notification.isRead = true;
    await notification.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark all notifications as read
router.put('/mark-all-read', isAuthenticated, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, isRead: false },
      { isRead: true }
    );
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a notification
router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user.id
    });
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    await notification.remove();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Save push subscription
router.post('/subscribe', isAuthenticated, async (req, res) => {
  try {
    const subscription = req.body.subscription;
    
    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ message: 'Invalid subscription' });
    }
    
    // Update user with the subscription
    await User.findByIdAndUpdate(req.user.id, {
      pushSubscription: subscription,
      notificationsEnabled: true
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving subscription:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update notification preferences
router.put('/preferences', isAuthenticated, async (req, res) => {
  try {
    const { enabled, preferences } = req.body;
    const updateData = {};
    
    if (enabled !== undefined) {
      updateData.notificationsEnabled = enabled;
    }
    
    if (preferences) {
      updateData.notificationPreferences = preferences;
    }
    
    await User.findByIdAndUpdate(req.user.id, updateData);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a notification (admin/coach only)
router.post('/', isAuthenticated, async (req, res) => {
  try {
    // Check if user is admin or coach
    if (req.user.role !== 'admin' && req.user.role !== 'coach') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const { recipientId, type, title, message, link, scheduledFor, metadata } = req.body;
    
    // Validate required fields
    if (!recipientId || !title || !message) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Create notification
    const notification = new Notification({
      recipient: recipientId,
      sender: req.user.id,
      type: type || 'custom',
      title,
      message,
      link,
      scheduledFor,
      metadata
    });
    
    await notification.save();
    
    // Send push notification if user has subscription and notifications enabled
    const recipient = await User.findById(recipientId);
    
    if (recipient && recipient.pushSubscription && recipient.notificationsEnabled) {
      try {
        await webpush.sendNotification(
          recipient.pushSubscription,
          JSON.stringify({
            title,
            body: message,
            icon: '/logo192.png',
            badge: '/badge.png',
            data: {
              url: link || '/',
              notificationId: notification._id
            }
          })
        );
      } catch (pushError) {
        console.error('Error sending push notification:', pushError);
        // If subscription is invalid, remove it
        if (pushError.statusCode === 410) {
          await User.findByIdAndUpdate(recipientId, {
            pushSubscription: null
          });
        }
      }
    }
    
    res.status(201).json({ notification });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send bulk notifications (admin only)
router.post('/bulk', isAuthenticated, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const { userIds, type, title, message, link, scheduledFor, metadata } = req.body;
    
    // Validate required fields
    if (!userIds || !Array.isArray(userIds) || !title || !message) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Create notifications for each user
    const notifications = [];
    
    for (const userId of userIds) {
      const notification = new Notification({
        recipient: userId,
        sender: req.user.id,
        type: type || 'system',
        title,
        message,
        link,
        scheduledFor,
        metadata
      });
      
      await notification.save();
      notifications.push(notification);
      
      // Send push notification if user has subscription and notifications enabled
      const recipient = await User.findById(userId);
      
      if (recipient && recipient.pushSubscription && recipient.notificationsEnabled) {
        try {
          await webpush.sendNotification(
            recipient.pushSubscription,
            JSON.stringify({
              title,
              body: message,
              icon: '/logo192.png',
              badge: '/badge.png',
              data: {
                url: link || '/',
                notificationId: notification._id
              }
            })
          );
        } catch (pushError) {
          console.error('Error sending push notification:', pushError);
          // If subscription is invalid, remove it
          if (pushError.statusCode === 410) {
            await User.findByIdAndUpdate(userId, {
              pushSubscription: null
            });
          }
        }
      }
    }
    
    res.status(201).json({ count: notifications.length });
  } catch (error) {
    console.error('Error sending bulk notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
