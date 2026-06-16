import mongoose from 'mongoose';
import dotenv from 'dotenv';
import WasteReport from '../models/WasteReport.js';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clean_city';

const chandigarhPoints = [
  {
    wasteType: 'plastic',
    description: 'Heavy plastic littering near Sector 17 Plaza',
    location: { lat: 30.7398, lng: 76.7827, address: 'Sector 17 Market, Chandigarh' },
    severity: 'high'
  },
  {
    wasteType: 'organic',
    description: 'Food waste accumulation near Rock Garden entrance',
    location: { lat: 30.7525, lng: 76.8101, address: 'Rock Garden, Sector 1, Chandigarh' },
    severity: 'medium'
  },
  {
    wasteType: 'other',
    description: 'Abandoned waste bags near Sukhna Lake viewpoint',
    location: { lat: 30.7421, lng: 76.8188, address: 'Sukhna Lake, Sector 6, Chandigarh' },
    severity: 'low'
  },
  {
    wasteType: 'electronic',
    description: 'E-waste dumped near Panjab University south gate',
    location: { lat: 30.7601, lng: 76.7681, address: 'Sector 14, Chandigarh' },
    severity: 'urgent'
  },
  {
    wasteType: 'construction',
    description: 'Construction debris blocking pavement in Sector 35',
    location: { lat: 30.7235, lng: 76.7684, address: 'Sector 35 Market, Chandigarh' },
    severity: 'high'
  },
  {
    wasteType: 'plastic',
    description: 'Plastic bottles overflowing from bins at Elante area',
    location: { lat: 30.7062, lng: 76.8013, address: 'Industrial Area Phase I, Chandigarh' },
    severity: 'medium'
  },
  {
    wasteType: 'organic',
    description: 'Green waste pile near Rose Garden parking',
    location: { lat: 30.7466, lng: 76.7831, address: 'Jan Marg, Sector 16, Chandigarh' },
    severity: 'low'
  }
];

async function seedData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected successfully.');

    // Find Admin User to serve as reporter
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.error('Error: Admin user not found. Please run seed script first.');
      process.exit(1);
    }

    console.log(`Using Admin (${admin.email}) as reporter.`);

    // Create Reports
    const reportsToCreate = chandigarhPoints.map(point => ({
      ...point,
      reporter: admin._id,
      wasteImage: 'https://res.cloudinary.com/dummy/image/upload/v1/waste_placeholder.jpg',
      status: 'pending'
    }));

    await WasteReport.insertMany(reportsToCreate);
    console.log(`✅ Successfully seeded ${reportsToCreate.length} dummy reports for Chandigarh!`);

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

seedData();
