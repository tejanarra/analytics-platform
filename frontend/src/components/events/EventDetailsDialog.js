import React from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Box,
  Chip,
  Divider,
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  TouchApp as TouchAppIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Timer as TimerIcon,
  ViewList as ViewListIcon,
} from "@mui/icons-material";

// Tab Panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`event-tabpanel-${index}`}
      aria-labelledby={`event-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

const EventDetailsDialog = ({ open, onClose, event }) => {
  const [tabValue, setTabValue] = React.useState(0);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Unknown";
    const date = new Date(dateString);
    return date.toLocaleString();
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

  // If no event provided, don't render
  if (!event) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="event-details-title"
    >
      <DialogTitle id="event-details-title">
        Event Details
        <Chip
          icon={getEventIcon(event.eventType)}
          label={formatEventType(event.eventType)}
          size="small"
          color={getEventColor(event.eventType)}
          sx={{ ml: 1 }}
        />
      </DialogTitle>
      <DialogContent dividers>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="event details tabs"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab
            label="Overview"
            id="event-tab-0"
            aria-controls="event-tabpanel-0"
          />
          <Tab
            label="Technical Details"
            id="event-tab-1"
            aria-controls="event-tabpanel-1"
          />
          <Tab
            label="Raw Data"
            id="event-tab-2"
            aria-controls="event-tabpanel-2"
          />
        </Tabs>

        {/* Overview Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Event Summary
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                      Event Type
                    </TableCell>
                    <TableCell>{formatEventType(event.eventType)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Timestamp</TableCell>
                    <TableCell>{formatDate(event.timestamp)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>URL</TableCell>
                    <TableCell>{event.url || "N/A"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Path</TableCell>
                    <TableCell>{event.path || "/"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {/* Event-specific details */}
          {event.eventType === "page_view" && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Page View Details
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                        Title
                      </TableCell>
                      <TableCell>{event.properties?.title || "N/A"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        Referrer
                      </TableCell>
                      <TableCell>
                        {event.properties?.referrer || "Direct"}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {event.eventType === "click" && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Click Details
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                        Element Type
                      </TableCell>
                      <TableCell>
                        {event.properties?.tagName || "N/A"}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        Element ID
                      </TableCell>
                      <TableCell>{event.properties?.id || "N/A"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        Element Classes
                      </TableCell>
                      <TableCell>
                        {event.properties?.classes || "N/A"}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold" }}>
                        Text Content
                      </TableCell>
                      <TableCell>{event.properties?.text || "N/A"}</TableCell>
                    </TableRow>
                    {event.properties?.href && (
                      <TableRow>
                        <TableCell sx={{ fontWeight: "bold" }}>
                          Link Target
                        </TableCell>
                        <TableCell>{event.properties.href}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {event.eventType === "scroll_depth" && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Scroll Depth Details
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                        Scroll Depth
                      </TableCell>
                      <TableCell>{event.properties?.depth}%</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {event.eventType === "time_on_page" && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Time on Page Details
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                        Time on Page
                      </TableCell>
                      <TableCell>{event.properties?.seconds} seconds</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Visitor Information */}
          <Box>
            <Typography variant="h6" gutterBottom>
              Visitor Information
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                      Visitor ID
                    </TableCell>
                    <TableCell>{event.visitorId || "N/A"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      Session ID
                    </TableCell>
                    <TableCell>{event.sessionId || "N/A"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>

        {/* Technical Details Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Device & Browser Information
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                      Device Type
                    </TableCell>
                    <TableCell>{event.deviceType || "Unknown"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Browser</TableCell>
                    <TableCell>{event.browser || "Unknown"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      Operating System
                    </TableCell>
                    <TableCell>{event.os || "Unknown"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      Screen Resolution
                    </TableCell>
                    <TableCell>
                      {event.screenWidth && event.screenHeight
                        ? `${event.screenWidth} × ${event.screenHeight}`
                        : "Unknown"}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Language</TableCell>
                    <TableCell>{event.language || "Unknown"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Location Information
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                      Country
                    </TableCell>
                    <TableCell>{event.country || "Unknown"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Region</TableCell>
                    <TableCell>{event.region || "Unknown"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>City</TableCell>
                    <TableCell>{event.city || "Unknown"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Technical Details
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold", width: "30%" }}>
                      Event ID
                    </TableCell>
                    <TableCell>{event._id || "N/A"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>Site ID</TableCell>
                    <TableCell>{event.siteId || "N/A"}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold" }}>
                      User Agent
                    </TableCell>
                    <TableCell sx={{ wordBreak: "break-all" }}>
                      {event.userAgent || "N/A"}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>

        {/* Raw Data Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ p: 2, bgcolor: "#f5f5f5", borderRadius: 1 }}>
            <Typography
              component="pre"
              sx={{
                fontFamily: "monospace",
                fontSize: "0.875rem",
                overflowX: "auto",
              }}
            >
              {JSON.stringify(event, null, 2)}
            </Typography>
          </Box>
        </TabPanel>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EventDetailsDialog;
