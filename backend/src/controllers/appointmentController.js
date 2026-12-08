import { randomUUID } from 'node:crypto';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import { APPOINTMENT_BOOKED } from '../events/appointmentReminder.js';
import { eventEmitter } from '../events/MediSlotEventEmitter.js';

export async function createAppointment(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available' });
    const fee = req.visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointment = await Appointment.create({
      appointmentNo: `MS-${randomUUID()}`,
      patientId: req.user.id,
      doctorId: doctor.id,
      date: req.appointmentDate,
      timeSlot: req.body.timeSlot,
      visitType: req.visitType,
      fee,
    });
    eventEmitter.emit(APPOINTMENT_BOOKED, appointment);
    return res.status(201).json({ success: true, data: appointment });
  } catch (error) { return next(error); }
}

export async function myAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id }).populate('doctorId').sort({ date: 1 });
    return res.status(200).json({ success: true, data: appointments });
  } catch (error) { return next(error); }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot cancel another patient’s appointment' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    return res.status(200).json({ success: true, data: appointment });
  } catch (error) { return next(error); }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const transitions = {
      booked: 'checked-in',
      'checked-in': 'in-consultation',
      'in-consultation': 'completed',
      completed: null,
      cancelled: null,
    };
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (transitions[appointment.status] !== req.body.status) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status transition' });
    }
    appointment.status = req.body.status;
    await appointment.save();
    return res.status(200).json({ success: true, data: appointment });
  } catch (error) { return next(error); }
}
