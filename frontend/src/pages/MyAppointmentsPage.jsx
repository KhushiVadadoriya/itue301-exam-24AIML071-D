import { useEffect, useState } from 'react';
import { appointmentApi } from '../api/client.js';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelingNo, setCancelingNo] = useState('');
  const [error, setError] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    let active = true;
    appointmentApi.listMine(token)
      .then((response) => { if (active) setAppointments(response.data || []); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  async function handleCancel(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment) return;
    setError('');
    setCancelingNo(appointmentNo);
    try {
      const response = await appointmentApi.cancel(appointment._id, token);
      setAppointments((current) => current.map((item) => item._id === appointment._id
        ? { ...item, status: response.data.status }
        : item));
    } catch (requestError) {
      setError(requestError.message || 'Unable to cancel this appointment.');
    } finally {
      setCancelingNo('');
    }
  }

  return (
    <section>
      <h1>My appointments</h1>
      {loading && <p role="status">Loading appointments...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && appointments.length === 0 && <p>No appointments found.</p>}
      {appointments.map((appointment) => (
        <div key={appointment._id}>
          <AppointmentCard
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name || 'Doctor'}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
          {cancelingNo === appointment.appointmentNo && <p role="status">Cancelling...</p>}
        </div>
      ))}
    </section>
  );
}
