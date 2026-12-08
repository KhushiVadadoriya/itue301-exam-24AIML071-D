import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth = isRegistering
        ? await register({ name, email, password, ...(phone ? { phone } : {}) })
        : await login({ email, password });
      navigate(auth.role === 'doctor' ? '/doctor' : '/book');
    } catch (requestError) {
      setError(requestError.message || 'Unable to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h1>{isRegistering ? 'Create a patient account' : 'Log in to MediSlot'}</h1>
      <form onSubmit={handleSubmit}>
        {isRegistering && <>
          <label>Name <input value={name} onChange={(event) => setName(event.target.value)} required /></label>
          <label>Phone (optional) <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
        </>}
        <label>Email <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Password <input type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Please wait...' : isRegistering ? 'Register' : 'Log in'}</button>
      </form>
      <button type="button" onClick={() => { setIsRegistering((current) => !current); setError(''); }}>
        {isRegistering ? 'Use an existing account' : 'Create an account'}
      </button>
    </section>
  );
}
