/**
 * Script to generate VAPID keys for Web Push Notifications
 * 
 * Run this script with: node generate-vapid-keys.js
 * 
 * The generated keys should be added to your .env file:
 * VAPID_PUBLIC_KEY=<publicKey>
 * VAPID_PRIVATE_KEY=<privateKey>
 * VAPID_SUBJECT=mailto:your-email@example.com
 */

const webpush = require('web-push');

// Generate VAPID keys
const vapidKeys = webpush.generateVAPIDKeys();

console.log('VAPID Keys Generated:');
console.log('==========================================');
console.log(`VAPID_PUBLIC_KEY=${vapidKeys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${vapidKeys.privateKey}`);
console.log('VAPID_SUBJECT=mailto:your-email@example.com');
console.log('==========================================');
console.log('\nAdd these to your .env file in the server directory.');
console.log('Replace the email address with your actual email.');
