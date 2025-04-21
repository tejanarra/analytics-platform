import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Box, Container, Paper, Typography } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

// Logo component
const Logo = () => (
  <Typography
    variant="h4"
    component="div"
    sx={{
      fontWeight: 700,
      color: 'primary.main',
      textAlign: 'center',
      mb: 3,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}
  >
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        width: 36,
        height: 36,
        borderRadius: '50%',
        backgroundColor: 'primary.main',
        mr: 1.5
      }}
    />
    Analytics Platform
  </Typography>
);

const AuthLayout = () => {
  const { currentUser, loading } = useAuth();

  // If logged in, redirect to dashboard
  if (currentUser && !loading) {
    return <Navigate to="/" replace />;
  }

  // If loading, display loading state
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          bgcolor: 'background.default'
        }}
      >
        <Typography variant="h6" className="pulse">
          Loading...
        </Typography>
      </Box>
    );
  }

  // Authentication layout
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 4
      }}
    >
      {/* Background pattern */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          opacity: 0.05,
          backgroundImage: 'radial-gradient(circle, #4a6da7 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />
      
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Logo />
        
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 2,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}
        >
          <Outlet />
        </Paper>
        
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            &copy; {new Date().getFullYear()} Analytics Platform. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default AuthLayout;