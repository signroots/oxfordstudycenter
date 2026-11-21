const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ quiet: true });

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!process.env.MONGO_URI || !email || !password || password.length < 12) {
    throw new Error('Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).');
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    const admins = mongoose.connection.db.collection('admins');
    if (await admins.countDocuments({}, { limit: 1 })) throw new Error('An admin already exists; first-admin setup is disabled.');
    const now = new Date();
    await admins.insertOne({ email, password: await bcrypt.hash(password, 12), createdAt: now, updatedAt: now, __v: 0 });
    console.log(`First admin created in database ${mongoose.connection.db.databaseName}.`);
  } finally {
    await mongoose.disconnect();
  }
}
main().catch(error => { console.error('First-admin setup failed:', error.message); process.exitCode = 1; });
