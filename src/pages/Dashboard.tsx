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
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks';
import { hostelService } from '@/services/hostelService';
import { Booking, Invoice, Payment, Resident, Room } from '@/types';
import {
  Home as HomeIcon,
  People as PeopleIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  Description as DescriptionIcon,
  TrendingUp as TrendingUpIcon,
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
  }, []);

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
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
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
          <Paper variant="outlined" sx={{ p: 4, borderRadius: 1 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>Resident tools are being prepared</Typography>
            <Typography color="text.secondary">Your account is limited to resident access. Self-service stay details will appear here when that workflow is ready.</Typography>
          </Paper>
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

export default Dashboard;
