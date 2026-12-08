import mongoose from 'mongoose';
import { appointmentSlots } from '../models/Appointment.js';

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Valid doctorId is required' });
  }
  const parsedDate = new Date(date);
  if (!date || Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'A valid date is required' });
  }
  const requestedDay = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate());
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (requestedDay < today) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  }
  if (!appointmentSlots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid timeSlot' });
  }
  if (!['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visitType' });
  }
  req.appointmentDate = new Date(Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate()));
  req.visitType = visitType;
  return next();
}
