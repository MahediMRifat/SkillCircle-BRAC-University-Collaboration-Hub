const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
});

async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_USER) return; // no-op if SMTP not configured
  return transporter.sendMail({
    from: `"SkillCircle" <${process.env.SMTP_USER}>`,
    to, subject, html
  });
}

module.exports = { sendMail };
