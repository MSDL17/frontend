import React, { useState, useEffect } from 'react';
import { Box, Stepper, Step, StepLabel, Typography, Paper, CircularProgress, Alert } from '@mui/material';
import { usePedidoStore } from '../../store/pedidoStore';
import api from '../../api/axiosConfig';

const steps = ['Recibido', 'En Cocina', 'Listo para Entrega', 'Entregado'];
const statusMap = {
  RECIBIDO: 0,
  EN_COCINA: 1,
  LISTO_PARA_ENTREGA: 2,
  ENTREGADO: 3,
  PAGADO: 4,
};

const EstadoOrdenPage = () => {
  const { activeOrderId } = usePedidoStore();
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPedido = async () => {
      if (!activeOrderId) return;
      setLoading(true);
      try {
        const response = await api.get(`/pedidos/${activeOrderId}/`);
        setPedido(response.data);
      } catch (err) {
        setError('No se pudo encontrar el estado de tu pedido.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPedido();
    // Refrescar cada 10 segundos
    const interval = setInterval(fetchPedido, 10000);
    return () => clearInterval(interval);

  }, [activeOrderId]);
  
  if (!activeOrderId) {
    return <Typography>No tienes ningún pedido activo en este momento. ¡Realiza uno desde la pestaña de Menú!</Typography>;
  }

  if (loading && !pedido) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!pedido) return null;

  const activeStep = statusMap[pedido.estado] ?? -1;

  return (
    <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Estado de tu Pedido #{pedido.id}</Typography>
        <Box sx={{ width: '100%', mt: 4 }}>
            <Stepper activeStep={activeStep} alternativeLabel>
                {steps.map((label) => (
                <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                </Step>
                ))}
            </Stepper>
            {pedido.estado === 'PAGADO' && (
                <Typography variant="h6" color="success.main" align="center" sx={{mt: 3}}>
                    ¡Tu pedido ha sido completado y pagado! Gracias.
                </Typography>
            )}
        </Box>
    </Paper>
  );
};

export default EstadoOrdenPage;