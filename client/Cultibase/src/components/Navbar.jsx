import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Spa } from '@mui/icons-material';

/**
 * Props:
 *   ranchName — string displayed in the nav
 *   userName  — string displayed on the right
 *   onLogout  — optional callback when Logout is clicked
 */
const Navbar = ({ ranchName = 'Cultibase', userName = '', onLogout }) => (
  <AppBar position="static" sx={{ bgcolor: '#2e7d32' }}>
    <Toolbar>
      <Spa sx={{ mr: 1 }} />
      <Typography variant="h6" sx={{ fontWeight: 700, flexGrow: 1 }}>
        {ranchName}
      </Typography>
      {userName && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2">{userName}</Typography>
          <Button color="inherit" size="small" variant="outlined" onClick={onLogout}>
            Logout
          </Button>
        </Box>
      )}
    </Toolbar>
  </AppBar>
);

export default Navbar;
