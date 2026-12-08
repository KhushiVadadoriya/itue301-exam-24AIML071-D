import { eventEmitter } from './MediSlotEventEmitter.js';

export const APPOINTMENT_BOOKED = 'appointment-booked';

let registered = false;

export function registerAppointmentReminder() {
  if (registered) return;
  registered = true;

  eventEmitter.on(APPOINTMENT_BOOKED, (appointment) => {
    setTimeout(() => {
      try {
        console.log(`[Reminder] Appointment ${appointment.appointmentNo} booked for ${appointment.date.toISOString()}`);
      } catch (error) {
        eventEmitter.emit('error', error, APPOINTMENT_BOOKED);
      }
    }, 2000);
  });
}
