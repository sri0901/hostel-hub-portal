import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Apartment as ApartmentIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  PersonOutline as ResidentIcon,
  StorefrontOutlined as StaffIcon,
} from '@mui/icons-material';
import {
  Box,
  TextField,
  Button,
  Typography,
  Link,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import '@/styles/login.css';

type LoginAudience = 'staff' | 'resident';

interface LoginProps {
  audience?: LoginAudience;
}

const Login = ({ audience }: LoginProps) => {
  if (!audience) {
    return <LoginChooser />;
  }

  return <RoleLogin audience={audience} />;
};

const LoginChooser = () => (
  <main className="login-chooser">
    <header className="login-chooser__header">
      <RouterLink className="login-brand" to="/">
        <span className="login-brand__mark"><ApartmentIcon /></span>
        <span>hostel<span>hub</span></span>
      </RouterLink>
      <RouterLink className="login-chooser__home" to="/">Back to home</RouterLink>
    </header>
    <section className="login-chooser__content" aria-labelledby="login-choice-title">
      <p className="login-eyebrow">WELCOME TO HOSTEL HUB</p>
      <h1 id="login-choice-title">Choose your<br /><em>sign-in portal.</em></h1>
      <p className="login-chooser__intro">Select the workspace that matches your account.</p>
      <div className="login-chooser__options">
        <RouterLink className="login-choice login-choice--staff" to="/login/staff">
          <span className="login-choice__icon"><StaffIcon /></span>
          <span className="login-choice__copy"><strong>Hostel staff</strong><small>For administrators and managers</small></span>
          <ArrowForwardIcon className="login-choice__arrow" />
        </RouterLink>
        <RouterLink className="login-choice login-choice--resident" to="/login/resident">
          <span className="login-choice__icon"><ResidentIcon /></span>
          <span className="login-choice__copy"><strong>Residents</strong><small>For people staying at a hostel</small></span>
          <ArrowForwardIcon className="login-choice__arrow" />
        </RouterLink>
      </div>
      <p className="login-chooser__footnote">Your account determines your access. The portal choice does not change your role.</p>
    </section>
  </main>
);

const RoleLogin = ({ audience }: { audience: LoginAudience }) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { setUser, setToken, setIsAuthenticated } = useAuthStore();
  const isResident = audience === 'resident';
  const showMockCredentials = import.meta.env.VITE_USE_MOCK_API === 'true' ||
    (import.meta.env.DEV && !import.meta.env.VITE_API_URL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authService.login(formData);
      const roleMatches = isResident
        ? response.user.role === 'resident'
        : response.user.role === 'admin' || response.user.role === 'manager';

      if (!roleMatches) {
        setError(isResident
          ? 'This account is for hostel staff. Use the staff sign-in portal.'
          : 'This account is for a resident. Use the resident sign-in portal.');
        return;
      }

      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      setToken(response.token);
      setUser(response.user);
      setIsAuthenticated(true);

      enqueueSnackbar('Login successful!', { variant: 'success' });
      navigate('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`role-login role-login--${audience}`}>
      <aside className="role-login__visual">
        <RouterLink className="login-brand login-brand--inverse" to="/">
          <span className="login-brand__mark"><ApartmentIcon /></span>
          <span>hostel<span>hub</span></span>
        </RouterLink>
        <div className="role-login__visual-copy">
          <p>{isResident ? 'YOUR PLACE, MADE SIMPLE' : 'A CLEARER WAY TO HOST'}</p>
          <h1>{isResident ? <>Feel at home.<br /><em>Stay in the know.</em></> : <>Make room for<br /><em>better operations.</em></>}</h1>
          <span>{isResident ? 'Your stay details, all in one place.' : 'The details of hostel life, in one workspace.'}</span>
        </div>
        <span className="role-login__visual-index">HOSTEL HUB <i> / </i> {isResident ? 'RESIDENT' : 'STAFF'}</span>
      </aside>

      <section className="role-login__panel" aria-labelledby="role-login-title">
        <div className="role-login__form-wrap">
          <RouterLink className="role-login__switch" to="/login">
            <ArrowBackIcon /> Choose another portal
          </RouterLink>
          <p className="login-eyebrow">{isResident ? 'RESIDENT PORTAL' : 'HOSTEL STAFF PORTAL'}</p>
          <h2 id="role-login-title">Sign in to<br /><em>{isResident ? 'your stay.' : 'your workspace.'}</em></h2>
          <p className="role-login__intro">Enter the email and password associated with your account.</p>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form className="role-login__form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              required
              disabled={loading}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
              disabled={loading}
            />
            <Button fullWidth variant="contained" size="large" type="submit" disabled={loading}>
              {loading ? <><CircularProgress size={18} sx={{ mr: 1 }} />Signing in</> : <>Sign in <ArrowForwardIcon sx={{ ml: 1, fontSize: 18 }} /></>}
            </Button>
          </form>

          {showMockCredentials && (
            <div className="role-login__demo">
              <strong>Demo account</strong>
              <span>{isResident ? 'resident@hostelhub.local' : 'admin@hostelhub.local'}</span>
              <span>{isResident ? 'Resident123!' : 'Password123!'}</span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

Login.displayName = 'Login';

export default Login;
