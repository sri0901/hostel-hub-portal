import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks';
import { hostelService } from '@/services/hostelService';
import { residentService, ResidentPaymentMethod } from '@/services/residentService';
import { Booking, HostelDocument, Invoice, Payment, Resident, Room, User } from '@/types';
import { useSnackbar } from 'notistack';
import {
  Home as HomeIcon,
  People as PeopleIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  Description as DescriptionIcon,
  TrendingUp as TrendingUpIcon,
  AdminPanelSettings as StaffAccessIcon,
} from '@mui/icons-material';

interface DashboardData {
  rooms: Room[];
  residents: Resident[];
  bookings: Booking[];
  invoices: Invoice[];
  payments: Payment[];
}

const menuItems = [
  { icon: HomeIcon, title: 'Rooms', description: 'Manage room availability and bed assignments', key: 'rooms', color: '#1976d2' },
  { icon: PeopleIcon, title: 'Residents', description: 'Update resident profiles and stay status', key: 'residents', color: '#388e3c' },
  { icon: EventIcon, title: 'Bookings', description: 'Review reservations and check-in dates', key: 'bookings', color: '#7b1fa2' },
  { icon: AttachMoneyIcon, title: 'Billing', description: 'Create invoices and record payments', key: 'billing', color: '#f57c00' },
  { icon: DescriptionIcon, title: 'Documents', description: 'Store and retrieve resident documents', key: 'documents', color: '#c62828' },
  { icon: TrendingUpIcon, title: 'Analytics', description: 'Review occupancy and payment summaries', key: 'analytics', color: '#00695c' },
];

