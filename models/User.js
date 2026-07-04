const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['student', 'faculty', 'admin'], required: true },
  bio: { type: String, default: '' },
  status: {
    type: String,
    enum: ['active', 'inactive', 'top_contributor', 'looking_for_team'],
    default: 'active'
  },
  profile_picture: { type: String, default: '' },
  calendar_sync_status: { type: Boolean, default: false },
  dark_mode_enabled: { type: Boolean, default: false },
  portfolio_link: { type: String, default: '' },

  // NEW
  location: { type: String, default: '' },
  interests: [{ type: String }],

  badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }]
}, { timestamps: true });

// module.exports (avoid OverwriteModelError)
module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
