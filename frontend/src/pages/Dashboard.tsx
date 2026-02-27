import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api';
import Calendar from '../components/Calendar';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [isGuest, setIsGuest] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const guestMode = localStorage.getItem('isGuest') === 'true';
      if (guestMode) {
        setIsGuest(true);
        setUser({ email: 'Guest User' });
        return;
      }

      try {
        const { data } = await authAPI.getMe();
        setUser(data);
      } catch (err) {
        navigate('/login');
      }
    };
    checkAuth();
  }, [navigate]);

  const handleLogout = () => {
    if (isGuest) {
      localStorage.removeItem('isGuest');
      localStorage.removeItem('guestId');
      localStorage.removeItem('guestEvents');
    } else {
      localStorage.removeItem('token');
    }
    navigate('/login');
  };

  if (!user) {
    return (
      <div style={styles.loadingWrap}>
        <div style={styles.loadingSpinner} />
        <p style={styles.loadingText}>Loading…</p>
      </div>
    );
  }

  return (
    <div style={styles.container} className="cny-pattern">
      <header style={styles.header} className="dashboard-header">
        <div style={styles.headerStrip} />
        <div style={styles.headerContent} className="dashboard-header-content">
          <div style={styles.logoRow} className="dashboard-logo-row">
            <div>
              <h1 style={styles.logo} className="dashboard-logo">
                <span style={styles.logoIcon}>🐴</span>
                Timetable
              </h1>
              <p style={styles.schoolLine} className="dashboard-school">The Chinese University of Hong Kong, Shenzhen</p>
            </div>
            <div style={styles.badges} className="dashboard-badges">
              <span style={styles.yearBadge} className="dashboard-year-badge">Year of the Horse</span>
              <a
                href="https://registry.cuhk.edu.cn/page/277"
                target="_blank"
                rel="noopener noreferrer"
                style={styles.registryLink}
                className="registry-link"
              >
                Academic Calendar
              </a>
            </div>
          </div>
          <div style={styles.userInfo} className="dashboard-user-info">
            <span style={styles.welcome} className="dashboard-welcome">{(isGuest ? 'Guest' : user.email)}</span>
            <button onClick={handleLogout} style={styles.logoutButton}>
              {isGuest ? 'Exit Guest' : 'Logout'}
            </button>
          </div>
        </div>
      </header>
      <main style={styles.main} className="dashboard-main">
        <Calendar />
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
  },
  loadingWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    gap: '12px',
  },
  loadingSpinner: {
    width: 32,
    height: 32,
    border: '3px solid #fef3c7',
    borderTopColor: '#b91c1c',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  loadingText: {
    color: '#92400e',
    fontSize: '0.95rem',
  },
  header: {
    background: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 40%, #c2410c 70%, #d97706 100%)',
    boxShadow: '0 4px 20px rgba(185, 28, 28, 0.25)',
    padding: '0 24px',
    position: 'relative',
  },
  headerStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    background: 'linear-gradient(90deg, transparent, #fbbf24, #fef3c7, #fbbf24, transparent)',
    opacity: 0.9,
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '1rem 0',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    flexWrap: 'wrap',
  },
  logo: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#fff',
    letterSpacing: '-0.02em',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
  },
  logoIcon: {
    fontSize: '1.6rem',
  },
  schoolLine: {
    margin: '2px 0 0 0',
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: '0.02em',
  },
  badges: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  yearBadge: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#fef3c7',
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: '4px 10px',
    borderRadius: 20,
    letterSpacing: '0.02em',
  },
  registryLink: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#fef3c7',
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: '4px 10px',
    borderRadius: 20,
    letterSpacing: '0.02em',
    textDecoration: 'none',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  welcome: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: '0.9rem',
  },
  logoutButton: {
    backgroundColor: 'rgba(254, 243, 199, 0.25)',
    color: '#fff',
    border: '1px solid rgba(251, 191, 36, 0.5)',
  },
  main: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '24px',
  },
};