const emptyData: DashboardData = { rooms: [], residents: [], bookings: [], invoices: [], payments: [] };

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (user?.role === 'resident') {
      setLoading(false);
      return () => { active = false; };
    }

    Promise.all([
      hostelService.list<Room>('rooms'),
      hostelService.list<Resident>('residents'),
      hostelService.list<Booking>('bookings'),
      hostelService.list<Invoice>('invoices'),
      hostelService.list<Payment>('payments'),
    ])
      .then(([rooms, residents, bookings, invoices, payments]) => {
        if (active) setData({ rooms, residents, bookings, invoices, payments });
      })
      .catch(() => {
        if (active) setError('Dashboard data is unavailable. Check that the mock API is enabled.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [user?.role]);

  const isResident = user?.role === 'resident';
  const totalCapacity = data.rooms.reduce((total, room) => total + room.capacity, 0);
  const occupiedBeds = data.rooms.reduce((total, room) => total + room.occupancy, 0);
  const outstanding = data.invoices.reduce((total, invoice) => {
    const paid = data.payments
      .filter((payment) => payment.invoiceId === invoice.id && payment.status === 'completed')
      .reduce((sum, payment) => sum + payment.amount, 0);
    return total + Math.max(invoice.amount - paid, 0);
  }, 0);
  const stats = [
    { label: 'Rooms', value: String(data.rooms.length), detail: `${data.rooms.filter((room) => room.status === 'available').length} available` },
    { label: 'Bed occupancy', value: `${occupiedBeds} / ${totalCapacity}`, detail: `${totalCapacity ? Math.round((occupiedBeds / totalCapacity) * 100) : 0}% capacity` },
    { label: 'Active residents', value: String(data.residents.filter((resident) => resident.status === 'active').length), detail: `${data.residents.length} total records` },
    { label: 'Outstanding', value: formatCurrency(outstanding), detail: `${data.invoices.filter((invoice) => invoice.status !== 'paid').length} open invoices` },
  ];

  const notifications = [
    {
      key: 'overdue',
      count: data.invoices.filter((invoice) => invoice.status === 'overdue').length,
      message: 'overdue invoice(s) need follow-up',
      severity: 'error' as const,
    },
    {
      key: 'bookings',
      count: data.bookings.filter((booking) => booking.status === 'pending').length,
      message: 'booking(s) are waiting for confirmation',
      severity: 'warning' as const,
    },
    {
      key: 'checkouts',
      count: data.residents.filter((resident) => resident.status === 'checkout-pending').length,
      message: 'resident checkout(s) need attention',
      severity: 'info' as const,
    },
    {
      key: 'maintenance',
      count: data.rooms.filter((room) => room.status === 'maintenance').length,
      message: 'room(s) are marked for maintenance',
      severity: 'warning' as const,
    },
  ].filter((notice) => notice.count > 0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
            Welcome back, {user?.fullName}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isResident ? 'Your resident workspace' : 'Your hostel operations at a glance'}
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {isResident ? (
          <ResidentWorkspace user={user} />
        ) : (
          <>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h5" fontWeight={700}>Workspace</Typography>
              <Typography variant="caption" color="text.secondary">Sample data for development</Typography>
            </Stack>
            <Grid container spacing={2} sx={{ mb: 5 }}>
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Grid item xs={12} sm={6} md={4} key={item.key}>
                    <Card variant="outlined" sx={{ height: '100%', borderRadius: 1, transition: 'border-color 160ms ease, transform 160ms ease', '&:hover': { borderColor: item.color, transform: 'translateY(-2px)' } }}>
                      <CardActionArea component={RouterLink} to={`/modules/${item.key}`} sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2.5 }}>
                          <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', mb: 2, color: item.color, bgcolor: `${item.color}14`, borderRadius: 1 }}>
                            <Icon />
                          </Box>
                          <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>{item.title}</Typography>
                          <Typography variant="body2" color="text.secondary">{item.description}</Typography>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  </Grid>
                );
              })}
              {user?.role === 'admin' && (
                <Grid item xs={12} sm={6} md={4}>
                  <Card variant="outlined" sx={{ height: '100%', borderRadius: 1, transition: 'border-color 160ms ease, transform 160ms ease', '&:hover': { borderColor: '#37474f', transform: 'translateY(-2px)' } }}>
                    <CardActionArea component={RouterLink} to="/admin/staff" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: 2.5 }}>
                        <Box sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', mb: 2, color: '#37474f', bgcolor: '#37474f14', borderRadius: 1 }}>
                          <StaffAccessIcon />
                        </Box>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Manager access</Typography>
                        <Typography variant="body2" color="text.secondary">Invite and revoke manager accounts</Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              )}
            </Grid>

            <Grid container spacing={3}>
              <Grid item xs={12} md={7}>
                <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>Quick overview</Typography>
                <Grid container spacing={1.5}>
                  {stats.map((stat) => (
                    <Grid item xs={12} sm={6} key={stat.label}>
                      <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                        <Typography variant="h5" fontWeight={700} sx={{ my: 1 }}>{loading ? '—' : stat.value}</Typography>
                        <Typography variant="caption" color="text.secondary">{loading ? 'Loading sample data' : stat.detail}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
              <Grid item xs={12} md={5}>
                <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>Operational notifications</Typography>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 1 }}>
                  {loading ? (
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 1 }}>
                      <CircularProgress size={18} /><Typography variant="body2" color="text.secondary">Checking the workspace...</Typography>
                    </Stack>
                  ) : notifications.length ? (
                    <Stack spacing={1}>
                      {notifications.map((notice) => (
                        <Alert
                          key={notice.key}
                          severity={notice.severity}
                          variant="outlined"
                          action={(
                            <Button
                              component={RouterLink}
                              to={`/modules/${notice.key === 'overdue' ? 'billing' : notice.key === 'bookings' ? 'bookings' : notice.key === 'checkouts' ? 'residents' : 'rooms'}`}
                              color="inherit"
                              size="small"
                            >
                              View
                            </Button>
                          )}
                        >
                          {notice.count} {notice.message}
                        </Alert>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary" sx={{ p: 1 }}>No operational alerts right now.</Typography>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </>
        )}
      </Container>
    </Box>
  );
};

interface ResidentWorkspaceProps {
  user: User | null;
}

interface ResidentWorkspaceData {
  resident: Resident | null;
  room: Room | null;
  bookings: Booking[];
  invoices: Invoice[];
  payments: Payment[];
  documents: HostelDocument[];
}

