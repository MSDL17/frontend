import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Paper, Typography, Box, CircularProgress } from '@mui/material';

const SimpleChart = ({ data, loading }) => {
  return (
    <Paper sx={{ p: 2, mt: 4 }} elevation={3}>
        <Typography variant="h6" gutterBottom>
            Ventas de los Últimos 7 Días
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress />
                </Box>
            ) : (
                <BarChart
                    data={data}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                    <Legend />
                    <Bar dataKey="ventas" fill="#1976d2" name="Ventas ($)" />
                </BarChart>
            )}
        </ResponsiveContainer>
    </Paper>
  );
};

export default SimpleChart;