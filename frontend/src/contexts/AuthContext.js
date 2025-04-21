import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create auth context
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Configure axios with authentication
  const setupAxiosInterceptors = (token) => {
    axios.defaults.headers.common['Authorization'] = token ? `Bearer ${token}` : '';
  };

  // Load user on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          setLoading(false);
          return;
        }
        
        setupAxiosInterceptors(token);
        
        const response = await axios.get(`${API_URL}/users/me`);
        
        if (response.data.status === 'success') {
          setCurrentUser(response.data.data.user);
        }
      } catch (err) {
        console.error('Error loading user:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Register user
  const register = async (name, email, password, passwordConfirm) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/signup`, {
        name,
        email,
        password,
        passwordConfirm
      });

      if (response.data.status === 'success') {
        const { token, data } = response.data;
        
        localStorage.setItem('token', token);
        setupAxiosInterceptors(token);
        setCurrentUser(data.user);
        
        return data.user;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during registration');
      throw err;
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });

      if (response.data.status === 'success') {
        const { token, data } = response.data;
        
        localStorage.setItem('token', token);
        setupAxiosInterceptors(token);
        setCurrentUser(data.user);
        
        return data.user;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
      throw err;
    }
  };

  // Logout user
  const logout = async () => {
    try {
      await axios.get(`${API_URL}/auth/logout`);
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      localStorage.removeItem('token');
      setupAxiosInterceptors(null);
      setCurrentUser(null);
    }
  };

  // Request password reset
  const forgotPassword = async (email) => {
    try {
      setError(null);
      const response = await axios.post(`${API_URL}/auth/forgot-password`, { email });
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
      throw err;
    }
  };

  // Reset password with token
  const resetPassword = async (token, password, passwordConfirm) => {
    try {
      setError(null);
      const response = await axios.patch(`${API_URL}/auth/reset-password/${token}`, {
        password,
        passwordConfirm
      });

      if (response.data.status === 'success') {
        const { token, data } = response.data;
        
        localStorage.setItem('token', token);
        setupAxiosInterceptors(token);
        setCurrentUser(data.user);
        
        return data.user;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
      throw err;
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      setError(null);
      const response = await axios.patch(`${API_URL}/users/update-me`, userData);

      if (response.data.status === 'success') {
        setCurrentUser(response.data.data.user);
        return response.data.data.user;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
      throw err;
    }
  };

  // Update password
  const updatePassword = async (passwordCurrent, password, passwordConfirm) => {
    try {
      setError(null);
      const response = await axios.patch(`${API_URL}/auth/update-password`, {
        passwordCurrent,
        password,
        passwordConfirm
      });

      if (response.data.status === 'success') {
        const { token, data } = response.data;
        
        localStorage.setItem('token', token);
        setupAxiosInterceptors(token);
        setCurrentUser(data.user);
        
        return data.user;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
      throw err;
    }
  };

  // Clear any error message
  const clearError = () => {
    setError(null);
  };

  const value = {
    currentUser,
    loading,
    error,
    register,
    login,
    logout,
    forgotPassword,
    resetPassword,
    updateProfile,
    updatePassword,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;