import {
  DashboardOutlined as DashboardIcon,
  MeetingRoomOutlined as RoomsIcon,
  PeopleAltOutlined as ResidentsIcon,
  PaymentsOutlined as PaymentsIcon,
} from '@mui/icons-material';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import BrandLogo from '@/components/BrandLogo';

const navigationItems = [
  { label: 'Overview', path: '/dashboard', icon: DashboardIcon },
  { label: 'Rooms & beds', path: '/modules/rooms', icon: RoomsIcon },
  { label: 'Residents', path: '/modules/residents', icon: ResidentsIcon },
  { label: 'Payments', path: '/modules/billing', icon: PaymentsIcon },
];

interface DashboardSidebarProps {
  roomCount: number;
}

const DashboardSidebar = ({ roomCount }: DashboardSidebarProps) => {
  const { pathname } = useLocation();

  return (
    <Box
      component="aside"
      sx={{
        width: { xs: '100%', md: 252 },
        minHeight: { md: '100vh' },
        flexShrink: 0,
        display: 'flex',
        flexDirection: { xs: 'row', md: 'column' },
        alignItems: { xs: 'center', md: 'stretch' },
        gap: { xs: 2, md: 3.5 },
        overflowX: { xs: 'auto', md: 'visible' },
        px: { xs: 1.5, md: 2.5 },
        py: { xs: 1.5, md: 2.5 },
        color: '#f5f8f6',
        bgcolor: '#103b38',
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <BrandLogo tone="light" />
        <Typography sx={{ mt: 0.5, fontSize: 9, letterSpacing: 1.1, color: '#a8beb7' }}>
          PG MANAGEMENT
        </Typography>
      </Box>

      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <Typography sx={{ mb: 0.75, fontSize: 9, letterSpacing: 1, color: '#a8beb7' }}>
          YOUR PROPERTY
        </Typography>
        <Box sx={{ p: 1.5, bgcolor: 'rgba(255,255,255,0.08)', borderRadius: 1 }}>
          <Typography variant="body2" fontWeight={700}>Hostel Hub PG</Typography>
          <Typography sx={{ mt: 0.25, fontSize: 11, color: '#c4d2cd' }}>
            Bengaluru · {roomCount} rooms
          </Typography>
        </Box>
      </Box>

      <Stack
        component="nav"
        aria-label="PG workspace"
        direction={{ xs: 'row', md: 'column' }}
        spacing={0.75}
        sx={{ flex: { xs: 1, md: 'initial' }, minWidth: 0 }}
      >
        {navigationItems.map(({ label, path, icon: Icon }) => {
          const active = pathname === path || pathname.startsWith(`${path}/`);

          return (
            <ButtonBase
              key={path}
              component={RouterLink}
              to={path}
              sx={{
                minHeight: 42,
                justifyContent: 'flex-start',
                gap: 1.25,
                px: 1.25,
                borderRadius: 1,
                whiteSpace: 'nowrap',
                color: active ? '#103b38' : '#e1e9e5',
                bgcolor: active ? '#bdebd7' : 'transparent',
                '&:hover': { bgcolor: active ? '#bdebd7' : 'rgba(255,255,255,0.1)' },
              }}
            >
              <Icon sx={{ fontSize: 19 }} />
              <Typography variant="body2" fontWeight={active ? 700 : 500}>{label}</Typography>
            </ButtonBase>
          );
        })}
      </Stack>

      <Typography
        sx={{ display: { xs: 'none', md: 'block' }, mt: 'auto', fontSize: 11, color: '#a8beb7' }}
      >
        Owner workspace
      </Typography>
    </Box>
  );
};

export default DashboardSidebar;