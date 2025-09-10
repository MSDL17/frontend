import React, { useState, useEffect } from 'react';
import { Grid, Typography, Box, Alert, CircularProgress } from '@mui/material';
import api from '../../api/axiosConfig';
import OrdenCocinaCard from './OrdenCocinaCard';

const ColaDeOrdenesPage = () => {
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getTimeAgo = (dateString) => {
    const past = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - past) / 1000);
    let interval = seconds / 60;
    if (interval > 1) { return Math.floor(interval) + " min"; }
    return Math.floor(seconds) + " seg";
  };

  const fetchOrdenes = async () => {
    try {
      const response = await api.get('/pedidos/?estado=EN_COCINA&no_pagination=true');
      const sortedData = response.data.sort((a, b) => new Date(a.fecha_creacion) - new Date(b.fecha_creacion));
      setOrdenes(sortedData);
    } catch (err) {
      setError('No se pudieron cargar las órdenes de la cocina.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdenes();
    const interval = setInterval(fetchOrdenes, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarcarListo = async (pedidoId) => {
    try {
      await api.post(`/pedidos/${pedidoId}/marcar_listo_para_entrega/`);
      setOrdenes(prevOrdenes => prevOrdenes.filter(o => o.id !== pedidoId));
    } catch (err) {
      setError('Error al actualizar el estado del pedido.');
      console.error(err);
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Cola de Órdenes en Cocina</Typography>
      {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}
      <Grid container spacing={3}>
        {ordenes && ordenes.length > 0 ? (
          ordenes.map((orden) => (
            orden && (
              <Grid item xs={12} sm={6} md={4} lg={3} key={orden.id}>
                <OrdenCocinaCard
                  orden={orden}
                  onMarcarListo={handleMarcarListo}
                  timeAgo={getTimeAgo(orden.fecha_creacion)}
                />
              </Grid>
            )
          ))
        ) : (
          <Box sx={{ width: '100%', textAlign: 'center', p: 4 }}>
             <Typography variant="h6" color="text.secondary">¡Buen trabajo! No hay órdenes pendientes.</Typography>
          </Box>
        )}
      </Grid>
    </Box>
  );
};

export default ColaDeOrdenesPage;