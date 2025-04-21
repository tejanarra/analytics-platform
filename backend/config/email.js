const nodemailer = require('nodemailer');

// Create transporter for sending emails
const createTransporter = () => {
  // For production
  if (process.env.NODE_ENV === 'production') {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }
  
  // For development - use ethereal.email (fake SMTP service)
  return new Promise((resolve, reject) => {
    nodemailer.createTestAccount((err, account) => {
      if (err) {
        console.error('Failed to create test email account:', err);
        reject(err);
        return;
      }
      
      const transporter = nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: {
          user: account.user,
          pass: account.pass
        }
      });
      
      console.log('Test email account created:', account.user);
      resolve(transporter);
    });
  });
};

// Send welcome email when user registers
const sendWelcomeEmail = async (user) => {
  try {
    const transporter = await createTransporter();
    
    const message = {
      from: `Analytics Platform <${process.env.EMAIL_FROM || 'noreply@analytics-platform.com'}>`,
      to: user.email,
      subject: 'Welcome to Analytics Platform',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Analytics Platform!</h2>
          <p>Hi ${user.name},</p>
          <p>Thank you for joining our analytics platform. We're excited to help you understand your website traffic better.</p>
          <p>To get started, log in and add your first website:</p>
          <p>
            <a href="${process.env.FRONTEND_URL}/login" 
               style="display: inline-block; background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
              Log In Now
            </a>
          </p>
          <p>If you have any questions, please don't hesitate to contact our support team.</p>
          <p>Best regards,<br>The Analytics Platform Team</p>
        </div>
      `
    };
    
    const info = await transporter.sendMail(message);
    console.log('Welcome email sent:', info.messageId);
    
    // If using test account, log the URL where the message can be viewed
    if (process.env.NODE_ENV !== 'production') {
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // Don't throw error to prevent registration process from failing
    // if email sending fails
  }
};

// Send password reset email
const sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const transporter = await createTransporter();
    
    const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    
    const message = {
      from: `Analytics Platform <${process.env.EMAIL_FROM || 'noreply@analytics-platform.com'}>`,
      to: user.email,
      subject: 'Your Password Reset Token (Valid for 10 minutes)',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Reset Your Password</h2>
          <p>Hi ${user.name},</p>
          <p>Forgot your password? Click the button below to reset it:</p>
          <p>
            <a href="${resetURL}" 
               style="display: inline-block; background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">
              Reset Password
            </a>
          </p>
          <p>This password reset link will expire in 10 minutes.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
          <p>Best regards,<br>The Analytics Platform Team</p>
        </div>
      `
    };
    
    const info = await transporter.sendMail(message);
    console.log('Password reset email sent:', info.messageId);
    
    // If using test account, log the URL where the message can be viewed
    if (process.env.NODE_ENV !== 'production') {
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error; // This one we do throw as it's critical for password reset flow
  }
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail
};