require('dotenv').config();
const app = require('./src/app');
const fs = require('fs');
const path = require('path');
const { testEmailConfig } = require('./src/utils/email');

// Create uploads directory with environment-based path
const uploadsDir = process.env.UPLOAD_PATH || path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log(`Created uploads directory: ${uploadsDir}`);
}

const PORT = process.env.PORT || 5000;
// const HOST = "192.168.1.32";

// Test email configuration on startup
const testEmailOnStartup = async () => {
  try {
    console.log('Testing email configuration...');
    console.log('MAIL_HOST:', process.env.MAIL_HOST || 'N/A');
    console.log('MAIL_PORT:', process.env.MAIL_PORT || 'N/A');
    console.log('MAIL_USERNAME:', process.env.MAIL_USERNAME || 'N/A');
    console.log('MAIL_FROM_ADDRESS:', process.env.MAIL_FROM_ADDRESS || 'N/A');
    
    const isValid = await testEmailConfig();
    if (isValid) {
      console.log('✅ Email configuration is valid');
    } else {
      console.log('❌ Email configuration is invalid');
    }
  } catch (error) {
    console.log('❌ Email configuration test failed:', error.message);
  }
};

// app.listen(PORT, HOST, () => {
//   console.log(`Server running on ${HOST}:${PORT}`);
// });
app.listen(PORT, async () => {
  console.log(`Server running on ${PORT}`);
  console.log('DB_HOST:', process.env.DB_HOST || 'N/A');
  
  // Test email configuration after server starts
  await testEmailOnStartup();
});
