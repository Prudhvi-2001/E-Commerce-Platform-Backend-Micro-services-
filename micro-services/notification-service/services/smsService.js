const twilio = require('twilio');
require("dotenv").config();

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

console.log('TWILIO_ACCOUNT_SID:', process.env.TWILIO_ACCOUNT_SID);
console.log('TWILIO_AUTH_TOKEN:', process.env.TWILIO_AUTH_TOKEN ? 'Exists' : 'Missing');
console.log('TWILIO_PHONE_NUMBER:', process.env.TWILIO_PHONE_NUMBER);

const sendSMSNotification = async (to, message) => {
    console.log(`📱 Sending SMS to ${to}: ${message}`);
    try {
        await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to,
        });
        console.log(`✅ SMS sent to ${to}`);
    } catch (err) {
        console.error(`❌ Error sending SMS to ${to}:`, err);
    }
};

module.exports = sendSMSNotification;
