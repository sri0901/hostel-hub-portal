import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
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
import DashboardMetricCard from '@/components/dashboard/DashboardMetricCard';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import MonthlyCollectionProgress from '@/components/dashboard/MonthlyCollectionProgress';
import RoomOccupancyCard from '@/components/dashboard/RoomOccupancyCard';
import { useAuth } from '@/hooks';
import { hostelService } from '@/services/hostelService';
import { residentService, ResidentPaymentMethod } from '@/services/residentService';
import { Booking, HostelDocument, Invoice, Payment, Resident, Room, User } from '@/types';
import { useSnackbar } from 'notistack';

interface DashboardData {
  rooms: Room[];
  residents: Resident[];
  bookings: Booking[];
  invoices: Invoice[];
  payments: Payment[];
}

const emptyData: DashboardData = { rooms: [], residents: [], bookings: [], invoices: [], payments: [] };

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [floorFilter, setFloorFilter] = useState('all');
  const [roomStatusFilter, setRoomStatusFilter] = useState('all');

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
  const invoiceBalance = (invoice: Invoice) => {
    const paid = data.payments
      .filter((payment) => payment.invoiceId === invoice.id && payment.status === 'completed')
      .reduce((sum, payment) => sum + payment.amount, 0);
    return Math.max(invoice.amount - paid, 0);
  };
  const currentDate = new Date();
  const currentMonthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthLabel = currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const monthlyInvoices = data.invoices.filter((invoice) => invoice.dueDate.startsWith(currentMonthKey));
  const expectedCollection = monthlyInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const collectedThisMonth = data.payments
    .filter((payment) => payment.status === 'completed' && payment.paidDate.startsWith(currentMonthKey))
    .reduce((total, payment) => total + payment.amount, 0);
  const pendingDues = data.invoices.reduce((total, invoice) => total + invoiceBalance(invoice), 0);
  const pendingInvoiceCount = data.invoices.filter((invoice) => invoiceBalance(invoice) > 0).length;
  const presentResidents = data.residents.filter((resident) =>
    resident.status === 'active' || resident.status === 'checkout-pending'
  );
  const occupancyPercent = totalCapacity ? Math.round((occupiedBeds / totalCapacity) * 100) : 0;
  const collectionPercent = expectedCollection
    ? Math.min(Math.round((collectedThisMonth / expectedCollection) * 100), 100)
    : 0;
  const floorOptions = [...new Set(data.rooms.map((room) => room.floor))].sort((a, b) => a - b);
  const filteredRooms = data.rooms.filter((room) =>
    (floorFilter === 'all' || String(room.floor) === floorFilter) &&
    (roomStatusFilter === 'all' || room.status === roomStatusFilter)
  );
  const metrics = [
    {
      label: 'Total occupancy',
      value: `${occupancyPercent}%`,
      detail: `${occupiedBeds} occupied / ${totalCapacity} beds`,
    },
    {
      label: 'Rent collected',
      value: formatCurrency(collectedThisMonth),
      detail: currentMonthLabel,
    },
    {
      label: 'Pending dues',
      value: formatCurrency(pendingDues),
      detail: `${pendingInvoiceCount} invoices need follow-up`,
      tone: pendingDues > 0 ? 'alert' as const : 'default' as const,
    },
    {
      label: 'Residents present',
      value: String(presentResidents.length),
      detail: `${Math.max(totalCapacity - occupiedBeds, 0)} beds available`,
    },
  ];

  if (isResident) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <ResidentWorkspace user={user} />
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '100vh', bgcolor: '#f4f6f5' }}>
      <DashboardSidebar roomCount={data.rooms.length} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Navbar showBrand={false} pageLabel="Workspace / Executive overview" />
        <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 3.5 }, px: { xs: 2, md: 3.5 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={1.5}
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography variant="h5" fontWeight={700}>Executive overview</Typography>
              <Typography variant="body2" color="text.secondary">
                {currentMonthLabel} · Financial and occupancy summary
              </Typography>
            </Box>
            <Button component={RouterLink} to="/modules/billing" variant="contained" size="small">
              Open payment ledger
            </Button>
          </Stack>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            {metrics.map((metric) => (
              <Grid item xs={12} sm={6} xl={3} key={metric.label}>
                <DashboardMetricCard
                  label={metric.label}
                  value={loading ? '—' : metric.value}
                  detail={loading ? 'Loading property data' : metric.detail}
                  tone={metric.tone}
                />
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mb: 3 }}>
            <MonthlyCollectionProgress
              collectedLabel={loading ? '—' : formatCurrency(collectedThisMonth)}
              expectedLabel={loading ? '—' : formatCurrency(expectedCollection)}
              percentage={loading ? 0 : collectionPercent}
            />
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={1.5}
            sx={{ mb: 1.5 }}
          >
            <Box>
              <Typography variant="h6" fontWeight={700}>Rooms & beds</Typography>
              <Typography variant="caption" color="text.secondary">
                {data.rooms.length} rooms · {Math.max(totalCapacity - occupiedBeds, 0)} available beds · {data.rooms.filter((room) => room.status === 'maintenance').length} under maintenance
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <FormControl size="small" sx={{ minWidth: 120, bgcolor: '#fff' }}>
                <InputLabel id="dashboard-floor-filter-label">Floor</InputLabel>
                <Select
                  labelId="dashboard-floor-filter-label"
                  label="Floor"
                  value={floorFilter}
                  onChange={(event) => setFloorFilter(event.target.value)}
                >
                  <MenuItem value="all">All floors</MenuItem>
                  {floorOptions.map((floor) => <MenuItem key={floor} value={String(floor)}>Floor {floor}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 145, bgcolor: '#fff' }}>
                <InputLabel id="dashboard-room-status-label">Room status</InputLabel>
                <Select
                  labelId="dashboard-room-status-label"
                  label="Room status"
                  value={roomStatusFilter}
                  onChange={(event) => setRoomStatusFilter(event.target.value)}
                >
                  <MenuItem value="all">All statuses</MenuItem>
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="occupied">Occupied</MenuItem>
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Stack>

          {loading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 180 }}><CircularProgress size={28} /></Box>
          ) : filteredRooms.length ? (
            <Grid container spacing={1.5}>
              {filteredRooms.map((room) => {
                const roomResidents = presentResidents.filter((resident) => resident.roomId === room.id);
                const roomResidentIds = new Set(roomResidents.map((resident) => resident.id));
                const roomDues = data.invoices
                  .filter((invoice) => roomResidentIds.has(invoice.residentId))
                  .reduce((total, invoice) => total + invoiceBalance(invoice), 0);

                return (
                  <Grid item xs={12} sm={6} xl={4} key={room.id}>
                    <RoomOccupancyCard
                      room={room}
                      residents={roomResidents}
                      outstandingLabel={roomDues > 0 ? `${formatCurrency(roomDues)} due` : 'All rent paid'}
                    />
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            <Paper variant="outlined" sx={{ p: 4, borderRadius: 1, textAlign: 'center' }}>
              <Typography color="text.secondary" sx={{ mb: 1.5 }}>No rooms match these filters.</Typography>
              <Button component={RouterLink} to="/modules/rooms" size="small">Manage rooms</Button>
            </Paper>
          )}
        </Container>
      </Box>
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
