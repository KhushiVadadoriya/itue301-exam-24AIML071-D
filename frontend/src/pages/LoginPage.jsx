import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('patient');
  const { login } = useAuth();

  function handleSubmit(event) {
    event.preventDefault();
    login({ email, role });
  }

  return (
    <section>
      <h1>Log in to MediSlot</h1>
      <form onSubmit={handleSubmit}>
        <label>Email <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Demo role{' '}
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="patient">Patient</option><option value="doctor">Doctor</option>
          </select>
        </label>
        <button type="submit">Log in</button>
      </form>
    </section>
  );
}
