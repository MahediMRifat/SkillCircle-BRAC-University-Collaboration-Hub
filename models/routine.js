// models/routine.js
const mongoose = require('mongoose');

const RoutineSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
    // grid[day][time] = 'free' | 'class'
    grid: {
      type: Map,
      of: { type: Map, of: String }, // { sat: { '08:00': 'free', ... }, ... }
      required: true,
      default: {}
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Routine', RoutineSchema);
