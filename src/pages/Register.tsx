import { FormEvent, useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Card,
  Container,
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
import { invitationService } from '@/services/invitationService';
import { Invitation } from '@/types';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();
  const { setUser, setToken, setIsAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [checkingInvite, setCheckingInvite] = useState(false);
  const [error, setError] = useState('');
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [invitationToken, setInvitationToken] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  useEffect(() => {
    const token = searchParams.get('invite');
    if (!token) return;
    setInvitationToken(token);
    setCheckingInvite(true);
    invitationService.get(token)
      .then((result) => {
        setInvitation(result);
        setFormData((current) => ({
          ...current,
          email: result.email,
          fullName: result.fullName ?? '',
          phone: result.phone ?? '',
        }));
      })
      .catch(() => setError('This invitation is invalid or expired. Ask the manager for a new link.'))
      .finally(() => setCheckingInvite(false));
  }, [searchParams]);

  const verifyInvitation = async () => {
    if (!invitationToken.trim()) {
      setError('Enter the invitation code from your link.');
      return;
    }
    setCheckingInvite(true);
    setError('');
    try {
      const result = await invitationService.get(invitationToken.trim());
      setInvitation(result);
      setFormData((current) => ({
        ...current,
        email: result.email,
        fullName: result.fullName ?? '',
        phone: result.phone ?? '',
      }));
    } catch {
      setInvitation(null);
      setError('This invitation is invalid or expired. Ask the manager for a new link.');
    } finally {
      setCheckingInvite(false);
    }
  };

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
    if (!invitation) {
      setError('A valid invitation is required to create an account.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    if (formData.password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setLoading(true);

    try {
      const response = await authService.register({
        invitationToken: invitation.token,
        email: invitation.email,
        password: formData.password,
        fullName: formData.fullName,
        phone: formData.phone,
      });

      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      setToken(response.token);
      setUser(response.user);
      setIsAuthenticated(true);

      enqueueSnackbar('Registration successful!', { variant: 'success' });
      navigate('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setError(message);
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Card
          sx={{
            p: 4,
            borderRadius: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 4,
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                bgcolor: 'primary.main',
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '1.5rem',
                }}
              >
                HH
              </Typography>
            </Box>
          </Box>

          <Typography variant="h5" sx={{ textAlign: 'center', mb: 1, fontWeight: 'bold' }}>
            Hostel Hub Portal
          </Typography>
          <Typography variant="body2" sx={{ textAlign: 'center', mb: 4, color: 'text.secondary' }}>
            Accounts are created with a staff invitation
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {!invitation && (
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}>
              <TextField
                fullWidth
                label="Invitation code"
                value={invitationToken}
                onChange={(event) => setInvitationToken(event.target.value)}
                disabled={checkingInvite}
              />
              <Button variant="outlined" onClick={verifyInvitation} disabled={checkingInvite} sx={{ minHeight: 56 }}>
                {checkingInvite ? <CircularProgress size={18} /> : 'Verify'}
              </Button>
            </Box>
          )}

          {invitation && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Invitation verified for {invitation.role}. Your access is assigned by the invitation.
            </Alert>
          )}

          {invitation && <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              margin="normal"
              placeholder="John Doe"
              required
              disabled={loading || invitation.role === 'resident'}
            />

            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              margin="normal"
              placeholder="you@example.com"
              required
              disabled
            />

            <TextField
              fullWidth
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              margin="normal"
              placeholder="+91 98765 43210"
              required
              disabled={loading || invitation.role === 'resident'}
            />

            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              margin="normal"
              placeholder="••••••••"
              inputProps={{ minLength: 8 }}
              required
              disabled={loading}
            />

            <TextField
              fullWidth
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              margin="normal"
              autoComplete="new-password"
              inputProps={{ minLength: 8 }}
              required
              disabled={loading}
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              type="submit"
              disabled={loading}
              sx={{ mt: 3, py: 1.5 }}
            >
              {loading ? (
                <>
                  <CircularProgress size={20} sx={{ mr: 1 }} />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>}

          <Typography variant="body2" sx={{ textAlign: 'center', mt: 4 }}>
            Already have an account?{' '}
            <Link
              component={RouterLink}
              to="/login"
              sx={{ cursor: 'pointer', fontWeight: 'bold' }}
            >
              Sign in
            </Link>
          </Typography>
        </Card>
      </Container>
    </Box>
  );
};

export default Register;
