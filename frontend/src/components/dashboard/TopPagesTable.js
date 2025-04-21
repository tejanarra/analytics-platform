import React from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  LinearProgress
} from '@mui/material';

const TopPagesTable = ({ data, limit = 10 }) => {
  // If no data or empty data array, show placeholder
  if (!data || data.length === 0) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'text.secondary',
          p: 3
        }}
      >
        <Typography variant="body1">No page data available</Typography>
      </Box>
    );
  }

  // Limit data to specified number of items
  const displayData = data.slice(0, limit);
  
  // Calculate max views for progress bars
  const maxViews = Math.max(...displayData.map(page => page.views || page.count || 0));

  return (
    <TableContainer>
      <Table aria-label="top pages table" size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold' }}>Page</TableCell>
            <TableCell sx={{ fontWeight: 'bold' }}>Views</TableCell>
            <TableCell sx={{ fontWeight: 'bold' }} align="right">Distribution</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {displayData.map((page, index) => {
            // Get page views (handle different data structures)
            const views = page.views || page.count || 0;
            
            // Calculate percentage for progress bar
            const percentage = maxViews > 0 ? (views / maxViews) * 100 : 0;
            
            return (
              <TableRow key={index} hover>
                <TableCell>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 250 }}>
                    {page.path || '/'}
                  </Typography>
                </TableCell>
                <TableCell>{views.toLocaleString()}</TableCell>
                <TableCell align="right" width="30%">
                  <LinearProgress
                    variant="determinate"
                    value={percentage}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: 'rgba(0, 0, 0, 0.1)'
                    }}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TopPagesTable;