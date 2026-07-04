// jobs/cron.js
const cron = require('node-cron');
const Task = require('../models/task');
const { sendMail } = require('../services/emailservice'); // 👈 match filename

function startJobs() {
  // hourly reminders for tasks due in next 24 hours
  cron.schedule('0 * * * *', async () => {
    if (!process.env.SMTP_USER) return; // no-op when SMTP not configured
    const now = new Date();
    const soon = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tasks = await Task.find({
      due_date: { $gte: now, $lte: soon },
      status: { $ne: 'done' },
    }).populate('assigned_to', 'name email');

    await Promise.all(
      tasks.map((t) => {
        const to = t.assigned_to?.email;
        if (!to) return null;
        return sendMail({
          to,
          subject: `⏰ Task due soon: ${t.title}`,
          html: `<p>Hi ${t.assigned_to.name || ''},</p>
                 <p>Your task <b>${t.title}</b> is due by ${new Date(t.due_date).toLocaleString()}.</p>`,
        }).catch(() => {});
      })
    );
  });
}

module.exports = { startJobs };
