import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { token, role, logout } = useAuth();
  return (
    <nav aria-label="Main navigation">
      <Link to="/">MediSlot</Link>{' | '}
      {token ? <>
        <Link to="/book">Book appointment</Link>{' | '}
        <Link to="/my-appointments">My appointments</Link>
        {role === 'doctor' && <> | <Link to="/doctor">Doctor panel</Link></>}
        {' | '}<button type="button" onClick={logout}>Log out</button>
      </> : <Link to="/">Log in</Link>}
    </nav>
  );
}
