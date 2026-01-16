import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Avatar, Divider, Grid, Button, CircularProgress, Alert } from '@mui/material';
import { AccountCircle, Email, Badge, Lock } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const UserProfile = () => {
  const { user } = useAuth(); 
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(null); // Track errors
  const [loading, setLoading] = useState(true); // Track loading state
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchMyData = async () => {
      try {
        setLoading(true);
        // 1. Get the token from wherever your AuthContext or LocalStorage saves it
        const token = localStorage.getItem('token'); 

        const response = await axios.get(`${apiBaseUrl}/api/users/${user.user_id}`, {
          headers: {
            Authorization: `Bearer ${token}` // 2. Send the token!
          }
        });
        
        setProfileData(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError(err.response?.data?.message || "Could not load profile data.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.user_id) {
      fetchMyData();
    } else {
      // If user_id is missing from context, we can't fetch
      setLoading(false);
      setError("User session not found. Please log in again.");
    }
  }, [user, apiBaseUrl]);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
      <CircularProgress color="success" />
      <Typography sx={{ ml: 2 }}>Loading Forest Guardian Profile...</Typography>
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Alert severity="error">{error}</Alert>
    </Box>
  );

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar sx={{ width: 80, height: 80, bgcolor: '#4a7c59', mr: 3 }}>
            <AccountCircle sx={{ fontSize: 60 }} />
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight="bold">{profileData?.name}</Typography>
            <Typography variant="subtitle1" color="text.secondary">{profileData?.role}</Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 4 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Email sx={{ mr: 2, color: 'action.active' }} />
              <Typography variant="body1"><strong>Email:</strong> {profileData?.email}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Badge sx={{ mr: 2, color: 'action.active' }} />
              <Typography variant="body1"><strong>User ID:</strong> #{profileData?.user_id}</Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mt: 2, mb: 2 }}>Security</Typography>
            <Button 
              variant="outlined" 
              startIcon={<Lock />}
              color="primary"
              onClick={() => alert("Redirecting to Password Reset...")}
            >
              Change Password
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default UserProfile;