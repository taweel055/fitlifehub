const cron = require('node-cron');
const Notification = require('../models/Notification');
const User = require('../models/User');
const webpush = require('web-push');

// Configure web-push
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:example@fitlifehub.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// Helper function to send push notification
const sendPushNotification = async (user, notification) => {
  if (user.pushSubscription && user.notificationsEnabled) {
    try {
      await webpush.sendNotification(
        user.pushSubscription,
        JSON.stringify({
          title: notification.title,
          body: notification.message,
          icon: '/logo192.png',
          badge: '/badge.png',
          data: {
            url: notification.link || '/',
            notificationId: notification._id
          }
        })
      );
      console.log(`Push notification sent to user ${user._id}`);
    } catch (error) {
      console.error('Error sending push notification:', error);
      // If subscription is invalid, remove it
      if (error.statusCode === 410) {
        await User.findByIdAndUpdate(user._id, {
          pushSubscription: null
        });
      }
    }
  }
};

// Process scheduled notifications
const processScheduledNotifications = async () => {
  try {
    const now = new Date();
    
    // Find notifications scheduled for now or in the past that haven't been processed
    const notifications = await Notification.find({
      scheduledFor: { $lte: now },
      isRead: false
    }).populate('recipient');
    
    console.log(`Processing ${notifications.length} scheduled notifications`);
    
    for (const notification of notifications) {
      // Send push notification
      if (notification.recipient) {
        await sendPushNotification(notification.recipient, notification);
      }
    }
  } catch (error) {
    console.error('Error processing scheduled notifications:', error);
  }
};

// Schedule meal reminders for users with meal plans
const scheduleMealReminders = async () => {
  try {
    // Find users with purchased plans that include diet plans
    const users = await User.find({
      'purchasedPlans.plan': { $exists: true },
      'notificationsEnabled': true,
      'notificationPreferences.mealReminders': true
    }).populate({
      path: 'purchasedPlans.plan',
      match: { $or: [{ type: 'diet' }, { type: 'combined' }] },
      select: 'title dietPlan'
    });
    
    for (const user of users) {
      // Filter out plans without diet plans
      const activePlans = user.purchasedPlans.filter(
        purchase => purchase.plan && (purchase.plan.type === 'diet' || purchase.plan.type === 'combined')
      );
      
      for (const purchase of activePlans) {
        const plan = purchase.plan;
        
        if (plan.dietPlan && plan.dietPlan.days) {
          // Get current day in the plan (cycle through days if needed)
          const daysSincePurchase = Math.floor(
            (new Date() - purchase.purchaseDate) / (1000 * 60 * 60 * 24)
          );
          const currentDayIndex = daysSincePurchase % plan.dietPlan.days.length;
          const currentDay = plan.dietPlan.days[currentDayIndex];
          
          if (currentDay && currentDay.meals) {
            for (const meal of currentDay.meals) {
              if (meal.time) {
                // Parse meal time (format: "HH:MM")
                const [hours, minutes] = meal.time.split(':').map(Number);
                
                // Create a date for today with the meal time
                const mealTime = new Date();
                mealTime.setHours(hours, minutes, 0, 0);
                
                // If meal time is in the future and within 15 minutes
                const now = new Date();
                const timeDiff = mealTime.getTime() - now.getTime();
                
                if (timeDiff > 0 && timeDiff <= 15 * 60 * 1000) {
                  // Create a reminder notification
                  const notification = new Notification({
                    recipient: user._id,
                    type: 'reminder',
                    title: `Time for ${meal.name}!`,
                    message: `It's time for your ${meal.name} according to your ${plan.title} plan.`,
                    link: '/profile',
                    scheduledFor: mealTime
                  });
                  
                  await notification.save();
                }
              }
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error scheduling meal reminders:', error);
  }
};

// Schedule workout reminders for users with workout plans
const scheduleWorkoutReminders = async () => {
  try {
    // Find users with purchased plans that include workout plans
    const users = await User.find({
      'purchasedPlans.plan': { $exists: true },
      'notificationsEnabled': true,
      'notificationPreferences.workoutReminders': true
    }).populate({
      path: 'purchasedPlans.plan',
      match: { $or: [{ type: 'workout' }, { type: 'combined' }] },
      select: 'title workoutPlan'
    });
    
    for (const user of users) {
      // Filter out plans without workout plans
      const activePlans = user.purchasedPlans.filter(
        purchase => purchase.plan && (purchase.plan.type === 'workout' || purchase.plan.type === 'combined')
      );
      
      for (const purchase of activePlans) {
        const plan = purchase.plan;
        
        if (plan.workoutPlan && plan.workoutPlan.days) {
          // Get current day in the plan (cycle through days if needed)
          const daysSincePurchase = Math.floor(
            (new Date() - purchase.purchaseDate) / (1000 * 60 * 60 * 24)
          );
          const currentDayIndex = daysSincePurchase % plan.workoutPlan.days.length;
          const currentDay = plan.workoutPlan.days[currentDayIndex];
          
          if (currentDay) {
            // Assume workout is scheduled for 6 PM if not specified
            const workoutHour = currentDay.scheduledTime ? 
              parseInt(currentDay.scheduledTime.split(':')[0]) : 18;
            const workoutMinute = currentDay.scheduledTime ? 
              parseInt(currentDay.scheduledTime.split(':')[1]) : 0;
            
            // Create a date for today with the workout time
            const workoutTime = new Date();
            workoutTime.setHours(workoutHour, workoutMinute, 0, 0);
            
            // If workout time is in the future and within 30 minutes
            const now = new Date();
            const timeDiff = workoutTime.getTime() - now.getTime();
            
            if (timeDiff > 0 && timeDiff <= 30 * 60 * 1000) {
              // Create a reminder notification
              const notification = new Notification({
                recipient: user._id,
                type: 'reminder',
                title: `Workout Reminder: ${currentDay.name || 'Today\'s Workout'}`,
                message: `Your workout for today in the ${plan.title} plan starts in ${Math.floor(timeDiff / (60 * 1000))} minutes.`,
                link: '/profile',
                scheduledFor: new Date(now.getTime() + 1000) // Schedule for 1 second from now
              });
              
              await notification.save();
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error scheduling workout reminders:', error);
  }
};

// Initialize notification scheduler
const initNotificationScheduler = () => {
  // Check if we're using mock DB
  if (process.env.USE_MOCK_DB === 'true') {
    console.log('Mock database mode: Notification scheduler initialized in mock mode');
    return;
  }
  
  // Process scheduled notifications every minute
  cron.schedule('* * * * *', async () => {
    try {
      await processScheduledNotifications();
    } catch (error) {
      console.error('Error in notification scheduler:', error);
    }
  });
  
  // Schedule meal reminders every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    try {
      await scheduleMealReminders();
    } catch (error) {
      console.error('Error in meal reminder scheduler:', error);
    }
  });
  
  // Schedule workout reminders every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    try {
      await scheduleWorkoutReminders();
    } catch (error) {
      console.error('Error in workout reminder scheduler:', error);
    }
  });
  
  console.log('Notification scheduler initialized');
};

module.exports = {
  initNotificationScheduler,
  sendPushNotification
};
