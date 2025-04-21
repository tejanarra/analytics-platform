import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  Button,
  Avatar,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Language as LanguageIcon,
  Timeline as TimelineIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Add as AddIcon,
  ArrowDropDown as ArrowDropDownIcon
} from '@mui/icons-material';

import { useAuth } from '../contexts/AuthContext';
import { useSite } from '../contexts/SiteContext';
import { useAnalytics } from '../contexts/AnalyticsContext';
import AddSiteDialog from '../components/sites/AddSiteDialog';

// Drawer width
const drawerWidth = 240;

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const { sites, currentSite, switchSite } = useSite();
  const { connected, realTimeStats } = useAnalytics();

  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // User menu state
  const [userMenuAnchorEl, setUserMenuAnchorEl] = useState(null);
  
  // Site switcher menu state
  const [siteMenuAnchorEl, setSiteMenuAnchorEl] = useState(null);
  
  // Add site dialog state
  const [addSiteDialogOpen, setAddSiteDialogOpen] = useState(false);

  // Handle drawer toggle
  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Handle user menu open
  const handleUserMenuOpen = (event) => {
    setUserMenuAnchorEl(event.currentTarget);
  };

  // Handle user menu close
  const handleUserMenuClose = () => {
    setUserMenuAnchorEl(null);
  };

  // Handle site menu open
  const handleSiteMenuOpen = (event) => {
    setSiteMenuAnchorEl(event.currentTarget);
  };

  // Handle site menu close
  const handleSiteMenuClose = () => {
    setSiteMenuAnchorEl(null);
  };

  // Handle logout
  const handleLogout = async () => {
    handleUserMenuClose();
    await logout();
    navigate('/login');
  };

  // Handle site switch
  const handleSiteSwitch = (siteId) => {
    switchSite(siteId);
    handleSiteMenuClose();
  };

  // Navigate to settings
  const handleNavigateToSettings = () => {
    handleUserMenuClose();
    navigate('/settings');
  };

  // Open add site dialog
  const handleOpenAddSiteDialog = () => {
    handleSiteMenuClose();
    setAddSiteDialogOpen(true);
  };

  // Format number with commas
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Navigation items
  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Sites', icon: <LanguageIcon />, path: '/sites' },
    { text: 'Events', icon: <TimelineIcon />, path: '/events' }
  ];

  // Drawer content
  const drawer = (
    <Box sx={{ overflow: 'auto' }}>
      <Toolbar sx={{ justifyContent: 'center' }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Analytics Platform
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={
                item.path === '/' 
                  ? location.pathname === '/' 
                  : location.pathname.startsWith(item.path)
              }
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          boxShadow: 'none',
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          color: 'text.primary'
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          {/* Site Selector */}
          <Box sx={{ flexGrow: 0, display: 'flex', alignItems: 'center' }}>
            <Button
              onClick={handleSiteMenuOpen}
              color="inherit"
              endIcon={<ArrowDropDownIcon />}
              sx={{ 
                textTransform: 'none', 
                fontWeight: 600,
                minWidth: 140,
                justifyContent: 'flex-start'
              }}
            >
              {currentSite ? currentSite.name : 'Select Site'}
            </Button>
            <Menu
              anchorEl={siteMenuAnchorEl}
              open={Boolean(siteMenuAnchorEl)}
              onClose={handleSiteMenuClose}
              sx={{ mt: 1 }}
            >
              {sites.map((site) => (
                <MenuItem 
                  key={site._id} 
                  onClick={() => handleSiteSwitch(site._id)}
                  selected={currentSite && currentSite._id === site._id}
                >
                  {site.name}
                </MenuItem>
              ))}
              <Divider />
              <MenuItem onClick={handleOpenAddSiteDialog}>
                <AddIcon fontSize="small" sx={{ mr: 1 }} />
                Add new site
              </MenuItem>
            </Menu>
          </Box>
          
          <Box sx={{ flexGrow: 1 }} />
          
          {/* Real-time visitors indicator */}
          {currentSite && (
            <Tooltip title="Active visitors">
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                <Badge
                  color={connected ? "success" : "error"}
                  variant="dot"
                  sx={{ mr: 1 }}
                />
                <Typography variant="body2" color="text.secondary">
                  {formatNumber(realTimeStats.activeVisitors)} active {realTimeStats.activeVisitors === 1 ? 'visitor' : 'visitors'}
                </Typography>
              </Box>
            </Tooltip>
          )}
          
          {/* User Menu */}
          <Tooltip title="Account settings">
            <IconButton
              onClick={handleUserMenuOpen}
              size="small"
              edge="end"
              aria-label="account of current user"
              aria-haspopup="true"
              color="inherit"
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                {currentUser?.name?.charAt(0) || "U"}
              </Avatar>
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={userMenuAnchorEl}
            open={Boolean(userMenuAnchorEl)}
            onClose={handleUserMenuClose}
            onClick={handleUserMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>{currentUser?.name}</Typography>
              <Typography variant="body2" color="text.secondary">{currentUser?.email}</Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleNavigateToSettings}>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              Account Settings
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      
      {/* Drawer */}
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth }
          }}
        >
          {drawer}
        </Drawer>
        
        {/* Desktop drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth }
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      
      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          overflow: 'hidden',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Toolbar />
        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
      
      {/* Add Site Dialog */}
      <AddSiteDialog
        open={addSiteDialogOpen}
        onClose={() => setAddSiteDialogOpen(false)}
      />
    </Box>
  );
};

export default MainLayout;