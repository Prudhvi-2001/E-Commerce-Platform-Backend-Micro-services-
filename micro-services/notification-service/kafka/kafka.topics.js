const paymentHandler = require('./handlers/payment.handler');
const { passwordHandler, successPasswordReset } = require('./handlers/password.handler');
require("dotenv").config();

module.exports = [
    { topic: process.env.KAFKA_PAYMENT_TOPIC, handler: paymentHandler, groupId: 'notification-payment-group' },
    { topic: 'password-reset', handler: passwordHandler, groupId: 'notification-password-group' },
    { topic: 'password-reset-success', handler: successPasswordReset, groupId: 'notification-password-success-group' },
];

