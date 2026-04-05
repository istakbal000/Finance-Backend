require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Record = require('../src/models/Record');

async function seed() {
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/finance_db');
  await User.deleteMany({});
  await Record.deleteMany({});

  const admin = new User({ name: 'Admin User', email: 'admin@example.com', password: 'password', role: 'admin' });
  const analyst = new User({ name: 'Analyst User', email: 'analyst@example.com', password: 'password', role: 'analyst' });
  const viewer = new User({ name: 'Viewer User', email: 'viewer@example.com', password: 'password', role: 'viewer' });

  await admin.save();
  await analyst.save();
  await viewer.save();

  const records = [
    { amount: 5000, type: 'income', category: 'Salary', date: new Date(), note: 'Monthly salary', createdBy: admin._id },
    { amount: 200, type: 'expense', category: 'Groceries', date: new Date(), note: 'Weekly groceries', createdBy: analyst._id },
    { amount: 150, type: 'expense', category: 'Transport', date: new Date(), note: 'Taxi', createdBy: viewer._id }
  ];

  await Record.insertMany(records);
  console.log('Seed complete');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
