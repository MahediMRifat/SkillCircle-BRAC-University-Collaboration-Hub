const Notification = require('../models/notification');

async function notify({ userId, type, meta = {} }) {
  return Notification.create({ user_id: userId, type, is_read: false, meta, created_at: new Date() });
}

module.exports = { notify };
