const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmailNotification = async (to, subject, text) => {
    const msg = {
        to,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject,
        text
    };
    await sgMail.send(msg);
    console.log(`📧 Email sent to ${to}`);
};

module.exports = sendEmailNotification;
