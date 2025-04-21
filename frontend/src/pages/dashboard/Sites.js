import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Language as LanguageIcon,
  Settings as SettingsIcon,
  Code as CodeIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { useSite } from '../../contexts/SiteContext';
import EmptyState from '../../components/common/EmptyState';
import AddSiteDialog from '../../components/sites/AddSiteDialog';
import TrackingCodeDialog from '../../components/sites/TrackingCodeDialog';
import DeleteConfirmDialog from '../../components/common/DeleteConfirmDialog';

const Sites = () => {
  const navigate = useNavigate();
  const { sites, currentSite, switchSite, deleteSite, loading } = useSite();
  
  // Dialog states
  const [addSiteDialogOpen, setAddSiteDialogOpen] = useState(false);
  const [trackingCodeDialogOpen, setTrackingCodeDialogOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Menu state
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [menuSite, setMenuSite] = useState(null);
  
  // Open site menu
  const handleOpenMenu = (event, site) => {
    setMenuAnchorEl(event.currentTarget);
    setMenuSite(site);
  };
  
  // Close site menu
  const handleCloseMenu = () => {
    setMenuAnchorEl(null);
    setMenuSite(null);
  };
  
  // Show tracking code
  const handleShowTrackingCode = (site) => {
    setSelectedSite(site);
    setTrackingCodeDialogOpen(true);
    handleCloseMenu();
  };
  
  // Go to site settings
  const handleSiteSettings = (site) => {
    navigate(`/sites/${site._id}/settings`);
    handleCloseMenu();
  };
  
  // Confirm site deletion
  const handleConfirmDelete = (site) => {
    setSelectedSite(site);
    setDeleteDialogOpen(true);
    handleCloseMenu();
  };
  
  // Delete site
  const handleDeleteSite = async () => {
    if (selectedSite) {
      await deleteSite(selectedSite._id);
      setDeleteDialogOpen(false);
      setSelectedSite(null);
    }
  };
  
  // Handle site click (make it current)
  const handleSiteClick = (site) => {
    switchSite(site._id);
    navigate('/');
  };
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    // If less than a day, show relative time
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = Math.floor(diff / (60 * 60 * 1000));
      if (hours < 1) {
        const minutes = Math.floor(diff / (60 * 1000));
        return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
      }
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    }
    
    // Otherwise show the date
    return date.toLocaleDateString();
  };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
            Websites
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage the websites you're tracking
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddSiteDialogOpen(true)}
        >
          Add Website
        </Button>
      </Box>
      
      {/* Sites Grid */}
      {sites.length === 0 ? (
        <EmptyState
          title="No websites yet"
          description="Add your first website to start tracking analytics"
          buttonText="Add Website"
          onButtonClick={() => setAddSiteDialogOpen(true)}
          icon={<LanguageIcon sx={{ fontSize: 64 }} />}
        />
      ) : (
        <Grid container spacing={3}>
          {sites.map(site => (
            <Grid item xs={12} sm={6} md={4} key={site._id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3
                  },
                  ...(currentSite && currentSite._id === site._id && {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                    borderStyle: 'solid'
                  })
                }}
                onClick={() => handleSiteClick(site)}
              >
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <Box>
                    <Typography variant="h6" component="div" gutterBottom>
                      {site.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {site.url}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenMenu(e, site);
                    }}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </CardContent>
                
                <Divider sx={{ mt: 'auto' }} />
                
                <CardContent sx={{ pt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Last activity: {formatDate(site.lastSeen)}
                    </Typography>
                    <Tooltip title="View tracking code">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShowTrackingCode(site);
                        }}
                      >
                        <CodeIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      
      {/* Site menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={() => handleShowTrackingCode(menuSite)}>
          <CodeIcon fontSize="small" sx={{ mr: 1 }} />
          Tracking Code
        </MenuItem>
        <MenuItem onClick={() => handleSiteSettings(menuSite)}>
          <SettingsIcon fontSize="small" sx={{ mr: 1 }} />
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleConfirmDelete(menuSite)} sx={{ color: 'error.main' }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete Site
        </MenuItem>
      </Menu>
      
      {/* Add Site Dialog */}
      <AddSiteDialog
        open={addSiteDialogOpen}
        onClose={() => setAddSiteDialogOpen(false)}
      />
      
      {/* Tracking Code Dialog */}
      {selectedSite && (
        <TrackingCodeDialog
          open={trackingCodeDialogOpen}
          onClose={() => setTrackingCodeDialogOpen(false)}
          site={selectedSite}
        />
      )}
      
      {/* Delete Confirmation Dialog */}
      {selectedSite && (
        <DeleteConfirmDialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          onConfirm={handleDeleteSite}
          title="Delete Website"
          content={`Are you sure you want to delete "${selectedSite.name}"? This action cannot be undone and all analytics data for this site will be permanently lost.`}
        />
      )}
    </Box>
  );
};

export default Sites;