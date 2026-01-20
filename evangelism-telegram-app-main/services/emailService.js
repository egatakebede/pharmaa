import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendLoginNotification(email, ipAddress, time) {
  const message = `
Hello 👋,

A new login was detected on your account:

📅 Time: ${time}
🌍 IP: ${ipAddress || 'Unknown'}

If this was you, no action is needed.
If not, please reset your password immediately.
  `;

  await transporter.sendMail({
    from: `"Evangelism App Security" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'New Login Detected',
    text: message,
  });
}

export async function sendEmail(to, subject, text) {
  await transporter.sendMail({
    from: `"Evangelism App" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });
}