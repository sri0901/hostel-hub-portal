import { useAuth } from '@/hooks';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Avatar,
  Menu,
  MenuItem,
} from '@mui/material';
import { Logout as LogoutIcon } from '@mui/icons-material';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

interface NavbarProps {
  showBrand?: boolean;
  pageLabel?: string;
}

const Navbar = ({ showBrand = true, pageLabel }: NavbarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate('/login');
  };

  return (
    <AppBar position="static" color="inherit" sx={{ backgroundColor: 'background.paper', color: 'text.primary' }}>
      <Toolbar>
        <Box display="flex" alignItems="center" gap={2} flex={1}>
          {showBrand ? <BrandLogo /> : (
            <Typography variant="caption" color="text.secondary">{pageLabel}</Typography>
          )}
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <Typography variant="body2">
            Welcome, <strong>{user?.fullName}</strong>
          </Typography>
          <Avatar
            onClick={handleMenuOpen}
            sx={{ cursor: 'pointer', bgcolor: 'primary.main' }}
          >
            {user?.fullName?.charAt(0).toUpperCase()}
          </Avatar>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem disabled>
            <Typography variant="body2">{user?.email}</Typography>
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <LogoutIcon sx={{ mr: 1 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
