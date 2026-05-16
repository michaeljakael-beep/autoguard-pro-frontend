// src/context/AuthContext.jsx - Updated for Change Password Flow
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on initial mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Failed to parse stored user');
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  // Main Login Function
  const login = async (credentials) => {
    try {
      const response = await axios.post('http://localhost:5001/api/auth/login', credentials);

      const { success, token: newToken, user: userData, mustChangePassword } = response.data;

      if (!success) {
        throw new Error(response.data.message || 'Login failed');
      }

      // If user needs to change password (first login)
      if (mustChangePassword) {
        return {
          mustChangePassword: true,
          user: userData,
          message: response.data.message
        };
      }

      // Normal successful login
      if (newToken && userData) {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));

        setToken(newToken);
        setUser(userData);

        return { success: true, token: newToken, user: userData };
      }

      throw new Error('Invalid response from server');

    } catch (error) {
      console.error('Login error in AuthContext:', error);
      
      // Handle different error formats
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        'Login failed. Please check your credentials.';

      throw new Error(errorMessage);
    }
  };

  // Logout Function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  // Update user data (useful after password change or profile update)
  const updateUser = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));
  };

// Add these inside the value object (near the bottom)
const value = {
  user,
  token,
  loading,
  login,
  logout,
  updateUser,
  isAuthenticated: !!token && !!user,

  // === NEW HELPERS ===
  hasRole: (roleId) => user?.role_id === Number(roleId) || user?.role_id === String(roleId),
  
  isAdmin: () => [1, 63].includes(Number(user?.role_id)),
  isManager: () => [2, 62].includes(Number(user?.role_id)),
  isGuard: () => [5, 65].includes(Number(user?.role_id)),
};

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};