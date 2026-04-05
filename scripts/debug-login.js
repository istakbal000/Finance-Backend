require('dotenv').config();
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function run() {
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/finance_db');
  const user = await User.findOne({ email: 'admin@example.com' }).lean();
  if (!user) {
    console.error('No admin user found');
    process.exit(1);
  }

  console.log('Found user:', { id: user._id, email: user.email, role: user.role, status: user.status });

  try {
    const match = await bcrypt.compare('password', user.password);
    console.log('bcrypt compare result:', match);
  } catch (err) {
    console.error('bcrypt compare error:', err.message);
  }

  try {
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'no-secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    console.log('Token signed successfully (truncated):', token ? token.slice(0, 40) + '...' : token);
  } catch (err) {
    console.error('jwt sign error:', err.message);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error('Script error', err);
  process.exit(1);
});
