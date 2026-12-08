const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

function formatDate(value) {
  if (!value) return '';
  const isoDate = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}`;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article>
      <h3>Appointment {appointmentNo}</h3>
      <dl>
        <dt>Doctor</dt><dd>{doctorName}</dd>
        <dt>Date</dt><dd>{formatDate(date)}</dd>
        <dt>Time slot</dt><dd>{timeSlot}</dd>
        <dt>Visit type</dt><dd>{visitType}</dd>
        <dt>Status</dt><dd><span style={{ color: statusColors[status] || 'grey' }}>{status}</span></dd>
        <dt>Fee</dt><dd>₹{fee}</dd>
      </dl>
      {visitType === 'video' && <strong>VIDEO</strong>}
      {status === 'booked' && <button type="button" onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </article>
  );
}
