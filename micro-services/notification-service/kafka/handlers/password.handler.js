
const  sendSMSNotification  = require('../../services/smsService')
async function passwordHandler(payload) {
    const { email, mobile, link } = payload;
    console.log(`📧 Password reset email sent to ${mobile}`);
    await sendSMSNotification(mobile, `🔐 Password Reset Link: ${link}`);
}
async function successPasswordReset(payload) {
    const {name, msg, mobile} = payload;
    console.log(payload, "from the successs");
    const successMsg = `Hi ${name}, ${msg}`
    await sendSMSNotification(mobile, successMsg);
} 
module.exports = { passwordHandler, successPasswordReset };