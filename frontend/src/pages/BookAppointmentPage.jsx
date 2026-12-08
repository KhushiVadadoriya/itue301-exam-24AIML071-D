import { useEffect, useState } from 'react';
import { appointmentApi, doctorApi } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(timeSlots[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    let active = true;
    doctorApi.list()
      .then((response) => {
        if (!active) return;
        const items = response.data || [];
        setDoctors(items);
        setDoctorId(items.find((item) => item.isAvailable)?._id || '');
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoadingDoctors(false); });
    return () => { active = false; };
  }, []);

  const doctor = doctors.find((item) => item._id === doctorId);
  const consultationFee = doctor?.consultationFee || 0;
  const payableFee = visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const response = await appointmentApi.create({ doctorId, date, timeSlot, visitType }, token);
      setSuccess(`Appointment ${response.data.appointmentNo} booked successfully.`);
    } catch (requestError) {
      setError(requestError.message || 'Unable to book this appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Book an appointment</h1>
      <form onSubmit={handleSubmit}>
        <label>Doctor{' '}
          <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required disabled={loadingDoctors}>
            <option value="">{loadingDoctors ? 'Loading doctors...' : 'Select a doctor'}</option>
            {doctors.map((item) => <option key={item._id} value={item._id} disabled={!item.isAvailable}>
              {item.name} — ₹{item.consultationFee}{item.isAvailable ? '' : ' (unavailable)'}
            </option>)}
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
        {error && <p role="alert">{error}</p>}
        {success && <p role="status">{success}</p>}
        <button type="submit" disabled={loadingDoctors || submitting || !doctor?.isAvailable}>
          {submitting ? 'Booking...' : 'Book appointment'}
        </button>
      </form>
    </section>
  );
}
