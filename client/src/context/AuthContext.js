import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        setLoading(true);
        // In a real app, this would check the token in localStorage and validate with the server
        const token = localStorage.getItem('token');
        
        if (token) {
          // For demo purposes, we'll simulate a successful auth check
          // In a real app, you would make an API call to validate the token
          if (process.env.USE_MOCK_DB === 'true') {
            // Mock user for demo
            setUser({
              id: '1',
              email: 'user@example.com',
              firstName: 'Demo',
              lastName: 'User',
              role: 'client',
              profilePicture: null,
            });
          } else {
            // In a real app, this would be an API call to validate the token
            const response = await api.get('/auth/me');
            setUser(response.data.user);
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        localStorage.removeItem('token');
        setUser(null);
        setError('Authentication failed. Please log in again.');
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would be an API call to authenticate
      if (process.env.USE_MOCK_DB === 'true') {
        // Mock login for demo
        // In a real app, this would be replaced with an actual API call
        if (email === 'user@example.com' && password === 'password') {
          const mockUser = {
            id: '1',
            email: 'user@example.com',
            firstName: 'Demo',
            lastName: 'User',
            role: 'client',
            profilePicture: null,
          };
          
          const mockToken = 'mock-jwt-token';
          localStorage.setItem('token', mockToken);
          setUser(mockUser);
          return mockUser;
        } else if (email === 'coach@example.com' && password === 'password') {
          const mockCoach = {
            id: '2',
            email: 'coach@example.com',
            firstName: 'Coach',
            lastName: 'Demo',
            role: 'coach',
            profilePicture: null,
          };
          
          const mockToken = 'mock-jwt-token-coach';
          localStorage.setItem('token', mockToken);
          setUser(mockCoach);
          return mockCoach;
        } else if (email === 'admin@example.com' && password === 'password') {
          const mockAdmin = {
            id: '3',
            email: 'admin@example.com',
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
            profilePicture: null,
          };
          
          const mockToken = 'mock-jwt-token-admin';
          localStorage.setItem('token', mockToken);
          setUser(mockAdmin);
          return mockAdmin;
        } else {
          throw new Error('Invalid email or password');
        }
      } else {
        // In a real app, this would be an API call to authenticate
        const response = await api.post('/auth/login', { email, password });
        const { user, token } = response.data;
        
        localStorage.setItem('token', token);
        setUser(user);
        return user;
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would be an API call to register
      if (process.env.USE_MOCK_DB === 'true') {
        // Mock registration for demo
        const mockUser = {
          id: '1',
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: userData.role || 'client',
          profilePicture: null,
        };
        
        const mockToken = 'mock-jwt-token';
        localStorage.setItem('token', mockToken);
        setUser(mockUser);
        return mockUser;
      } else {
        // In a real app, this would be an API call to register
        const response = await api.post('/auth/register', userData);
        const { user, token } = response.data;
        
        localStorage.setItem('token', token);
        setUser(user);
        return user;
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      
      // In a real app, you might want to invalidate the token on the server
      // await api.post('/auth/logout');
      
      localStorage.removeItem('token');
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would be an API call to update the profile
      if (process.env.USE_MOCK_DB === 'true') {
        // Mock profile update for demo
        setUser((prevUser) => ({
          ...prevUser,
          ...profileData,
        }));
        return user;
      } else {
        // In a real app, this would be an API call to update the profile
        const response = await api.put('/users/profile', profileData);
        setUser(response.data.user);
        return response.data.user;
      }
    } catch (err) {
      setError(err.message || 'Profile update failed. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
