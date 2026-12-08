require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

// Seeds initial hubs and a default agent account
const seedData = async () => {
  try {
    await connectDB();

    // Clear existing hubs and recreate the 3 initial hubs
    await Hub.deleteMany({});
    const hubs = await Hub.insertMany([
      {
        name: 'Vadodara Central Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true,
      },
      {
        name: 'Ahmedabad West Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Surat South Hub',
        city: 'Surat',
        pincode: '395001',
        isOperational: false, // Marked non-operational for testing
      },
    ]);
    console.log(`Seeded ${hubs.length} hubs.`);

    // Remove existing agent with the same email to keep seeding idempotent
    await Customer.deleteOne({ email: 'agent@swift.com' });

    // Hash the agent password with bcrypt before saving
    const hashedPassword = await bcrypt.hash('agent123', 10);
    const agent = await Customer.create({
      name: 'Swift Agent',
      email: 'agent@swift.com',
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log(`Seeded agent user: ${agent.email}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(`Seeding failed: ${err.message}`);
    process.exit(1);
  }
};

seedData();
