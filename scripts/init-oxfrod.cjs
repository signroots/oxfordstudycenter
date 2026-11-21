require('ts-node/register/transpile-only');
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const path = require('node:path');

async function main() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing.');
  mongoose.set('autoCreate', false);
  mongoose.set('autoIndex', false);
  for (const name of ['auth', 'contact', 'courses', 'demo', 'enroll', 'event', 'gallery', 'hero', 'instructor', 'news']) {
    require(path.resolve(__dirname, `../src/modules/${name}/${name === 'courses' ? 'course' : name}.model.ts`));
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'oxfrod', serverSelectionTimeoutMS: 10000 });
    const db = mongoose.connection.db;
    console.log(`Connected to database: ${db.databaseName}`);
    for (const model of Object.values(mongoose.models)) {
      const name = model.collection.collectionName;
      if (!(await db.listCollections({ name }, { nameOnly: true }).hasNext())) {
        await model.createCollection();
      }
      await model.createIndexes();
      console.log(`Ready: ${name}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}
main().catch(error => { console.error('Initialization failed:', error.message); process.exitCode = 1; });
