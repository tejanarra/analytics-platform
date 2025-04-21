import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Box,
  Typography,
  TextField,
  IconButton,
  CircularProgress,
  Alert,
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import { ContentCopy as ContentCopyIcon, Check as CheckIcon } from '@mui/icons-material';
import { useSite } from '../../contexts/SiteContext';

// Tab Panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`code-tabpanel-${index}`}
      aria-labelledby={`code-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const TrackingCodeDialog = ({ open, onClose, site }) => {
  const { getTrackingCode, error, clearError } = useSite();
  
  // State for tracking code
  const [trackingCode, setTrackingCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Tab state
  const [tabValue, setTabValue] = useState(0);
  
  // Fetch tracking code
  useEffect(() => {
    if (!site || !open) return;
    
    const fetchTrackingCode = async () => {
      try {
        setLoading(true);
        clearError();
        
        const result = await getTrackingCode(site._id);
        setTrackingCode(result.trackingCode);
      } catch (err) {
        console.error('Error fetching tracking code:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTrackingCode();
  }, [site, open, getTrackingCode, clearError]);
  
  // Copy to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(trackingCode).then(() => {
      setCopied(true);
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    });
  };
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  // Instructions content
  const getInstructionsContent = () => {
    return (
      <Box>
        <Typography variant="body1" paragraph>
          To start tracking visitor activity on your website, you need to add the tracking code to all pages you want to monitor.
        </Typography>
        
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
          Where to add the code:
        </Typography>
        <Typography variant="body1" paragraph>
          Add the tracking code just before the closing <code>&lt;/head&gt;</code> tag on every page of your website.
        </Typography>
        
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
          For WordPress:
        </Typography>
        <Typography variant="body1" paragraph>
          1. Log in to your WordPress admin dashboard<br />
          2. Go to Appearance → Theme Editor (or use a header/footer plugin)<br />
          3. Edit the header.php file and add the tracking code just before the closing <code>&lt;/head&gt;</code> tag<br />
          4. Save changes
        </Typography>
        
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
          For Shopify:
        </Typography>
        <Typography variant="body1" paragraph>
          1. Log in to your Shopify admin dashboard<br />
          2. Go to Online Store → Themes<br />
          3. Click "Actions" → "Edit code"<br />
          4. Open theme.liquid and add the tracking code just before the closing <code>&lt;/head&gt;</code> tag<br />
          5. Save changes
        </Typography>
        
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
          For HTML websites:
        </Typography>
        <Typography variant="body1" paragraph>
          Add the tracking code directly in your HTML files just before the closing <code>&lt;/head&gt;</code> tag.
        </Typography>
        
        <Alert severity="info" sx={{ mt: 2 }}>
          You should start seeing data in your dashboard within a few minutes after adding the tracking code and receiving visitors.
        </Alert>
      </Box>
    );
  };
  
  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Tracking Code - {site?.name}</DialogTitle>
      <DialogContent>
        {/* Show error if any */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="tracking code tabs"
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="Tracking Code" id="code-tab-0" aria-controls="code-tabpanel-0" />
            <Tab label="Installation Instructions" id="code-tab-1" aria-controls="code-tabpanel-1" />
          </Tabs>
          
          {/* Tracking Code Tab */}
          <TabPanel value={tabValue} index={0}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                <DialogContentText sx={{ mb: 2 }}>
                  Add this code to your website's <code>&lt;head&gt;</code> section to start tracking visitor activity.
                </DialogContentText>
                
                <Box sx={{ mb: 2, position: 'relative' }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    variant="outlined"
                    value={trackingCode}
                    InputProps={{
                      readOnly: true,
                      sx: { fontFamily: 'monospace', fontSize: '0.875rem' }
                    }}
                  />
                  <IconButton
                    onClick={handleCopy}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'background.paper'
                    }}
                  >
                    {copied ? <CheckIcon color="success" /> : <ContentCopyIcon />}
                  </IconButton>
                </Box>
                
                <Alert severity="info">
                  <Typography variant="body2">
                    This tracking code will only collect data when added to your website. It doesn't collect any personally identifiable information from your visitors.
                  </Typography>
                </Alert>
              </>
            )}
          </TabPanel>
          
          {/* Instructions Tab */}
          <TabPanel value={tabValue} index={1}>
            {getInstructionsContent()}
          </TabPanel>
        </Paper>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        {tabValue === 0 && (
          <Button 
            onClick={handleCopy}
            variant="outlined"
            startIcon={copied ? <CheckIcon /> : <ContentCopyIcon />}
            disabled={loading}
            sx={{ mr: 'auto' }}
          >
            {copied ? 'Copied!' : 'Copy Code'}
          </Button>
        )}
        <Button onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TrackingCodeDialog;