const ResidentWorkspace = ({ user }: ResidentWorkspaceProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const [data, setData] = useState<ResidentWorkspaceData>({
    resident: null,
    room: null,
    bookings: [],
    invoices: [],
    payments: [],
    documents: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkoutDialogOpen, setCheckoutDialogOpen] = useState(false);
  const [checkoutDate, setCheckoutDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<ResidentPaymentMethod>('upi');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      hostelService.list<Resident>('residents'),
      hostelService.list<Room>('rooms'),
      hostelService.list<Booking>('bookings'),
      hostelService.list<Invoice>('invoices'),
      hostelService.list<Payment>('payments'),
      hostelService.list<HostelDocument>('documents'),
    ])
      .then(([residents, rooms, bookings, invoices, payments, documents]) => {
        if (!active) return;
        const resident = residents.find((record) => record.userId === user?.id) ?? null;
        setData({
          resident,
          room: rooms.find((record) => record.id === resident?.roomId) ?? null,
          bookings,
          invoices,
          payments,
          documents,
        });
      })
      .catch(() => {
        if (active) setError('Your stay details could not be loaded. Please try again later.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [user?.id]);

  const currency = (amount: number) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

  if (loading) {
    return <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}><CircularProgress /></Box>;
  }

  const resident = data.resident;
  const invoiceBalance = (invoice: Invoice) => {
    const paid = data.payments
      .filter((payment) => payment.invoiceId === invoice.id && payment.status === 'completed')
      .reduce((sum, payment) => sum + payment.amount, 0);
    return Math.max(invoice.amount - paid, 0);
  };

  const handleCheckoutRequest = async () => {
    setActionLoading(true);
    try {
      const response = await residentService.requestCheckout(checkoutDate);
      setData((current) => ({
        ...current,
        resident: current.resident ? { ...current.resident, ...response.resident } : null,
      }));
      setCheckoutDialogOpen(false);
      enqueueSnackbar('Checkout request sent to hostel staff.', { variant: 'success' });
    } catch (requestError) {
      enqueueSnackbar(requestError instanceof Error ? requestError.message : 'Could not submit the checkout request.', { variant: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handlePaymentIntent = async () => {
    if (!paymentInvoice) return;
    setActionLoading(true);
    try {
      const response = await residentService.createPaymentIntent(paymentInvoice.id, paymentMethod);
      setData((current) => ({ ...current, payments: [...current.payments, response.payment] }));
      setPaymentInvoice(null);
      enqueueSnackbar('Payment submitted for staff review.', { variant: 'success' });
    } catch (requestError) {
      enqueueSnackbar(requestError instanceof Error ? requestError.message : 'Could not submit the payment.', { variant: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!resident ? (
        <Alert severity="info">Your resident profile is not linked yet. Contact the hostel manager.</Alert>
      ) : (
        <>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>My stay</Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">Resident</Typography>
                <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>{resident.fullName}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{resident.email}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Stay status: {resident.status.replace(/-/g, ' ')}</Typography>
                <Typography variant="body2" color="text.secondary">Check-in: {resident.checkInDate}</Typography>
                {resident.status === 'active' ? (
                  <Button size="small" variant="outlined" sx={{ mt: 2 }} onClick={() => setCheckoutDialogOpen(true)}>
                    Request checkout
                  </Button>
                ) : resident.status === 'checkout-pending' ? (
                  <Typography variant="caption" color="warning.main" sx={{ display: 'block', mt: 2 }}>
                    Checkout request sent for {resident.checkOutDate}.
                  </Typography>
                ) : null}
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">Your room</Typography>
                <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>{data.room ? `Room ${data.room.roomNumber}` : 'Not assigned'}</Typography>
                {data.room && <Typography variant="body2" sx={{ mt: 0.5 }}>{data.room.roomType} · Floor {data.room.floor}</Typography>}
                {data.room && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{currency(data.room.rentAmount)} / month</Typography>}
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">Open balance</Typography>
                <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>
                  {currency(data.invoices.reduce((sum, invoice) => sum + invoiceBalance(invoice), 0))}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{data.invoices.filter((invoice) => invoiceBalance(invoice) > 0).length} invoice(s) to review</Typography>
              </Paper>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>Bookings & invoices</Typography>
                <Stack spacing={1.5}>
                  {data.bookings.map((booking) => (
                    <Box key={booking.id} sx={{ pb: 1.25, borderBottom: '1px solid #e6e8e7' }}>
                      <Typography variant="body2" fontWeight={600}>Booking · {booking.status}</Typography>
                      <Typography variant="caption" color="text.secondary">{booking.checkInDate} to {booking.checkOutDate}</Typography>
                    </Box>
                  ))}
                  {data.invoices.map((invoice) => (
                    <Box key={invoice.id} sx={{ pb: 1.25, borderBottom: '1px solid #e6e8e7' }}>
                      <Stack direction="row" justifyContent="space-between" gap={1}>
                        <Typography variant="body2" fontWeight={600}>{invoice.description}</Typography>
                        <Typography variant="body2">{currency(invoiceBalance(invoice))}</Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">Due {invoice.dueDate} · {invoice.status}</Typography>
                      {invoiceBalance(invoice) > 0 && (
                        data.payments.some((payment) => payment.invoiceId === invoice.id && payment.status === 'pending') ? (
                          <Typography variant="caption" color="warning.main" sx={{ display: 'block', mt: 0.5 }}>
                            Payment intent awaiting staff review.
                          </Typography>
                        ) : (
                          <Button size="small" sx={{ display: 'block', mt: 0.5, px: 0 }} onClick={() => setPaymentInvoice(invoice)}>
                            Submit payment for review
                          </Button>
                        )
                      )}
                    </Box>
                  ))}
                  {!data.bookings.length && !data.invoices.length && <Typography color="text.secondary">No bookings or invoices yet.</Typography>}
                </Stack>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>My documents</Typography>
                <Stack spacing={1.5}>
                  {data.documents.map((document) => (
                    <Stack key={document.id} direction="row" justifyContent="space-between" alignItems="center" gap={2}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{document.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{document.fileName}</Typography>
                      </Box>
                      {document.dataUrl && (
                        <Button component="a" href={document.dataUrl} download={document.fileName} size="small">Download</Button>
                      )}
                    </Stack>
                  ))}
                  {!data.documents.length && <Typography color="text.secondary">No documents have been added.</Typography>}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}

      <Dialog open={checkoutDialogOpen} onClose={() => !actionLoading && setCheckoutDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Request checkout</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This sends your requested date to hostel staff for confirmation.
          </Typography>
          <TextField
            fullWidth
            type="date"
            label="Requested checkout date"
            value={checkoutDate}
            onChange={(event) => setCheckoutDate(event.target.value)}
            inputProps={{ min: new Date().toISOString().slice(0, 10) }}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setCheckoutDialogOpen(false)} disabled={actionLoading}>Cancel</Button>
          <Button onClick={handleCheckoutRequest} variant="contained" disabled={actionLoading || !checkoutDate}>
            {actionLoading ? 'Sending...' : 'Send request'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(paymentInvoice)} onClose={() => !actionLoading && setPaymentInvoice(null)} fullWidth maxWidth="xs">
        <DialogTitle>Submit payment intent</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This records your intended payment method and balance. Hostel staff must verify receipt before the invoice is marked paid.
          </Typography>
          {paymentInvoice && (
            <>
              <Typography variant="body2" sx={{ mb: 2 }}>{paymentInvoice.description}: {currency(invoiceBalance(paymentInvoice))}</Typography>
              <FormControl fullWidth size="small">
                <InputLabel id="resident-payment-method-label">Payment method</InputLabel>
                <Select
                  labelId="resident-payment-method-label"
                  label="Payment method"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value as ResidentPaymentMethod)}
                >
                  <MenuItem value="upi">UPI</MenuItem>
                  <MenuItem value="bank-transfer">Bank transfer</MenuItem>
                  <MenuItem value="card">Card</MenuItem>
                  <MenuItem value="cash">Cash</MenuItem>
                </Select>
              </FormControl>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setPaymentInvoice(null)} disabled={actionLoading}>Cancel</Button>
          <Button onClick={handlePaymentIntent} variant="contained" disabled={actionLoading || !paymentInvoice}>
            {actionLoading ? 'Submitting...' : 'Send for review'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard;
