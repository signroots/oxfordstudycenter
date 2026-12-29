require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');

async function main() {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000, autoIndex: false });
  const collection = mongoose.connection.db.collection('coursefeeenquiries');
  const indexes = await collection.indexes();
  const duplicates = await collection.aggregate([
    { $group: { _id: { course: '$course', phone: '$phoneNumber' }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $count: 'groups' },
  ]).toArray();
  console.log(JSON.stringify({ indexes: indexes.map(({ name, key, unique }) => ({ name, key, unique })), duplicateGroups: duplicates[0]?.groups ?? 0 }));
  if (process.argv.includes('--create-index')) {
    if (duplicates.length) throw new Error('Existing duplicates must be resolved before creating the index');
    const name = await collection.createIndex({ course: 1, phoneNumber: 1 }, { unique: true });
    console.log(`Unique index available: ${name}`);
  }
}
main().catch(error => { console.error('Database check failed:', error.name); process.exitCode = 1; }).finally(() => mongoose.disconnect());
