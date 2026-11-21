const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });

async function main() {
  const dir = path.resolve(__dirname, '../src/backup');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const entry = manifest.collections.find(item => item.name === 'instructors');
  if (manifest.status !== 'complete' || !entry || path.basename(entry.file) !== entry.file) throw new Error('Invalid backup manifest.');
  const documents = mongoose.mongo.BSON.EJSON.parse(fs.readFileSync(path.join(dir, entry.file), 'utf8'));
  if (!Array.isArray(documents) || documents.length !== entry.documents) throw new Error('Backup document count mismatch.');
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing.');
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'oxfrod', serverSelectionTimeoutMS: 10000 });
    const collection = mongoose.connection.db.collection('instructors');
    if (await collection.countDocuments({}) !== 0) throw new Error('The instructors collection is not empty; nothing was imported.');
    if (documents.length) await collection.insertMany(documents);
    const count = await collection.countDocuments({});
    if (count !== documents.length) throw new Error(`Verification failed: expected ${documents.length}, found ${count}.`);
    console.log(`Imported and verified ${count} documents in oxfrod.instructors.`);
  } finally {
    await mongoose.disconnect();
  }
}
main().catch(error => { console.error('Import failed:', error.message); process.exitCode = 1; });
