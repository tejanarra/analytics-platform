import React, { useState, useEffect } from "react";
import { Box, Typography, useTheme } from "@mui/material";

const LiveVisitorsMap = ({ activeVisitors = 0 }) => {
  const theme = useTheme();
  const [dots, setDots] = useState([]);

  // Generate random dots for the map based on activeVisitors count
  useEffect(() => {
    const generateDots = () => {
      const newDots = [];
      const count = Math.min(activeVisitors, 50); // Limit to 50 dots for performance

      for (let i = 0; i < count; i++) {
        // Random position within the container
        const x = Math.random() * (100 - 10) + 5; // 5-95% (avoid edges)
        const y = Math.random() * (100 - 10) + 5; // 5-95% (avoid edges)

        // Random size for the dot
        const size = Math.random() * (8 - 3) + 3; // 3-8px

        // Random color (primary, secondary, or success)
        const colors = [
          theme.palette.primary.main,
          theme.palette.secondary.main,
          theme.palette.success.main,
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        // Random pulse animation delay
        const delay = Math.random() * 5;

        newDots.push({ x, y, size, color, delay });
      }

      setDots(newDots);
    };

    generateDots();

    // Update dots periodically
    const interval = setInterval(generateDots, 5000);

    return () => clearInterval(interval);
  }, [activeVisitors, theme]);

  return (
    <Box
      sx={{
        height: "100%",
        width: "100%",
        position: "relative",
        backgroundColor:
          theme.palette.mode === "dark"
            ? "rgba(0, 0, 0, 0.05)"
            : "rgba(0, 0, 0, 0.02)",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      {/* World map outline (simplified SVG) */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1000 500"
        style={{ position: "absolute", top: 0, left: 0, opacity: 0.15 }}
      >
        <path
          d="M473.5,176.9c-13.3,0.9-26.4-1.8-39.4-4.6c-11.5-2.5-23.5-4.5-35.3-2.8c-5.7,0.8-11.3,2.4-17,3.4 c-6.8,1.2-13.9,1.6-20.1,4.8c-8.4,4.3-13.9,13-17.8,21.8c-3.9,8.8-6.7,18.4-12.1,26.2c-7.1,10.1-19.1,16.5-31.5,17.6 c-14.2,1.3-28.4-3.5-42.2-7.9c-13.7-4.4-28.2-8.3-42.1-4.3c-4.5,1.3-8.7,3.6-12.6,6.2c-9.5,6.5-17.7,15.3-21.4,26.4 c-1.9,5.7-2.6,11.8-2.6,17.8c0.1,6,0.7,12,1.1,18c0.6,10-0.4,20.1-3,29.7c-2.5,9.6-6.8,18.8-13.2,26.3 c-14.6,17.1-38.1,24.6-59.7,20.2c-10.5-2.1-20.2-6.8-30.2-10.7c-14.6-5.7-29.8-10.4-45.5-11.7c-11.5-1-24,0.2-32.7,8.2 c-10.1,9.2-13.2,25.6-6.6,37.8c5.3,9.8,15.6,16.2,26.5,19.5c12.1,3.7,25.4,3.6,37.1,8.9c19.5,8.9,28.7,33.3,24.9,54.2 c-3.8,20.9-17.6,39.2-35.5,51c-5.6,3.7-11.7,6.8-17.1,10.7c-5.4,3.9-10.3,8.9-12.5,15.2c-2.4,7.2-1.1,15.1,0.2,22.5 c2.1,11.9,4.1,24.1,9.5,34.9c5.4,10.8,14.6,20.1,26.3,24c13.1,4.3,27.9,2.2,40.5-3.6c12.5-5.8,23.3-14.6,35.2-21.5 c18.9-11,40.7-16.5,62.5-15.5c21.8,0.9,42.9,8.2,61.6,19.5c19.8,12,37.4,27.8,58.3,35.9c21,8.1,45.7,7.4,63.7-7 c9.2-7.4,16-17.4,23.7-26.4c13.1-15.3,29.7-27.5,48.6-34.5c19.7-7.3,41.7-8.8,61.6-2.7c22.6,6.9,41.7,23.5,50.7,45.5 c9,22,7.9,47.7-2.8,68.7c-10.7,21-31.2,36.1-54.2,40.5c-11.5,2.2-23.4,1.9-35.1,0.2c-11.7-1.8-23.4-4.9-35.1-3.9 c-23.5,2-41.4,23.4-62.1,35.4c-29.8,17.2-67.8,16.4-97.6-1.2c-22.9-13.4-41.7-33.6-65.3-45.6c-31.2-15.9-69.1-15.4-100,1.4 c-8.4,4.6-16.3,10.1-24.7,14.7c-12.4,6.9-26.1,12-40.4,12.7c-14.2,0.8-28.8-3.3-39.3-12.8c-6.7-6-11.7-13.7-18.9-19.3 c-10.6-8.1-24.8-10.1-37.7-6.8c-12.9,3.3-24.2,11.7-32.1,22.6c-8,10.9-13,24-16.5,37.1c-7.7,29.1-9.1,60.8-26.6,85.3 c-11.9,16.6-29.7,28.2-49.4,33.1c-19.7,4.9-40.5,3.2-60.4-1.3c-35.9-8.2-70.2-26.2-93.7-54.8c-12.5-15.2-21.3-33.2-26.2-52.2 c-4.9-19-6-39.4-1.3-58.3c3.4-13.5,9.6-26.4,18-37.3c8.4-10.9,19.2-20,28.1-30.6c16.9-20,25.1-46.7,22.7-72.7 c-2.4-26-15.5-50.7-35.6-67.2c-16.7-13.8-37.6-21.7-51.4-38.5c-13.8-16.9-18.4-42.2-6.3-60.8c7.2-11.1,19-18.8,31.7-22.9 c12.7-4.1,26.3-5,39.3-7.5c29.9-5.7,57.2-23.2,72.4-50.1c15.2-26.9,17.9-61.3,5.9-90.4c-3.2-7.8-7.3-15.2-10.2-23.1 c-2.9-7.9-4.8-16.5-3.3-24.9c3.3-18.8,23.3-32.1,42.6-32.4c19.3-0.3,37.1,12.1,47.6,28.5c10.5,16.4,14.8,36.2,18.6,55.4 c3.8,19.2,7.4,38.7,16.8,55.9c9.4,17.2,25.5,31.2,44.5,35.3c11.6,2.5,23.8,1.5,35.4,4.2c11.6,2.7,22.6,9.8,27.3,20.8 c4.6,10.7,2.1,23.5-4.2,33.2c-6.4,9.7-16.1,16.9-26.6,21.7c-10.5,4.8-21.8,7.6-33.1,9.6c-22.2,4-45,5.3-66.6,12.3 c-21.6,7-42.8,20.7-52.2,41.1c-4,8.6-5.9,18.2-6.5,27.8c-0.6,9.6-0.1,19.3,0.7,28.9c1.4,16.3,4.2,33.5,14.8,46 c10.5,12.5,27.3,18,43.7,18.5c16.4,0.5,32.7-3.8,48.9-6.6c14.9-2.5,30.1-3.5,45-1.2c14.9,2.3,29.4,7.9,41.1,17.3 c19.1,15.2,30.1,38.8,45.1,58.3c9.4,12.3,20.5,23.6,34.2,30.6c13.7,7,29.8,9.4,44.7,6.3c17-3.5,31.8-13.8,42.9-27 s18.3-29.2,22.5-45.7c4.3-16.5,6-33.9,10.5-50.4c3.4-12.6,8.4-24.8,15.6-35.6c8.5-12.7,20.2-23.1,33.8-29.7 c13.5-6.6,28.9-9.1,43.9-8.8c21.6,0.4,42.8,7.1,62.3,16.9c16.7,8.3,32.5,18.9,50.1,24.4c17.6,5.5,37.6,5.8,53.1-4.9 c15.8-10.9,22.9-31.6,20.3-50.7c-2.5-19.1-13.7-36.5-29.1-47.8c-10.1-7.5-21.8-12.4-33.5-17.1c-11.7-4.6-23.5-9.1-34.6-15.1 c-9.7-5.3-18.7-11.7-25.9-19.9c-7.2-8.2-12.6-18-14.6-28.7c-2.2-11.4-0.1-23.2,2.1-34.6c1.8-9.3,3.7-18.9,2.3-28.2 c-1.4-9.4-6.6-18.4-14.9-22.9c-4.8-2.6-10.2-3.6-15.6-4.6C547.3,172.3,510.7,175.1,473.5,176.9z"
          fill={theme.palette.text.primary}
        />
      </svg>

      {/* Visitor dots */}
      {dots.map((dot, index) => (
        <Box
          key={index}
          sx={{
            position: "absolute",
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            borderRadius: "50%",
            backgroundColor: dot.color,
            boxShadow: `0 0 10px ${dot.color}`,
            animation: "pulse 2s infinite",
            animationDelay: `${dot.delay}s`,
            "@keyframes pulse": {
              "0%": {
                transform: "scale(1)",
                opacity: 0.7,
              },
              "50%": {
                transform: "scale(1.5)",
                opacity: 1,
              },
              "100%": {
                transform: "scale(1)",
                opacity: 0.7,
              },
            },
          }}
        />
      ))}

      {/* Active visitor count */}
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: theme.palette.background.paper,
          borderRadius: 2,
          padding: 2,
          boxShadow: 2,
          textAlign: "center",
          minWidth: 120,
        }}
      >
        <Typography
          variant="h4"
          component="div"
          sx={{ fontWeight: "bold", color: theme.palette.primary.main }}
        >
          {activeVisitors}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Active Visitors
        </Typography>
      </Box>
    </Box>
  );
};

export default LiveVisitorsMap;
