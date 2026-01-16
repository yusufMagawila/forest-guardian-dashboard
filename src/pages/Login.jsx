// src/pages/Login.jsx
import React, { useState } from 'react';
import {
  TextField,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Snackbar,
  Alert,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff, Park as TreeIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext'; 
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth(); 

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/users/login`, {
        email,
        password,
      });

      // BACKEND CHECK: Ensure your backend returns { token, user: { user_id, name, ... } }
      const { token, user } = response.data;

      if (token && user) {
        // Pass the real data to AuthContext
        // This triggers the persistence we set up in the AuthContext patch
        login(user, token); 
      } else {
        throw new Error("Invalid response format from server");
      }

    } catch (err) {
      console.error('Login failed', err);
      setError(
        err.response?.data?.message ||
          'Login failed. Please check your email and password.'
      );
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => setOpen(false);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom, #a8d5ba, #4a7c59)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2zM24 16v4h-4v-4h-2v4h-4v2h4v4h2v-4h4v-2zM24 34v-4h-4v4h-2v-4h-4v-2h4v-4h2v4h4v2z'/%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <Card
        sx={{
          width: { xs: '90%', sm: 400 },
          maxWidth: 450,
          borderRadius: 4,
          boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ bgcolor: '#3a6a49', color: 'white', py: 4, textAlign: 'center' }}>
          <TreeIcon sx={{ fontSize: 50, mb: 1 }} />
          <Typography variant="h4" fontWeight="bold">Forest Guardian</Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>Admin Login</Typography>
        </Box>

        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" align="center" gutterBottom color="#3a6a49">Welcome Back</Typography>

          <Box component="form" onSubmit={handleLogin} sx={{ mt: 2 }}>
            <TextField
              label="Email Address"
              type="email"
              variant="outlined"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              sx={{ mb: 3 }}
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 4 }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                py: 1.5,
                bgcolor: '#4a7c59',
                fontWeight: 'bold',
                '&:hover': { bgcolor: '#3a5a48' },
              }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Snackbar open={open} autoHideDuration={6000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleCloseSnackbar} severity="error" variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;