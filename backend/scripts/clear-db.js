// scripts/clear-db.js
require('dotenv').config();
const mongoose = require('mongoose');

async function main() {
  const mongoURI = process.env.MONGO_URI || 'mongodb+srv://i222607:1234@cluster0.ys6bqvz.mongodb.net/Info_Project?retryWrites=true&w=majority';
  console.log('Connecting to', mongoURI);
  await mongoose.connect(mongoURI);
  await mongoose.connection.dropDatabase();
  console.log('✅ Database dropped');
  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Error dropping DB:', err);
  process.exit(1);
});