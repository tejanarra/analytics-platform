import React from "react";
import {
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  TouchApp as TouchAppIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Timer as TimerIcon,
  ViewList as ViewListIcon,
} from "@mui/icons-material";

const RecentEventsTable = ({ events }) => {
  // If no events, show placeholder
  if (!events || events.length === 0) {
    return (
      <Box
        sx={{
          p: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "text.secondary",
        }}
      >
        <ViewListIcon sx={{ fontSize: 40, mb: 1 }} />
        <Typography variant="body1">No events recorded yet</Typography>
        <Typography variant="body2">
          Events will appear here as visitors interact with your site
        </Typography>
      </Box>
    );
  }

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
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Format path for display
  const formatPath = (path) => {
    if (!path) return "/";
    return path;
  };

  return (
    <TableContainer sx={{ maxHeight: 400 }}>
      <Table aria-label="recent events table" size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: "bold" }}>Time</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Event</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Page</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Visitor</TableCell>
            <TableCell sx={{ fontWeight: "bold" }}>Details</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {events.map((event, index) => (
            <TableRow key={index} hover>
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
                <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                  {formatPath(event.path)}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {event.visitorId
                    ? event.visitorId.substring(0, 8) + "..."
                    : "Unknown"}
                </Typography>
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
                {event.eventType === "scroll_depth" && event.properties && (
                  <Typography variant="body2" color="text.secondary">
                    {event.properties.depth}% scrolled
                  </Typography>
                )}
                {event.eventType === "time_on_page" && event.properties && (
                  <Typography variant="body2" color="text.secondary">
                    {event.properties.seconds}s on page
                  </Typography>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default RecentEventsTable;
