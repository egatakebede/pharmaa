import { sendOTPTelegram } from './telegramService.js';
import { sendEmail } from './emailService.js';

const otpStore = new Map();

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendOTP(email, otp) {
  otpStore.set(email, { otp, expires: Date.now() + 5 * 60 * 1000 });

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`\n🔐 DEV MODE - OTP for ${email}: ${otp}`);
    console.log('⚠️  EMAIL NOT CONFIGURED - Add EMAIL_USER and EMAIL_PASS to .env file\n');
    return;
  }

  console.log('Attempting to send email with config:', {
    user: process.env.EMAIL_USER,
    hasPassword: !!process.env.EMAIL_PASS
  });

  try {
    const info = await transporter.sendMail({
      from: `"Evangelism Training Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your Login Verification Code',
      text: `Your verification code is: ${otp}. This code expires in 5 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #1a3d2e;">Evangelism Training Platform</h1>
          <h2>Your Login Verification Code</h2>
          <div style="background: #f0f0f0; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${otp}
          </div>
          <p>This code expires in 5 minutes.</p>
          <p style="color: #666; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
        </div>
      `,
    });
    
    console.log('Email sent successfully:', info.messageId);
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
}

export async function sendOTPSMS(phone, otp) {
  console.log(`SMS OTP to ${phone}: ${otp}`);
}

export async function sendMultiChannelOTP(user, otp) {
  const results = [];
  
  // Email is primary delivery method
  if (user.email) {
    try {
      await sendOTP(user.email, otp);
      results.push('email');
    } catch (error) {
      console.error('Email OTP failed:', error.message);
    }
  }
  
  // SMS as backup (if configured)
  if (user.phone) {
    try {
      await sendOTPSMS(user.phone, otp);
      results.push('SMS');
    } catch (error) {
      console.error('SMS OTP failed:', error.message);
    }
  }
  
  // Telegram as additional channel (if configured)
  if (user.telegram_username) {
    try {
      await sendOTPTelegram(user.telegram_username, otp);
      results.push('Telegram');
    } catch (error) {
      console.error('Telegram OTP failed:', error.message);
    }
  }
  
  if (results.length === 0) {
    throw new Error('No delivery channels available');
  }
  
  console.log(`OTP delivered via: ${results.join(', ')}`);
}

export function verifyOTP(email, otp) {
  const stored = otpStore.get(email);
  if (!stored || stored.expires < Date.now()) {
    otpStore.delete(email);
    return false;
  }
  
  if (stored.otp === otp) {
    otpStore.delete(email);
    return true;
  }
  
  return false;
}