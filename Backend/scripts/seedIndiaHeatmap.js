import mongoose from 'mongoose';
import dotenv from 'dotenv';
import WasteReport from '../models/WasteReport.js';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clean_city';

// Center coordinates for major Indian cities
const cities = [
  { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  { name: 'Lucknow', lat: 26.8467, lng: 80.9461 },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
  { name: 'Indore', lat: 22.7196, lng: 75.8577 },
  { name: 'Surat', lat: 21.1702, lng: 72.8311 },
  { name: 'Patna', lat: 25.5941, lng: 85.1376 },
  { name: 'Chandigarh', lat: 30.7333, lng: 76.7794 }
];

const wasteTypes = ['plastic', 'organic', 'electronic', 'hazardous', 'construction', 'other'];
const severities = ['low', 'medium', 'high', 'urgent'];

/**
 * Generates a random coordinate within a small offset from a center
 */
const getRandomOffset = () => (Math.random() - 0.5) * 0.15; // Approx 15km variance

async function seedHeatmapData() {
  try {
    console.log('🚀 Starting Nationwide Heatmap Seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('📦 Connected to MongoDB.');

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.error('❌ Error: Admin user not found. Please run primary seed script first.');
      process.exit(1);
    }

    const reportsToCreate = [];
    const reportsPerCity = 8;

    cities.forEach(city => {
      for (let i = 0; i < reportsPerCity; i++) {
        const lat = city.lat + getRandomOffset();
        const lng = city.lng + getRandomOffset();
        
        const wasteType = wasteTypes[Math.floor(Math.random() * wasteTypes.length)];
        const severity = severities[Math.floor(Math.random() * severities.length)];
        
        reportsToCreate.push({
          wasteType,
          description: `Dummy incident reported in ${city.name} - Automated spatial seed.`,
          location: {
            lat,
            lng,
            address: `Area near ${city.name}, India`
          },
          severity,
          wasteImage: 'https://res.cloudinary.com/dummy/image/upload/v1/waste_placeholder.jpg',
          status: 'pending',
          reporter: admin._id,
        });
      }
    });

    console.log(`⌛ Inserting ${reportsToCreate.length} reports across ${cities.length} cities...`);
    await WasteReport.insertMany(reportsToCreate);
    console.log(`✨ Successfully seeded ${reportsToCreate.length} dummy reports for the heatmap!`);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

seedHeatmapData();
