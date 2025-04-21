import React from 'react';
import { useTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
import { 
  AreaChart, 
  Area, 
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

const PageViewsChart = ({ data }) => {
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
    'Page Views': item.pageViews || 0,
    'Visitors': item.uniqueVisitors || 0
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={chartData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8} />
            <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={theme.palette.secondary.main} stopOpacity={0.8} />
            <stop offset="95%" stopColor={theme.palette.secondary.main} stopOpacity={0} />
          </linearGradient>
        </defs>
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
        <Area 
          type="monotone" 
          dataKey="Page Views" 
          stroke={theme.palette.primary.main} 
          fillOpacity={1}
          fill="url(#colorViews)" 
          activeDot={{ r: 6 }}
        />
        <Area 
          type="monotone" 
          dataKey="Visitors" 
          stroke={theme.palette.secondary.main} 
          fillOpacity={1}
          fill="url(#colorVisitors)" 
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default PageViewsChart;