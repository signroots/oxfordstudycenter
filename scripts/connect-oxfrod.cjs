const fs = require('node:fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

async function main() {
  const envPath = '.env';
  const original = fs.readFileSync(envPath, 'utf8');
  const uri = dotenv.parse(original).MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is missing.');
  const parts = uri.match(/^(mongodb(?:\+srv)?:\/\/[^/?]+)(?:\/[^?]*)?(\?.*)?$/i);
  if (!parts) throw new Error('Unsupported MongoDB connection string.');
  const updatedUri = `${parts[1]}/oxfrod${parts[2] || ''}`;
  try {
    await mongoose.connect(updatedUri, { serverSelectionTimeoutMS: 10000 });
    if (mongoose.connection.db.databaseName !== 'oxfrod') throw new Error('Unexpected database.');
    const count = await mongoose.connection.db.collection('courses').countDocuments();
    const matches = original.match(/^\s*MONGO_URI\s*=.*$/gm) || [];
    if (matches.length !== 1) throw new Error('Expected exactly one active MONGO_URI setting.');
    const updated = original.replace(/^([ \t]*MONGO_URI\s*=).*$/m, (_, prefix) => `${prefix}${updatedUri}`);
    fs.writeFileSync(envPath, updated, 'utf8');
    console.log(`Connected to oxfrod and updated .env. Courses: ${count}.`);
  } finally {
    await mongoose.disconnect();
  }
}
main().catch(error => { console.error('Connection update failed:', error.message); process.exitCode = 1; });
