import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  CardActionArea,
  Paper,
  Stack,
  Chip,
} from '@mui/material';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks';
import {
  Home as HomeIcon,
  People as PeopleIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  Description as DescriptionIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';

const Dashboard = () => {
  const { user } = useAuth();

  const menuItems = [
    {
      icon: HomeIcon,
      title: 'Rooms',
      description: 'Manage rooms and beds',
      color: '#1976d2',
    },
    {
      icon: PeopleIcon,
      title: 'Residents',
      description: 'Manage resident profiles',
      color: '#388e3c',
    },
    {
      icon: EventIcon,
      title: 'Bookings',
      description: 'Manage reservations',
      color: '#7b1fa2',
    },
    {
      icon: AttachMoneyIcon,
      title: 'Billing',
      description: 'Manage invoices and payments',
      color: '#f57c00',
    },
    {
      icon: DescriptionIcon,
      title: 'Documents',
      description: 'Manage documents',
      color: '#c62828',
    },
    {
      icon: TrendingUpIcon,
      title: 'Analytics',
      description: 'View statistics',
      color: '#6a1b9a',
    },
  ];

  const stats = [
    { label: 'Total Rooms', value: '24', change: '+2.5%', trend: 'up' },
    { label: 'Occupied', value: '18', change: '+5.2%', trend: 'up' },
    { label: 'Revenue (Month)', value: '₹2.4L', change: '+12.3%', trend: 'up' },
    { label: 'Active Residents', value: '18', change: '+3.1%', trend: 'up' },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
            Welcome back, {user?.fullName}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your hostel efficiently with Hostel Hub Portal
          </Typography>
        </Box>

        {/* Menu Cards */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Grid item xs={12} sm={6} md={4} key={item.title}>
                <Card
                  sx={{
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: 6,
                      transform: 'translateY(-4px)',
                    },
                  }}
                >
                  <CardActionArea>
                    <CardContent>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          mb: 2,
                        }}
                      >
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            bgcolor: item.color,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                          }}
                        >
                          <Icon sx={{ fontSize: 28 }} />
                        </Box>
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.description}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* Statistics Section */}
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>
          Quick Statistics
        </Typography>
        <Grid container spacing={3}>
          {stats.map((stat) => (
            <Grid item xs={12} sm={6} md={3} key={stat.label}>
              <Paper
                elevation={1}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                }}
              >
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {stat.label}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
                  {stat.value}
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: stat.trend === 'up' ? '#4caf50' : '#f44336',
                    }}
                  >
                    {stat.trend === 'up' ? (
                      <TrendingUpIcon sx={{ fontSize: 18 }} />
                    ) : (
                      <TrendingDownIcon sx={{ fontSize: 18 }} />
                    )}
                  </Box>
                  <Chip
                    label={stat.change + ' from last month'}
                    size="small"
                    color={stat.trend === 'up' ? 'success' : 'error'}
                    variant="outlined"
                  />
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default Dashboard;
