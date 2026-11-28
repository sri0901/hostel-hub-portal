import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, setUser, setToken, setIsAuthenticated, setIsLoading, logout } = useAuthStore();

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const storedToken = localStorage.getItem('authToken');

      if (storedToken) {
        try {
          const currentUser = await authService.getCurrentUser();
          if (!active) return;
          setToken(storedToken);
          setUser(currentUser);
          localStorage.setItem('user', JSON.stringify(currentUser));
          setIsAuthenticated(true);
        } catch (error) {
          if (!active) return;
          console.error('Failed to restore auth:', error);
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          logout();
        }
      } else {
        logout();
      }

      if (active) setIsLoading(false);
    };

    void initAuth();
    return () => { active = false; };
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      logout();
      navigate('/login');
    }
  };

  return {
    user,
    token,
    isAuthenticated,
    logout: handleLogout,
  };
};
