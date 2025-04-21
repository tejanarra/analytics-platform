import React from 'react';
import { useTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend 
} from 'recharts';

// Format date for X-axis
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Custom tooltip
const CustomTooltip = ({ active, payload, label }) => {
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
        <p style={{ margin: 0, fontWeight: 'bold' }}>{formatDate(label)}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} style={{ margin: '5px 0', color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </Box>
    );
  }

  return null;
};

const VisitorsChart = ({ data }) => {
  const theme = useTheme();

  // If no data or empty data array, show placeholder
  if (!data || data.length === 0) {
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

  // Format the data for the chart
  const chartData = data.map(item => ({
    date: item.date,
    'Unique Visitors': item.uniqueVisitors || 0,
    'Sessions': item.uniqueSessions || 0
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={chartData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
        <XAxis 
          dataKey="date" 
          tickFormatter={formatDate} 
          axisLine={false}
          tickLine={false}
          style={{ fontSize: '12px' }}
        />
        <YAxis 
          axisLine={false}
          tickLine={false}
          style={{ fontSize: '12px' }}
          tickFormatter={(value) => value.toLocaleString()}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="Unique Visitors" 
          stroke={theme.palette.success.main} 
          activeDot={{ r: 6 }}
          strokeWidth={2}
        />
        <Line 
          type="monotone" 
          dataKey="Sessions" 
          stroke={theme.palette.info.main} 
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default VisitorsChart;