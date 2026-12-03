import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, setSession, clearSession, setIsLoading } = useAuthStore();

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const storedToken = localStorage.getItem('authToken');

      if (storedToken) {
        try {
          const currentUser = await authService.getCurrentUser();
          if (!active) return;
          setSession(currentUser, storedToken);
          localStorage.setItem('user', JSON.stringify(currentUser));
        } catch (error) {
          if (!active) return;
          console.error('Failed to restore auth:', error);
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          clearSession();
        }
      } else {
        clearSession();
      }

      if (active) setIsLoading(false);
    };

    void initAuth();
    return () => { active = false; };
  }, [setSession, clearSession, setIsLoading]);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      clearSession();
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
