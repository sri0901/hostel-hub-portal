import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { SnackbarProvider } from 'notistack';
import theme from '@/theme/theme';
import { useAuth } from '@/hooks';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Landing from '@/pages/Landing';
import Management from '@/pages/Management';
import NotFound from '@/pages/NotFound';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Box, CircularProgress } from '@mui/material';
import { useAuthStore } from '@/store/authStore';

function App() {
  const { isAuthenticated } = useAuth();
  const { isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          minHeight="100vh"
        >
          <Box textAlign="center">
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <p>Loading...</p>
          </Box>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <Routes>
            <Route
              path="/login"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />}
            />
            <Route
              path="/login/staff"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login audience="staff" />}
            />
            <Route
              path="/login/resident"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login audience="resident" />}
            />
            <Route
              path="/register"
              element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />}
            />
            <Route path="/" element={<Landing />} />
            <Route
              path="/dashboard"
              element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
            />
            <Route
              path="/modules/:module"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <Management />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
