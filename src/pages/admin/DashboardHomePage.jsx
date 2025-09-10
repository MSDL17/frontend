import React, { useState, useEffect } from 'react';
import api from '../../api/axiosConfig';
import { Grid, CircularProgress, Alert, Box, Typography } from '@mui/material';
import DashboardCard from '../../components/DashboardCard';
import SimpleChart from '../../components/SimpleChart';

import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';
import GroupIcon from '@mui/icons-material/Group';
import WarningIcon from '@mui/icons-material/Warning';

const DashboardHomePage = () => {
  const [kpiData, setKpiData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        //Promise.all para hacer ambas llamadas a la API en paralelo
        const [kpiResponse, chartResponse] = await Promise.all([
          api.get('/admin/dashboard-kpi/'),
          api.get('/admin/sales-by-day/')
        ]);
        
        setKpiData(kpiResponse.data);
        setChartData(chartResponse.data);

      } catch (err) {
        setError('No se pudieron cargar los datos del dashboard. Asegúrese de que el backend esté funcionando.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
        <Typography variant="h4" gutterBottom>Dashboard</Typography>
        <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
                <DashboardCard title="Ventas del Día" value={kpiData.ventas_dia} icon={<MonetizationOnIcon />} color="success.main" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <DashboardCard title="Ventas del Mes" value={kpiData.ventas_mes} icon={<EventAvailableIcon />} color="info.main" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
                <DashboardCard title="Pedidos del Día" value={kpiData.pedidos_dia} icon={<PointOfSaleIcon />} color="warning.main" />
            </Grid>
             <Grid item xs={12} sm={6} md={3}>
                <DashboardCard title="Pedidos del Mes" value={kpiData.pedidos_mes} icon={<PointOfSaleIcon />} color="secondary.main" />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
                <DashboardCard title="Mesas Activas" value={kpiData.mesas_activas} icon={<TableRestaurantIcon />} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
                <DashboardCard title="Mesoneros Activos" value={kpiData.mesoneros_activos} icon={<GroupIcon />} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
                <DashboardCard title="Alertas de Stock Bajo" value={kpiData.alertas_stock} icon={<WarningIcon />} color="error.main" />
            </Grid>
        </Grid>
        
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <SimpleChart data={chartData} loading={loading} />
            </Grid>
        </Grid>

    </Box>
  );
};

export default DashboardHomePage;