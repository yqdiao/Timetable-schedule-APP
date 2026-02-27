import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../api';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await authAPI.register(email, password);
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestAccess = () => {
    let guestId = localStorage.getItem('guestId');
    if (!guestId) {
      guestId = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('guestId', guestId);
    }
    localStorage.setItem('isGuest', 'true');
    localStorage.removeItem('token');
    navigate('/dashboard');
  };

  return (
    <div style={styles.container} className="cny-pattern">
      <div style={styles.form} className="register-form-box">
        <h1 style={styles.title}>🐴 Timetable App</h1>
        <p style={styles.schoolLine}>The Chinese University of Hong Kong, Shenzhen</p>
        <p style={styles.yearLine}>Year of the Horse</p>
        <h2 style={styles.subtitle}>Register</h2>
        {error && <p style={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div style={styles.inputGroup}>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label>Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              style={styles.input}
            />
          </div>
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Loading...' : 'Register'}
          </button>
        </form>
        <p style={styles.link}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
        <div style={styles.divider}>or</div>
        <button onClick={handleGuestAccess} style={styles.guestButton}>
          Continue as Guest
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(185, 28, 28, 0.12)',
    width: '100%',
    maxWidth: '400px',
    border: '2px solid #fecaca',
    borderTop: '4px solid #d97706',
  },
  title: {
    textAlign: 'center',
    marginBottom: '0.25rem',
    color: '#7f1d1d',
  },
  schoolLine: {
    textAlign: 'center',
    marginBottom: '0.25rem',
    fontSize: '0.8rem',
    color: '#0f766e',
    fontWeight: 600,
  },
  yearLine: {
    textAlign: 'center',
    marginBottom: '0.5rem',
    fontSize: '0.85rem',
    color: '#b45309',
    fontWeight: 600,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    color: '#92400e',
  },
  error: {
    color: '#dc2626',
    marginBottom: '1rem',
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: '1rem',
  },
  input: {
    width: '100%',
  },
  button: {
    width: '100%',
    marginTop: '1rem',
    backgroundColor: '#b91c1c',
  },
  link: {
    textAlign: 'center',
    marginTop: '1rem',
    fontSize: '0.9rem',
  },
  divider: {
    textAlign: 'center',
    margin: '1rem 0',
    color: '#b45309',
    fontSize: '0.9rem',
  },
  guestButton: {
    width: '100%',
    backgroundColor: '#d97706',
    color: 'white',
    border: 'none',
    padding: '0.75rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '500',
  },
};
