const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });

async function main() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  if (db.databaseName !== 'oxfrod') throw new Error(`Unexpected database: ${db.databaseName}`);
  const collection = db.collection('courses');
  const id = new mongoose.Types.ObjectId();
  const marker = `course-edit-test-${id}`;
  let inserted = false;
  try {
    await collection.insertOne({ _id: id, courseName: marker, category: marker, description: marker, duration: '1 day', mode: ['online'], amount: 1, image: 'https://example.com/test.png', createdAt: new Date(), updatedAt: new Date() });
    inserted = true;
    const response = await fetch(`http://127.0.0.1:${process.env.PORT || 5000}/api/courses/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ courseName: `${marker}-updated`, amount: 42 }),
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.json();
    const saved = await collection.findOne({ _id: id });
    if (!response.ok || !body.success || body.data?.courseName !== `${marker}-updated` || body.data?.amount !== 42 || saved?.courseName !== `${marker}-updated` || saved?.amount !== 42 || saved?.image !== 'https://example.com/test.png') {
      throw new Error(`Edit verification failed (HTTP ${response.status})`);
    }
    console.log(`PASS: PUT /api/courses/:id returned HTTP ${response.status}; updated fields were saved and the existing image was retained.`);
  } finally {
    if (inserted) {
      const result = await collection.deleteOne({ _id: id, category: marker });
      if (result.deletedCount !== 1) throw new Error(`Cleanup failed for test course ${id}`);
      console.log('Temporary test course removed.');
    }
    await mongoose.disconnect();
  }
}
main().catch(async error => { console.error('Course edit test failed:', error.message); await mongoose.disconnect(); process.exitCode = 1; });
