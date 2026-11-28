import { FormEvent, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ContentCopy as CopyIcon,
  PersonAddAlt1 as InviteIcon,
  Block as RevokeIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import Navbar from '@/components/Navbar';
import { invitationService } from '@/services/invitationService';
import { Invitation } from '@/types';

const invitationState = (invitation: Invitation): { label: string; color: 'success' | 'default' | 'warning' } => {
  if (invitation.usedAt) return { label: 'Accepted', color: 'success' };
  if (invitation.revokedAt) return { label: 'Revoked', color: 'default' };
  if (new Date(invitation.expiresAt).getTime() <= Date.now()) return { label: 'Expired', color: 'warning' };
  return { label: 'Pending', color: 'warning' };
};

const AdminStaff = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [email, setEmail] = useState('');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [invitationUrl, setInvitationUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadInvitations = async () => {
    try {
      const managerInvitations = await invitationService.list();
      setInvitations(managerInvitations.filter((invitation) => invitation.role === 'manager'));
      setError('');
    } catch {
      setError('Could not load manager invitations. Confirm you are signed in as an admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInvitations();
  }, []);

  const handleInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const invitation = await invitationService.create({ email: email.trim(), role: 'manager' });
      setInvitationUrl(`${window.location.origin}/register?invite=${encodeURIComponent(invitation.token)}`);
      setEmail('');
      await loadInvitations();
    } catch (inviteError) {
      setError(inviteError instanceof Error ? inviteError.message : 'Could not create the manager invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (invitation: Invitation) => {
    if (!window.confirm(`Revoke the invitation for ${invitation.email}?`)) return;
    try {
      await invitationService.revoke(invitation.id);
      await loadInvitations();
      enqueueSnackbar('Invitation revoked.', { variant: 'success' });
    } catch {
      enqueueSnackbar('Could not revoke this invitation.', { variant: 'error' });
    }
  };

  const copyInvitation = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      enqueueSnackbar('Invitation link copied.', { variant: 'success' });
    } catch {
      enqueueSnackbar('Could not access the clipboard. Select and copy the link.', { variant: 'warning' });
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Button component={RouterLink} to="/dashboard" startIcon={<BackIcon />} color="inherit" sx={{ mb: 3 }}>
          Dashboard
        </Button>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'end' }} gap={2} sx={{ mb: 3 }}>
          <Box>
            <Typography variant="h4" fontWeight={700}>Manager access</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>Invite staff by email. Each link expires after seven days and can be used once.</Typography>
          </Box>
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Paper component="form" onSubmit={handleInvite} variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'flex-start' }}>
            <TextField
              fullWidth
              type="email"
              label="Manager email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={submitting}
              size="small"
            />
            <Button type="submit" variant="contained" startIcon={<InviteIcon />} disabled={submitting} sx={{ minWidth: 170, minHeight: 40 }}>
              {submitting ? 'Creating...' : 'Invite manager'}
            </Button>
          </Stack>
        </Paper>

        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Email</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Expires</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} align="center" sx={{ py: 5 }}><CircularProgress size={24} /></TableCell></TableRow>
              ) : invitations.length ? invitations.map((invitation) => {
                const state = invitationState(invitation);
                const canRevoke = !invitation.usedAt && !invitation.revokedAt && new Date(invitation.expiresAt).getTime() > Date.now();
                return (
                  <TableRow key={invitation.id} hover>
                    <TableCell>{invitation.email}</TableCell>
                    <TableCell><Chip size="small" label={state.label} color={state.color} /></TableCell>
                    <TableCell>{new Date(invitation.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(invitation.expiresAt).toLocaleDateString()}</TableCell>
                    <TableCell align="right">
                      {canRevoke && (
                        <Tooltip title="Revoke invitation">
                          <IconButton aria-label={`Revoke invitation for ${invitation.email}`} onClick={() => handleRevoke(invitation)} size="small">
                            <RevokeIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow><TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.secondary' }}>No manager invitations yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>

      <Dialog open={Boolean(invitationUrl)} onClose={() => setInvitationUrl('')} fullWidth maxWidth="sm">
        <DialogTitle>Manager invitation created</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Share this one-time link with the manager. The role is assigned as manager and cannot be changed during registration.
          </Typography>
          <TextField fullWidth size="small" value={invitationUrl} InputProps={{ readOnly: true }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setInvitationUrl('')}>Close</Button>
          <Button variant="contained" startIcon={<CopyIcon />} onClick={copyInvitation}>Copy invitation link</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminStaff;
