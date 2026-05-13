import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

const AuthContext = createContext();

// Helper: Decode JWT to check expiry without verification
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
};

// Helper: Check if JWT is expired
const isTokenExpired = (token) => {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 < Date.now();
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('vana_user');

        // If no stored token, just finish loading
        if (!storedToken || !storedUser) {
          setIsLoading(false);
          return;
        }

        // Check if token is expired locally first
        if (isTokenExpired(storedToken)) {
          console.log('[AUTH] Token expired locally, clearing storage');
          localStorage.removeItem('token');
          localStorage.removeItem('vana_user');
          setIsLoading(false);
          return;
        }

        // Verify token with server
        try {
          // Temporarily set token for the verification call
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          
          const response = await apiClient.get('/api/auth/verify');
          
          if (response.data.success && response.data.data.user) {
            setToken(storedToken);
            setUser(response.data.data.user);
            console.log('[AUTH] Token verified successfully');
          } else {
            throw new Error('Token verification failed');
          }
        } catch (verifyError) {
          console.log('[AUTH] Token verification failed, clearing storage:', verifyError.message);
          localStorage.removeItem('token');
          localStorage.removeItem('vana_user');
          delete apiClient.defaults.headers.common['Authorization'];
        }
      } catch (error) {
        console.error('[AUTH] Initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiClient.post('/api/auth/login', { email, password });
      if (response.data.success) {
        const { token: newToken, user: newUser } = response.data.data;
        setUser(newUser);
        setToken(newToken);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        localStorage.setItem('token', newToken);
        localStorage.setItem('vana_user', JSON.stringify(newUser));
        return newUser;
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || 'Đăng nhập thất bại');
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    delete apiClient.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
    localStorage.removeItem('vana_user');
  };

  const register = async (fullname, email, password) => {
    try {
      const response = await apiClient.post('/api/auth/register', { name: fullname, email, password });
      if (response.data.success) {
        const { token: newToken, user: newUser } = response.data.data;
        setUser(newUser);
        setToken(newToken);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        localStorage.setItem('token', newToken);
        localStorage.setItem('vana_user', JSON.stringify(newUser));
        return newUser;
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || 'Đăng ký thất bại');
    }
  };

  const fetchUserProfile = async () => {
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) return;

      apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      const response = await apiClient.get('/api/auth/verify');
      
      if (response.data.success && response.data.data.user) {
        setToken(storedToken);
        setUser(response.data.data.user);
        localStorage.setItem('vana_user', JSON.stringify(response.data.data.user));
        return response.data.data.user;
      } else {
        throw new Error('Token verification failed');
      }
    } catch (error) {
      console.error('[AUTH] fetchUserProfile error:', error);
      // Optional: logout if token is invalid, but might cause loops if called on every mount. 
      // Handled primarily by initializeAuth.
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, token, isLoading, login, logout, register, fetchUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
