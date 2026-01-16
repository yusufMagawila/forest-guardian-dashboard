import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Box, CircularProgress, Typography, useTheme, useMediaQuery, Card, CardContent, Fade } from '@mui/material';
import Sidebar from '../components/SideBar';
import AppBarComponent from '../components/AppBarComponent';
import TreeVisualization from '../components/TreeVisualization';
import TreeList from '../components/TreeList';
import QRGenerator from '../components/QRGenerator';
import UserManagement from '../components/UserManagement';
import WorkerPerformance from '../components/WorkerPerformance';
import UserProfile from '../components/UserProfile';

// Status color mapping for tree chips
export const statusColors = {
  planted: '#4caf50',
  harvested: '#ffc107',
  growing: '#4a7c59',
  deceased: '#9e9e9e',
};

const Dashboard = () => {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [fact, setFact] = useState('');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const facts = [
    "Forests are home to over 80% of the world's land-based species of animals, plants, and insects.",
    "One mature tree can capture the same amount of carbon emissions as driving one car 1,500 miles.",
    "Over three-quarters of the world’s accessible freshwater comes from rivers in or around forests.",
    "Tropical forests likely host the highest number of undiscovered species on Earth.",
    "A single mature tree can absorb over 48 pounds of CO2 per year.",
    "Rainforests cover about 6% of the Earth's land surface but are home to more than half of the world's plant and animal species.",
    "Forests provide nesting places and safe cover for over 3,000 species of fish and wildlife in national forests alone.",
    "Spending time in forests can improve your health by reducing stress and boosting the immune system.",
    "The tallest trees in the world are redwoods, reaching up to 368 feet.",
    "Forests create jobs: 25 forest-related jobs are created for every $1 million invested in urban forestry."
  ];

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleNavigation = (page) => {
    setCurrentPage(page);
    setMobileOpen(false);
  };

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchAdminTrees = async () => {
      // Step 1: Get the token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        setLoading(false);
        setError('No authentication token found. Please log in again.');
        return; // Stop the function if no token exists
      }
      
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/admin/trees`,
          {
            headers: {
              // Step 2: Use the real token in the Authorization header
              Authorization: `Bearer ${token}`,
            },
          }
        );
        
        if (Array.isArray(response.data)) {
          // Filter out any invalid or malformed tree objects
          const validTrees = response.data.filter(tree => 
            tree && typeof tree === 'object' && tree.id
          );
          setTrees(validTrees);
        } else {
          setTrees([]);
          console.error('API response data is not an array:', response.data);
        }
      } catch (err) {
        if (err.response && err.response.status === 401) {
          setError('Authentication failed. Your session may have expired. Please log in again.');
        } else {
          setError('Failed to fetch admin tree data. Please check your backend and authentication token.');
        }
        console.error('Failed to fetch admin tree data:', err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminTrees();
  }, []);

  useEffect(() => {
    // Set initial fact
    setFact(facts[Math.floor(Math.random() * facts.length)]);

    // Cycle facts every 10 seconds
    const interval = setInterval(() => {
      setFact(facts[Math.floor(Math.random() * facts.length)]);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const pageTitle = {
    'dashboard': 'Dashboard Overview',
    'treeList': 'Tree Registry',
    'qrGenerator': 'QR Generator',
    'userManagement': 'User Management',
    'workerPerformance': 'Worker Performance Analysis',
  }[currentPage];

  const renderPageContent = () => {
    if (error) {
      return (
        <Fade in={true} timeout={800}>
          <Typography color="error" align="center" sx={{ mt: 5 }}>
            {error}
          </Typography>
        </Fade>
      );
    }
    switch (currentPage) {
      case 'dashboard':
        return (
          <>
            <TreeVisualization trees={trees} />
            <Fade in={true} timeout={1000} key={fact}>
              <Card sx={{ mt: 4, bgcolor: '#e8f5e9', boxShadow: 3 }}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    Forest Fact
                  </Typography>
                  <Typography variant="body1">
                    {fact}
                  </Typography>
                </CardContent>
              </Card>
            </Fade>
          </>
        );
      case 'treeList':
        return <TreeList trees={trees} />;
      case 'qrGenerator':
        return <QRGenerator />;
      case 'userManagement':
        return <UserManagement />;
      case 'workerPerformance':
        return <WorkerPerformance trees={trees} />;
      case 'profile':
        return <UserProfile />;  
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh', 
        bgcolor: '#f8f9fa',
        animation: 'pulse 2s infinite'
      }}>
        <style>
          {`
            @keyframes pulse {
              0% { opacity: 0.8; }
              50% { opacity: 1; }
              100% { opacity: 0.8; }
            }
          `}
        </style>
        <CircularProgress sx={{ color: '#4a7c59', mb: 2 }} />
        <Typography variant="h6" sx={{ color: '#4a7c59' }}>
          Loading your forest dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      width: '100%', 
      minHeight: '100vh', 
      bgcolor: '#f8f9fa',
      backgroundImage: 'linear-gradient(to bottom, #e8f5e9, #f8f9fa)', // Subtle gradient for appeal
    }}>
      <AppBarComponent handleDrawerToggle={handleDrawerToggle} pageTitle={pageTitle} />
      <Sidebar
        mobileOpen={mobileOpen}
        handleDrawerToggle={handleDrawerToggle}
        handleNavigation={handleNavigation}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - 280px)` },
          mt: '64px',
        }}
      >
        <Fade in={!loading} timeout={800}>
          <div>
            {renderPageContent()}
          </div>
        </Fade>
      </Box>
    </Box>
  );
};

export default Dashboard;
