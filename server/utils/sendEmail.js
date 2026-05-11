// utils/sendEmail.js - Email utility (logs to console if no SMTP configured)
const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your@gmail.com') {
      // No email configured - just log
      console.log(`📧 [EMAIL LOG] To: ${to} | Subject: ${subject}`);
      return { success: true, message: 'Email logged (no SMTP configured)' };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: +process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"AAshray" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    return { success: true };
  } catch (error) {
    console.error('Email error:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = sendEmail;
