import React from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';

const EmptyState = ({
  title = 'No data available',
  description = 'There is no data to display',
  buttonText,
  onButtonClick,
  icon
}) => {
  const theme = useTheme();
  
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        p: 4,
        textAlign: 'center'
      }}
    >
      <Box
        sx={{
          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
          borderRadius: '50%',
          p: 3,
          mb: 3,
          color: 'primary.main'
        }}
      >
        {icon || <LanguageIcon sx={{ fontSize: 64 }} />}
      </Box>
      
      <Typography variant="h5" component="h2" gutterBottom>
        {title}
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mb: 4 }}>
        {description}
      </Typography>
      
      {buttonText && onButtonClick && (
        <Button
          variant="contained"
          size="large"
          onClick={onButtonClick}
        >
          {buttonText}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;