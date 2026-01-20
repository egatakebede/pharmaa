import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendInviteEmail(email, inviteToken, adminName) {
  const inviteUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/register?token=${inviteToken}`;
  
  const message = `
Hello,

You've been invited by ${adminName} to join the Evangelism App.

Click the link below to create your account:
${inviteUrl}

This invitation expires in 7 days.

Best regards,
Evangelism App Team
  `;

  await transporter.sendMail({
    from: `"Evangelism App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'You\'re invited to join Evangelism App',
    text: message,
  });
}