// controllers/routineController.js
const Routine = require('../models/routine');
const Project = require('../models/project');
const User = require('../models/User');

const DAYS = ['sat','sun','mon','tue','wed','thu']; // Friday auto free
const SLOTS = ['08:00','09:30','11:00','12:30','14:00','15:30'];
const VALID = new Set(['free', 'class']);

function normalizeGrid(raw = {}) {
  // Ensure only allowed days/slots and values
  const out = {};
  for (const d of DAYS) {
    const dayRow = raw?.[d] || {};
    out[d] = {};
    for (const t of SLOTS) {
      const v = (dayRow?.[t] || '').toLowerCase();
      out[d][t] = VALID.has(v) ? v : 'class'; // default class (busy) unless explicitly free
    }
  }
  return out;
}

exports.getMine = async (req, res) => {
  try {
    const doc = await Routine.findOne({ user_id: req.user.userId });
    if (!doc) return res.json({ success: true, routine: null, days: DAYS, slots: SLOTS });
    // convert Map->plain object for client
    const grid = {};
    for (const d of DAYS) {
      grid[d] = {};
      const row = doc.grid.get(d) || new Map();
      for (const t of SLOTS) {
        const val = row.get ? row.get(t) : row[t];
        grid[d][t] = val || 'class';
      }
    }
    return res.json({ success: true, routine: { _id: doc._id, grid }, days: DAYS, slots: SLOTS });
  } catch (e) {
    console.error('getMine routine error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.setMine = async (req, res) => {
  try {
    const incoming = req.body?.grid || {};
    const clean = normalizeGrid(incoming);

    // store as Map<Map<string,string>>
    const gridMap = new Map();
    for (const d of DAYS) {
      const rowMap = new Map();
      for (const t of SLOTS) {
        rowMap.set(t, clean[d][t]);
      }
      gridMap.set(d, rowMap);
    }

    const updated = await Routine.findOneAndUpdate(
      { user_id: req.user.userId },
      { $set: { grid: gridMap } },
      { new: true, upsert: true }
    );

    res.json({ success: true, message: 'Routine saved' });
  } catch (e) {
    console.error('setMine routine error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.projectCommonFree = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId).select('creator_id members');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    const memberIds = [
      String(project.creator_id),
      ...((project.members || []).map(m => String(m)))
    ];

    const routines = await Routine.find({ user_id: { $in: memberIds } });

    // Build a map userId -> grid
    const byUser = new Map();
    for (const r of routines) {
      const g = {};
      for (const d of DAYS) {
        g[d] = {};
        const rDay = r.grid.get(d) || new Map();
        for (const t of SLOTS) {
          const v = rDay.get ? rDay.get(t) : rDay[t];
          g[d][t] = v || 'class';
        }
      }
      byUser.set(String(r.user_id), g);
    }

    // Compute intersection: a slot is free only if ALL members free
    const common = {};
    for (const d of DAYS) {
      common[d] = {};
      for (const t of SLOTS) {
        let allFree = true;
        for (const uid of memberIds) {
          const g = byUser.get(uid);
          // if user has no routine, treat as not free
          if (!g || g[d][t] !== 'free') { allFree = false; break; }
        }
        common[d][t] = allFree ? 'free' : 'class';
      }
    }

    // Friday is full free
    common['fri'] = {};
    for (const t of SLOTS) common['fri'][t] = 'free';

    // Also return which members are missing routine
    const missing = memberIds.filter(id => !byUser.has(id));

    res.json({
      success: true,
      days: [...DAYS, 'fri'],
      slots: SLOTS,
      common,
      missing
    });
  } catch (e) {
    console.error('projectCommonFree error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};
