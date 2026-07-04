// scripts/migratePublishProjects.js
require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('../models/project');

(async () => {
  try {
    // 1) Connect
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is missing. Put it in your .env file.');
    }
    await mongoose.connect(uri);

    // 2) Update all draft → public
    const res = await Project.updateMany(
      { visibility: 'draft' },
      { $set: { visibility: 'public' } }
    );

    console.log(`✅ Updated ${res.modifiedCount} projects to visibility=public`);

    // 3) Close
    await mongoose.disconnect();
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e);
    process.exit(1);
  }
})();
