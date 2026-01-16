// components/AppBarComponent.jsx

import React from 'react';
import { AppBar, Toolbar, IconButton, Typography } from '@mui/material';
import { Menu as MenuIcon, AccountCircle as AccountIcon } from '@mui/icons-material';

const AppBarComponent = ({ handleDrawerToggle, pageTitle }) => (
  <AppBar
    position="fixed"
    sx={{
      width: { md: `calc(100% - 280px)` },
      ml: { md: `280px` },
      bgcolor: '#4a7c59',
      boxShadow: 'none',
    }}
  >
    <Toolbar>
      <IconButton
        color="inherit"
        aria-label="open drawer"
        edge="start"
        onClick={handleDrawerToggle}
        sx={{ mr: 2, display: { md: 'none' } }}
      >
        <MenuIcon />
      </IconButton>
      <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
        {pageTitle}
      </Typography>
      <IconButton color="inherit">
        <AccountIcon />
      </IconButton>
    </Toolbar>
  </AppBar>
);

export default AppBarComponent;