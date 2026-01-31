/**
 * Seed script: Create an admin user (run once)
 * Usage: node scripts/seed-admin.js
 * Set ADMIN_EMAIL and ADMIN_PASSWORD in .env or pass as env vars.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@dishdash.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dishdash');
  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    console.log('Admin user already exists:', ADMIN_EMAIL);
    process.exit(0);
  }
  await User.create({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  });
  console.log('Admin user created:', ADMIN_EMAIL);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
