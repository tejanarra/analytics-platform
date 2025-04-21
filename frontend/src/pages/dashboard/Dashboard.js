import React, { useState, useEffect } from 'react';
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
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  Typography,
  useTheme
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  TrendingUp as TrendingUpIcon,
  PersonOutlined as PersonOutlinedIcon,
  VisibilityOutlined as VisibilityOutlinedIcon,
  AccessTimeOutlined as AccessTimeOutlinedIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useSite } from '../../contexts/SiteContext';
import { useAnalytics } from '../../contexts/AnalyticsContext';
import EmptyState from '../../components/common/EmptyState';
import AddSiteDialog from '../../components/sites/AddSiteDialog';
import PageViewsChart from '../../components/dashboard/PageViewsChart';
import VisitorsChart from '../../components/dashboard/VisitorsChart';
import TopPagesTable from '../../components/dashboard/TopPagesTable';
import DeviceBreakdown from '../../components/dashboard/DeviceBreakdown';
import LiveVisitorsMap from '../../components/dashboard/LiveVisitorsMap';
import RecentEventsTable from '../../components/dashboard/RecentEventsTable';

// Time period options
const TIME_PERIODS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' }
];

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
      style={{ height: '100%' }}
    >
      {value === index && (
        <Box sx={{ pt: 2, height: '100%' }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const Dashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { sites, currentSite, loading: sitesLoading } = useSite();
  const {
    realTimeStats,
    dailyStats,
    overviewStats,
    recentEvents,
    dateRange,
    connected,
    loading,
    fetchRealTimeStats,
    fetchOverviewStats,
    updateDateRange
  } = useAnalytics();

  // Dialog state
  const [addSiteDialogOpen, setAddSiteDialogOpen] = useState(false);
  
  // Tab state
  const [tabValue, setTabValue] = useState(0);
  
  // Time period state
  const [timePeriod, setTimePeriod] = useState('30');

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Handle time period change
  const handleTimePeriodChange = (event) => {
    setTimePeriod(event.target.value);
    fetchOverviewStats(parseInt(event.target.value));
  };

  // Refresh data
  const handleRefresh = () => {
    fetchRealTimeStats();
    fetchOverviewStats(parseInt(timePeriod));
  };

  // Redirect to add site if no sites
  useEffect(() => {
    if (!sitesLoading && sites.length === 0) {
      setAddSiteDialogOpen(true);
    }
  }, [sites, sitesLoading]);

  // Format number with commas
  const formatNumber = (num) => {
    if (num === undefined || num === null) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Empty state when no site is selected
  if (!currentSite) {
    return (
      <EmptyState
        title="No site selected"
        description="Please add a website to start tracking analytics"
        buttonText="Add Website"
        onButtonClick={() => setAddSiteDialogOpen(true)}
        icon={<VisibilityOutlinedIcon sx={{ fontSize: 64 }} />}
      />
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
            Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Analytics overview for {currentSite.name}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2} alignItems="center">
          <Select
            value={timePeriod}
            onChange={handleTimePeriodChange}
            variant="outlined"
            size="small"
            sx={{ minWidth: 150 }}
          >
            {TIME_PERIODS.map((period) => (
              <MenuItem key={period.value} value={period.value}>
                {period.label}
              </MenuItem>
            ))}
          </Select>
          <IconButton onClick={handleRefresh} aria-label="refresh data">
            <RefreshIcon />
          </IconButton>
        </Stack>
      </Box>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Active Visitors Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '50%',
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    mr: 2
                  }}
                >
                  <PersonOutlinedIcon />
                </Box>
                <Typography variant="h6" component="div">
                  Active Visitors
                </Typography>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 600 }}>
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  formatNumber(realTimeStats.activeVisitors)
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {connected ? (
                  <Box component="span" sx={{ color: 'success.main', display: 'flex', alignItems: 'center' }}>
                    <Box
                      component="span"
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'success.main',
                        display: 'inline-block',
                        mr: 0.5
                      }}
                    />
                    Live data
                  </Box>
                ) : (
                  'Connecting...'
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Page Views Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '50%',
                    bgcolor: 'info.light',
                    color: 'info.main',
                    mr: 2
                  }}
                >
                  <VisibilityOutlinedIcon />
                </Box>
                <Typography variant="h6" component="div">
                  Total Page Views
                </Typography>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 600 }}>
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  formatNumber(overviewStats?.totalPageViews || 0)
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Last {timePeriod} days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Unique Visitors Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '50%',
                    bgcolor: 'success.light',
                    color: 'success.main',
                    mr: 2
                  }}
                >
                  <PersonOutlinedIcon />
                </Box>
                <Typography variant="h6" component="div">
                  Unique Visitors
                </Typography>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 600 }}>
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  formatNumber(overviewStats?.totalVisitors || 0)
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Last {timePeriod} days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Avg. Time on Site Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '50%',
                    bgcolor: 'warning.light',
                    color: 'warning.main',
                    mr: 2
                  }}
                >
                  <AccessTimeOutlinedIcon />
                </Box>
                <Typography variant="h6" component="div">
                  Avg. Time on Site
                </Typography>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 600 }}>
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  formatNumber(Math.floor((overviewStats?.avgDailyVisitors || 0) / 60)) + 'm'
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Last {timePeriod} days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Tabs */}
      <Paper sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="dashboard tabs"
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="Overview" id="dashboard-tab-0" aria-controls="dashboard-tabpanel-0" />
            <Tab label="Real-time" id="dashboard-tab-1" aria-controls="dashboard-tabpanel-1" />
          </Tabs>
        </Box>
        
        {/* Overview Tab */}
        <TabPanel value={tabValue} index={0} sx={{ height: 'calc(100% - 48px)', overflow: 'auto' }}>
          <Grid container spacing={3}>
            {/* Page Views Chart */}
            <Grid item xs={12} lg={8}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      Page Views & Visitors
                    </Typography>
                    <IconButton size="small">
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Box sx={{ height: 300 }}>
                    {loading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <CircularProgress />
                      </Box>
                    ) : (
                      <PageViewsChart data={overviewStats?.dailyStats || []} />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Device Breakdown & Top Browsers */}
            <Grid item xs={12} lg={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      Device Breakdown
                    </Typography>
                    <IconButton size="small">
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Box sx={{ height: 300 }}>
                    {loading ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <CircularProgress />
                      </Box>
                    ) : (
                      <DeviceBreakdown data={overviewStats?.deviceBreakdown || { desktop: 0, mobile: 0, tablet: 0 }} />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Top Pages */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      Top Pages
                    </Typography>
                    <IconButton size="small">
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                      <CircularProgress />
                    </Box>
                  ) : (
                    <TopPagesTable data={overviewStats?.topPages || []} />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Real-time Tab */}
        <TabPanel value={tabValue} index={1} sx={{ height: 'calc(100% - 48px)', overflow: 'auto' }}>
          <Grid container spacing={3}>
            {/* Active Visitors Chart */}
            <Grid item xs={12} lg={8}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      Active Visitors
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box
                        component="span"
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: connected ? 'success.main' : 'error.main',
                          display: 'inline-block',
                          mr: 1
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {connected ? 'Connected' : 'Disconnected'}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ height: 300 }}>
                    <LiveVisitorsMap activeVisitors={realTimeStats.activeVisitors} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Top Pages (Real-time) */}
            <Grid item xs={12} lg={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      Top Pages (Real-time)
                    </Typography>
                    <IconButton size="small" onClick={fetchRealTimeStats}>
                      <RefreshIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                      <CircularProgress />
                    </Box>
                  ) : (
                    <TopPagesTable data={realTimeStats.topPages || []} limit={5} />
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            {/* Recent Events */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      Live Events
                    </Typography>
                    <IconButton size="small">
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <RecentEventsTable events={recentEvents} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>
      
      {/* Add Site Dialog */}
      <AddSiteDialog
        open={addSiteDialogOpen}
        onClose={() => setAddSiteDialogOpen(false)}
      />
    </Box>
  );
};

export default Dashboard;