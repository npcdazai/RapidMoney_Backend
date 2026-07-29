const nodemailer = require('nodemailer');

// Create transporter from SMTP configuration
const createTransporter = () => {
  const port = Number(process.env.MAIL_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD,
    },
  });
};

const sendMail = async ({ to, subject, html }) => {
  try {
    // Validate required environment variables
    if (!process.env.MAIL_USERNAME || !process.env.MAIL_PASSWORD) {
      throw new Error('Email configuration is missing. Please check MAIL_USERNAME and MAIL_PASSWORD in .env file');
    }

    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"${process.env.MAIL_FROM_NAME || 'Rapid Money'}" <${process.env.MAIL_FROM_ADDRESS || process.env.MAIL_USERNAME}>`,
      to,
      subject,
      html,
    };

    console.log('Sending email to:', to);
    console.log('Email subject:', subject);
    console.log('From address:', mailOptions.from);

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    
    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

// Test email configuration
const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('Email configuration is valid');
    return true;
  } catch (error) {
    console.error('Email configuration error:', error);
    return false;
  }
};

module.exports = { sendMail, testEmailConfig }; 
