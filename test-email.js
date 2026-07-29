require('dotenv').config();
const { testEmailConfig, sendMail } = require('./src/utils/email');

const testEmail = async () => {
  console.log('=== Email Configuration Test ===');
  console.log('Environment Variables:');
  console.log('MAIL_HOST:', process.env.MAIL_HOST || 'NOT SET');
  console.log('MAIL_PORT:', process.env.MAIL_PORT || 'NOT SET');
  console.log('MAIL_USERNAME:', process.env.MAIL_USERNAME || 'NOT SET');
  console.log('MAIL_PASSWORD:', process.env.MAIL_PASSWORD ? 'SET (hidden)' : 'NOT SET');
  console.log('MAIL_FROM_ADDRESS:', process.env.MAIL_FROM_ADDRESS || 'NOT SET');
  console.log('MAIL_FROM_NAME:', process.env.MAIL_FROM_NAME || 'NOT SET');
  console.log('FRONTEND_ADMIN_SITE_URL:', process.env.FRONTEND_ADMIN_SITE_URL || 'NOT SET');
  console.log('');

  try {
    // Test 1: Configuration validation
    console.log('1. Testing email configuration...');
    const configValid = await testEmailConfig();
    if (configValid) {
      console.log('✅ Email configuration is valid');
    } else {
      console.log('❌ Email configuration is invalid');
      return;
    }

    // Test 2: Send test email
    console.log('\n2. Testing email sending...');
    const testEmailResult = await sendMail({
      to: process.env.MAIL_USERNAME, // Send to yourself for testing
      subject: 'Test Email - Rapid Money Backend',
      html: `
        <div style="max-width:600px;margin:0 auto;font-family:sans-serif;padding:20px;">
          <h2>Test Email</h2>
          <p>This is a test email to verify the email service is working.</p>
          <p>Time: ${new Date().toLocaleString()}</p>
          <p>If you receive this, the email service is working correctly!</p>
        </div>
      `
    });
    
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', testEmailResult.messageId);
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('Full error:', error);
  }
};

// Run the test
testEmail().then(() => {
  console.log('\n=== Test Complete ===');
  process.exit(0);
}).catch((error) => {
  console.error('Test failed:', error);
  process.exit(1);
}); 