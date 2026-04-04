import env from 'dotenv';
env.config();
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import userModel from './models/user.js';

async function runTests() {
  console.log("Connecting to Database...");
  await mongoose.connect(process.env.MongoDB);
  
  // 1. Seed Admin User so we can test Authentication
  let admin = await userModel.findOne({ userId: 'adminTest' });
  if (!admin) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    admin = await userModel.create({
      userId: 'adminTest',
      password: hashedPassword,
      role: 'Admin',
      status: 'Active'
    });
    console.log("✅ Admin user seeded.");
  } else {
    console.log("✅ Admin user already exists.");
  }

  // 2. Test Login Route
  console.log("\nTesting POST /auth/login...");
  const loginRes = await fetch('http://127.0.0.1:5000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'adminTest', password: 'password123' })
  });
  const loginData = await loginRes.json();
  if (loginRes.status === 200) {
      console.log("✅ Login Successful. Token received.");
  } else {
      console.error("❌ Login Failed:", loginData);
      process.exit(1);
  }
  const token = loginData.token;

  // 3. Test Create Record Route
  console.log("\nTesting POST /record...");
  const createRes = await fetch('http://127.0.0.1:5000/record', {
      method: 'POST',
      headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({
          amount: 5000,
          amountType: 'income',
          category: 'Freelance',
          date: new Date().toISOString(),
          description: 'Client work'
      })
  });
  if (createRes.status === 200) {
      console.log("✅ Record Created Successfully.");
  } else {
      console.error("❌ Failed to create record:", await createRes.json());
  }

  // 4. Test Dashboard Summary Route
  console.log("\nTesting GET /dashboard/summary...");
  const dashRes = await fetch('http://localhost:5000/dashboard/summary', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
  });
  const dashData = await dashRes.json();
  if (dashRes.status === 200) {
      console.log("✅ Dashboard Summary Fetched:", dashData);
  } else {
      console.error("❌ Failed to fetch dashboard summary:", dashData);
  }

  // 5. Test Category Summary Route
  console.log("\nTesting GET /dashboard/category...");
  const catRes = await fetch('http://localhost:5000/dashboard/category', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
  });
  const catData = await catRes.json();
  if (catRes.status === 200) {
      console.log("✅ Category Summary Fetched:", catData);
  } else {
      console.error("❌ Failed to fetch category summary:", catData);
  }

  // Cleanup
  await mongoose.disconnect();
  console.log("\nDone testing.");
}

runTests();
