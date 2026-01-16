// src/components/Sidebar.jsx
import React from 'react';
import {
  Box,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Park as TreeIcon,
  QrCode as QRIcon,
  Group as UserIcon,
  Analytics as AnalyticsIcon,
  AccountCircle as AccountIcon,
  ExitToApp as LogoutIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const DrawerContent = ({
  handleNavigation,
  activePath,
  onClose, 
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: 'dashboard' },
    { text: 'Trees Management', icon: <TreeIcon />, path: 'treeList' },
    { text: 'QR Generator', icon: <QRIcon />, path: 'qrGenerator' },
    { text: 'User Management', icon: <UserIcon />, path: 'userManagement' },
    { text: 'Performance Analysis', icon: <AnalyticsIcon />, path: 'workerPerformance' },
  ];

  const isActive = (path) => activePath === path;

  const handleItemClick = (path) => {
    handleNavigation(path);
    if (onClose) onClose(); 
  };

  const handleLogoutClick = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout(navigate);
      if (onClose) onClose();
    }
  };

  return (
    <Box
      sx={{
        width: 280,
        background: 'linear-gradient(to bottom, #4a7c59, #3a6a49)',
        height: '100%',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
        <TreeIcon sx={{ fontSize: 40, mr: 2 }} />
        <Typography variant="h5" noWrap fontWeight="bold">
          Forest Guardian
        </Typography>
      </Box>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />

      {/* Main Navigation Items */}
      <List sx={{ flexGrow: 1, px: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              onClick={() => handleItemClick(item.path)}
              selected={isActive(item.path)}
              sx={{
                borderRadius: 2,
                py: 1.5,
                '&.Mui-selected': {
                  bgcolor: 'rgba(255,255,255,0.25)',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.35)' },
                },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' },
              }}
            >
              <ListItemIcon sx={{ color: 'white', minWidth: 48 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />

      {/* Profile and Logout Section */}
      <List sx={{ px: 1, pb: 2 }}>
        <ListItem disablePadding sx={{ mb: 0.5 }}>
          <ListItemButton
            onClick={() => handleItemClick('profile')} // Real-world: Navigate to profile
            selected={isActive('profile')}
            sx={{ 
                borderRadius: 2, 
                py: 1.5,
                '&.Mui-selected': {
                  bgcolor: 'rgba(255,255,255,0.25)',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.35)' },
                },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' },
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: 48 }}>
              <AccountIcon />
            </ListItemIcon>
            <ListItemText primary="Profile" primaryTypographyProps={{ fontWeight: 500 }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogoutClick}
            sx={{
              borderRadius: 2,
              py: 1.5,
              '&:hover': { bgcolor: 'rgba(255,0,0,0.2)' },
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: 48 }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ fontWeight: 500 }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );
};

const Sidebar = ({
  mobileOpen,
  handleDrawerToggle,
  handleNavigation,
  activePath = 'dashboard',
}) => {
  return (
    <Box component="nav" sx={{ width: { md: 280 }, flexShrink: { md: 0 } }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
        }}
      >
        <DrawerContent
          handleNavigation={handleNavigation}
          activePath={activePath}
          onClose={handleDrawerToggle}
        />
      </Drawer>

      {/* Desktop Permanent Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 280,
            borderRight: 'none',
          },
        }}
        open
      >
        <DrawerContent
          handleNavigation={handleNavigation}
          activePath={activePath}
        />
      </Drawer>
    </Box>
  );
};

export default Sidebar;