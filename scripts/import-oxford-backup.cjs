const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });

async function main() {
  const backupDir = path.resolve(__dirname, '../src/backup');
  const manifest = JSON.parse(fs.readFileSync(path.join(backupDir, 'manifest.json'), 'utf8'));
  if (manifest.status !== 'complete') throw new Error('The backup is not marked complete.');
  const records = [{ kind: 'manifest', manifest }];
  for (const item of manifest.collections) {
    if (path.basename(item.file) !== item.file) throw new Error('Invalid backup filename.');
    const documents = mongoose.mongo.BSON.EJSON.parse(fs.readFileSync(path.join(backupDir, item.file), 'utf8'));
    if (!Array.isArray(documents) || documents.length !== item.documents) {
      throw new Error(`Document count mismatch for ${item.name}.`);
    }
    records.push(...documents.map(document => ({ kind: 'document', sourceCollection: item.name, document })));
  }
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing.');
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    const db = mongoose.connection.db;
    console.log(`Connected to database: ${db.databaseName}`);
    if (await db.listCollections({ name: 'oxford' }, { nameOnly: true }).hasNext()) {
      throw new Error('The oxford collection already exists; no data was imported.');
    }
    await db.collection('oxford').insertMany(records);
    const count = await db.collection('oxford').countDocuments();
    if (count !== records.length) throw new Error(`Verification failed: expected ${records.length}, found ${count}.`);
    console.log(`Imported and verified ${count - 1} documents and one manifest in oxford.`);
  } finally {
    await mongoose.disconnect();
  }
}
main().catch(error => { console.error('Import failed:', error.message); process.exitCode = 1; });
