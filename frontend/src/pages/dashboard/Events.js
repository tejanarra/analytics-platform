import React, { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Tooltip,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  TouchApp as TouchAppIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Timer as TimerIcon,
  ViewList as ViewListIcon,
  MoreVert as MoreVertIcon,
  Info as InfoIcon,
} from "@mui/icons-material";
import axios from "axios";
import { format, startOfDay, endOfDay } from "date-fns";
import { useSite } from "../../contexts/SiteContext";
import EmptyState from "../../components/common/EmptyState";
import EventDetailsDialog from "../../components/events/EventDetailsDialog";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Event types
const EVENT_TYPES = [
  { value: "", label: "All Events" },
  { value: "page_view", label: "Page Views" },
  { value: "click", label: "Clicks" },
  { value: "scroll_depth", label: "Scroll Depth" },
  { value: "time_on_page", label: "Time on Page" },
  { value: "form_submit", label: "Form Submissions" },
  { value: "custom", label: "Custom Events" },
];

const Events = () => {
  const { currentSite } = useSite();

  // Filter state
  const [filters, setFilters] = useState({
    startDate: startOfDay(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)), // Last 7 days
    endDate: endOfDay(new Date()),
    eventType: "",
    path: "",
    visitorId: "",
  });

  // Events data state
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Selected event for details
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  // Fetch events when filters or pagination change
  useEffect(() => {
    if (!currentSite) return;

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build query parameters
        const params = new URLSearchParams({
          page: page + 1, // API uses 1-based indexing
          limit: rowsPerPage,
          startDate: format(filters.startDate, "yyyy-MM-dd"),
          endDate: format(filters.endDate, "yyyy-MM-dd"),
        });

        // Add optional filters if provided
        if (filters.eventType) params.append("eventType", filters.eventType);
        if (filters.path) params.append("path", filters.path);
        if (filters.visitorId) params.append("visitorId", filters.visitorId);

        // Make API request
        const response = await axios.get(
          `${API_URL}/sites/${currentSite._id}/events?${params}`
        );

        if (response.data.status === "success") {
          setEvents(response.data.data.events);
          setTotal(response.data.total);
        }
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(err.response?.data?.message || "Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [currentSite, filters, page, rowsPerPage]);

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(0); // Reset to first page when filters change
  };

  // Handle filter reset
  const handleResetFilters = () => {
    setFilters({
      startDate: startOfDay(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
      endDate: endOfDay(new Date()),
      eventType: "",
      path: "",
      visitorId: "",
    });
    setPage(0);
  };

  // Handle refresh
  const handleRefresh = () => {
    // Refetch with current filters and pagination
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build query parameters
        const params = new URLSearchParams({
          page: page + 1,
          limit: rowsPerPage,
          startDate: format(filters.startDate, "yyyy-MM-dd"),
          endDate: format(filters.endDate, "yyyy-MM-dd"),
        });

        // Add optional filters if provided
        if (filters.eventType) params.append("eventType", filters.eventType);
        if (filters.path) params.append("path", filters.path);
        if (filters.visitorId) params.append("visitorId", filters.visitorId);

        // Make API request
        const response = await axios.get(
          `${API_URL}/sites/${currentSite._id}/events?${params}`
        );

        if (response.data.status === "success") {
          setEvents(response.data.data.events);
          setTotal(response.data.total);
        }
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(err.response?.data?.message || "Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };

    if (currentSite) {
      fetchEvents();
    }
  };

  // Open event details dialog
  const handleOpenDetails = (event) => {
    setSelectedEvent(event);
    setDetailsDialogOpen(true);
  };

  // Get event icon based on type
  const getEventIcon = (eventType) => {
    switch (eventType) {
      case "page_view":
        return <VisibilityIcon fontSize="small" />;
      case "click":
        return <TouchAppIcon fontSize="small" />;
      case "scroll_depth":
        return <KeyboardArrowDownIcon fontSize="small" />;
      case "time_on_page":
        return <TimerIcon fontSize="small" />;
      default:
        return <ViewListIcon fontSize="small" />;
    }
  };

  // Get event color based on type
  const getEventColor = (eventType) => {
    switch (eventType) {
      case "page_view":
        return "primary";
      case "click":
        return "success";
      case "scroll_depth":
        return "secondary";
      case "time_on_page":
        return "warning";
      default:
        return "default";
    }
  };

  // Format event type for display
  const formatEventType = (type) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";

    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  // Format path for display
  const formatPath = (path) => {
    if (!path) return "/";
    return path;
  };

  // No site selected
  if (!currentSite) {
    return (
      <EmptyState
        title="No site selected"
        description="Please select a website to view events"
        icon={<ViewListIcon sx={{ fontSize: 64 }} />}
      />
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{ fontWeight: 600 }}
          >
            Event Log
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View detailed event history for {currentSite.name}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* Date Range */}
            <Grid item xs={12} sm={6} md={3}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Start Date"
                  value={filters.startDate}
                  onChange={(date) =>
                    handleFilterChange(
                      "startDate",
                      date ? startOfDay(date) : null
                    )
                  }
                  renderInput={(params) => (
                    <TextField {...params} fullWidth size="small" />
                  )}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="End Date"
                  value={filters.endDate}
                  onChange={(date) =>
                    handleFilterChange("endDate", date ? endOfDay(date) : null)
                  }
                  renderInput={(params) => (
                    <TextField {...params} fullWidth size="small" />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            {/* Event Type */}
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="event-type-label">Event Type</InputLabel>
                <Select
                  labelId="event-type-label"
                  id="event-type"
                  value={filters.eventType}
                  label="Event Type"
                  onChange={(e) =>
                    handleFilterChange("eventType", e.target.value)
                  }
                >
                  {EVENT_TYPES.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Path Filter */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Page Path"
                value={filters.path}
                onChange={(e) => handleFilterChange("path", e.target.value)}
                fullWidth
                size="small"
                placeholder="/example-page"
              />
            </Grid>

            {/* Visitor ID */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Visitor ID"
                value={filters.visitorId}
                onChange={(e) =>
                  handleFilterChange("visitorId", e.target.value)
                }
                fullWidth
                size="small"
                placeholder="visitor_abc123"
              />
            </Grid>

            {/* Reset Button */}
            <Grid item xs={12} sm={6} md={3}>
              <Button variant="outlined" onClick={handleResetFilters} fullWidth>
                Reset Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error message */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Events Table */}
      <Paper sx={{ width: "100%", overflow: "hidden" }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader aria-label="events table" size="small">
            <TableHead>
              <TableRow>
                <TableCell>Time</TableCell>
                <TableCell>Event</TableCell>
                <TableCell>Page</TableCell>
                <TableCell>Visitor ID</TableCell>
                <TableCell>Session ID</TableCell>
                <TableCell>Details</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      No events found with the selected filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                events.map((event) => (
                  <TableRow
                    hover
                    key={event._id}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell>{formatTimestamp(event.timestamp)}</TableCell>
                    <TableCell>
                      <Chip
                        icon={getEventIcon(event.eventType)}
                        label={formatEventType(event.eventType)}
                        size="small"
                        color={getEventColor(event.eventType)}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title={event.path || "/"}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ maxWidth: 150 }}
                        >
                          {formatPath(event.path)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={event.visitorId}>
                        <Typography variant="body2" color="text.secondary">
                          {event.visitorId
                            ? `${event.visitorId.substring(0, 8)}...`
                            : "Unknown"}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={event.sessionId}>
                        <Typography variant="body2" color="text.secondary">
                          {event.sessionId
                            ? `${event.sessionId.substring(0, 8)}...`
                            : "Unknown"}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      {event.eventType === "click" && event.properties && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          noWrap
                          sx={{ maxWidth: 150 }}
                        >
                          {event.properties.text ||
                            event.properties.id ||
                            "Element click"}
                        </Typography>
                      )}
                      {event.eventType === "scroll_depth" &&
                        event.properties && (
                          <Typography variant="body2" color="text.secondary">
                            {event.properties.depth}% scrolled
                          </Typography>
                        )}
                      {event.eventType === "time_on_page" &&
                        event.properties && (
                          <Typography variant="body2" color="text.secondary">
                            {event.properties.seconds}s on page
                          </Typography>
                        )}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDetails(event)}
                        aria-label="event details"
                      >
                        <InfoIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      {/* Event Details Dialog */}
      {selectedEvent && (
        <EventDetailsDialog
          open={detailsDialogOpen}
          onClose={() => setDetailsDialogOpen(false)}
          event={selectedEvent}
        />
      )}
    </Box>
  );
};

export default Events;
