import { useState } from 'react';

const doctors = [
  { id: 'demo-cardiologist', name: 'Dr. Asha Rao (local demo)', fee: 800 },
  { id: 'demo-general-physician', name: 'Dr. Kabir Shah (local demo)', fee: 500 },
];
const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const [doctorId, setDoctorId] = useState(doctors[0].id);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(timeSlots[0]);
  const [visitType, setVisitType] = useState('in-person');
  const doctor = doctors.find((item) => item.id === doctorId);
  const payableFee = visitType === 'video' ? Math.round(doctor.fee * 0.8) : doctor.fee;

  function handleSubmit(event) { event.preventDefault(); }

  return (
    <section>
      <h1>Book an appointment</h1>
      <form onSubmit={handleSubmit}>
        <label>Doctor{' '}
          <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
            {doctors.map((item) => <option key={item.id} value={item.id}>{item.name} — ₹{item.fee}</option>)}
          </select>
        </label>
        <label>Date <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
        <label>Time slot{' '}
          <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
            {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </label>
        <label>Visit type{' '}
          <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
            <option value="in-person">In-person</option><option value="video">Video</option>
          </select>
        </label>
        <p>Payable fee: ₹{payableFee}</p>
        <button type="submit">Continue</button>
      </form>
    </section>
  );
}
