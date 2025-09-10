import React from 'react';
import { Card, CardContent, Typography, Box, Avatar } from '@mui/material';

const DashboardCard = ({ title, value, icon, color = 'primary.main' }) => {
  return (
    <Card sx={{ display: 'flex', alignItems: 'center', p: 2 }} elevation={3}>
      <Avatar sx={{ bgcolor: color, width: 56, height: 56, mr: 2 }}>
        {icon}
      </Avatar>
      <Box>
        <Typography color="text.secondary" gutterBottom variant="body2">
          {title}
        </Typography>
        <Typography component="p" variant="h5">
          {value}
        </Typography>
      </Box>
    </Card>
  );
};

export default DashboardCard;