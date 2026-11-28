import { useNavigate } from 'react-router-dom';
import { Box, Button, Typography, Container } from '@mui/material';
import { Error as ErrorIcon } from '@mui/icons-material';
import BrandLogo from '@/components/BrandLogo';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: 'background.default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ display: 'grid', justifyItems: 'center', color: 'text.primary' }}>
          <BrandLogo />
          <ErrorIcon color="secondary" sx={{ fontSize: 72, mt: 5, mb: 2 }} />
          <Typography variant="h1" sx={{ mb: 2, fontWeight: 'bold' }}>
            404
          </Typography>
          <Typography variant="h5" sx={{ mb: 4 }}>
            Page not found
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/')}>
            Go Home
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default NotFound;
