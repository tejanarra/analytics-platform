import React from 'react';
import { useTheme } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { 
  DesktopMac as DesktopIcon, 
  PhoneAndroid as PhoneIcon, 
  Tablet as TabletIcon 
} from '@mui/icons-material';

// Custom renderer for the legend
const renderLegend = (props) => {
  const { payload } = props;
  
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 2, mt: 2 }}>
      {payload.map((entry, index) => (
        <Box
          key={`item-${index}`}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: entry.color
            }}
          />
          <Typography variant="body2" color="text.secondary">
            {entry.value}: {entry.payload.value}%
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

// Custom tooltip
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <Box
        sx={{
          backgroundColor: 'background.paper',
          p: 1.5,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          boxShadow: 1
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          {payload[0].name}
        </Typography>
        <Typography variant="body2" sx={{ color: payload[0].color }}>
          {payload[0].value}%
        </Typography>
      </Box>
    );
  }

  return null;
};

const DeviceBreakdown = ({ data }) => {
  const theme = useTheme();
  
  // If no data, show placeholder
  if (!data) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'text.secondary'
        }}
      >
        No data available
      </Box>
    );
  }
  
  // Calculate total devices
  const total = data.desktop + data.mobile + data.tablet;
  
  // No data case
  if (total === 0) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'text.secondary',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', gap: 2 }}>
          <DesktopIcon fontSize="large" />
          <PhoneIcon fontSize="large" />
          <TabletIcon fontSize="large" />
        </Box>
        <Typography variant="body1">No device data available</Typography>
      </Box>
    );
  }
  
  // Format data for pie chart
  const chartData = [
    {
      name: 'Desktop',
      value: Math.round((data.desktop / total) * 100),
      icon: <DesktopIcon />
    },
    {
      name: 'Mobile',
      value: Math.round((data.mobile / total) * 100),
      icon: <PhoneIcon />
    },
    {
      name: 'Tablet',
      value: Math.round((data.tablet / total) * 100),
      icon: <TabletIcon />
    }
  ].filter(item => item.value > 0); // Remove zero values
  
  // Chart colors
  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main
  ];
  
  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="80%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            innerRadius={40}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={renderLegend} />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Device Icons with Percentages */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mt: 0 }}>
        {chartData.map((device, index) => (
          <Box
            key={device.name}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              color: COLORS[index % COLORS.length]
            }}
          >
            {device.icon}
            <Typography variant="caption" sx={{ fontWeight: 'bold', mt: 0.5 }}>
              {device.value}%
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default DeviceBreakdown;