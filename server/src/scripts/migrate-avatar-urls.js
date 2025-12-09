const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const User = require('../models/User');

async function run() {
  const MONGO = process.env.MONGO_URI || process.env.DATABASE_URL || 'mongodb://localhost:27017/personal-management';
  const SERVER_ORIGIN = process.env.SERVER_ORIGIN || `http://localhost:${process.env.PORT || 4000}`;

  console.log('Connecting to DB', MONGO);
  await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });

  try {
    const users = await User.find({ avatarUrl: { $exists: true, $ne: null } });
    console.log('Users with avatarUrl:', users.length);

    let updated = 0;
    for (const u of users) {
      const av = u.avatarUrl;
      if (!av) continue;
      // If already absolute (http) skip
      if (/^https?:\/\//i.test(av)) continue;
      // Normalize: ensure starts with '/uploads'
      let relative = av;
      if (!relative.startsWith('/')) relative = '/' + relative;
      if (relative.startsWith('/uploads')) {
        const abs = SERVER_ORIGIN.replace(/\/\/$/, '') + relative;
        u.avatarUrl = abs;
        await u.save();
        updated++;
        console.log(`Updated user ${u._id} -> ${abs}`);
      }
    }

    console.log(`Done. Updated ${updated} users.`);
  } catch (err) {
    console.error('Migration error', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();
