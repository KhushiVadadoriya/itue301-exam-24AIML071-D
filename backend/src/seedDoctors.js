import 'dotenv/config';
import mongoose from 'mongoose';
import Doctor from './models/Doctor.js';

const doctors = [
  { name: 'Dr. Asha Rao', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Kabir Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Meera Iyer', specialization: 'Dermatology', consultationFee: 650, isAvailable: false },
];

try {
  await mongoose.connect(process.env.MONGO_URI);
  for (const doctor of doctors) {
    await Doctor.updateOne(
      { name: doctor.name },
      { $set: doctor },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }
  console.log('Doctor seed data is ready');
} catch (error) {
  console.error(`Doctor seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
