import { FormEvent, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Apartment as ApartmentIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import {
  Alert,
  Button,
  CircularProgress,
  TextField,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import '@/styles/login.css';

const Login = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { setUser, setToken, setIsAuthenticated } = useAuthStore();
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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authService.login(formData);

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
    <main className="role-login role-login--staff">
      <aside className="role-login__visual">
        <RouterLink className="login-brand login-brand--inverse" to="/">
          <span className="login-brand__mark"><ApartmentIcon /></span>
          <span>hostel<span>hub</span></span>
        </RouterLink>
        <div className="role-login__visual-copy">
          <p>HOSTEL OPERATIONS, MADE CLEARER</p>
          <h1>One place.<br /><em>Access that fits.</em></h1>
          <span>Rooms, residents and the details behind a well-run stay.</span>
        </div>
        <span className="role-login__visual-index">HOSTEL HUB <i> / </i> SIGN IN</span>
      </aside>

      <section className="role-login__panel" aria-labelledby="login-title">
        <div className="role-login__form-wrap">
          <RouterLink className="role-login__switch" to="/">Back to home</RouterLink>
          <p className="login-eyebrow">WELCOME BACK</p>
          <h2 id="login-title">Sign in to<br /><em>your workspace.</em></h2>
          <p className="role-login__intro">Use the email and password associated with your account. Your account role determines what you can access.</p>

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
              <strong>Development demo accounts</strong>
              <span>Admin: admin@hostelhub.com / Admin123!</span>
              <span>Manager: manager@hostelhub.com / Manager123!</span>
              <span>Resident: resident@hostelhub.com / Resident123!</span>
            </div>
          )}
          <p className="role-login__register">
            Have an invitation? <RouterLink to="/register">Create your account</RouterLink>
          </p>
        </div>
      </section>
    </main>
  );
};

Login.displayName = 'Login';

export default Login;
