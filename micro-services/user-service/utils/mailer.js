const { Resend } = require('resend');

const resend = new Resend('re_HwYZYsVz_FM6piDrQL29osPuFhmusrhcW');

async function sendOTPEmail(to, otp) {
  try {
    const response = await resend.emails.send({
      from: 'MyApp <onboarding@resend.dev>',
      to,
      subject: 'Your OTP Code',
      html: `<p>Your OTP is <strong>${otp}</strong>. It will expire in 5 minutes.</p>`,
    });

    console.log('Email sent:', response);
  } catch (error) {
    console.error('❌ Failed to send email:', error);
  }
}

module.exports = { sendOTPEmail };