import AppointmentCard from '../components/AppointmentCard.jsx';

export default function MyAppointmentsPage() {
  return (
    <section>
      <h1>My appointments</h1>
      <AppointmentCard appointmentNo="DEMO-001" doctorName="Dr. Asha Rao (local demo)" date="2026-12-15"
        timeSlot="09:00" visitType="in-person" status="booked" fee={800} onCancel={() => {}} />
    </section>
  );
}
