import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Appointment from './models/Appointment.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import requestLogger from './middleware/requestLogger.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import { registerAppointmentReminder } from './events/appointmentReminder.js';

const app = express();
const port = process.env.PORT || 5000;

registerAppointmentReminder();

app.use(requestLogger);
app.use(express.json());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected successfully');
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  app.listen(port, () => console.log(`MediSlot backend listening on port ${port}`));
}

startServer().catch((error) => {
  console.error(`MediSlot backend startup failed: ${error.message}`);
  process.exitCode = 1;
});

export default app;
