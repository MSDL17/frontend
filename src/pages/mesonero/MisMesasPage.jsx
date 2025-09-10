import React, { useState, useEffect } from 'react';
import { Grid, Typography, Box, Alert, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { useAuthStore } from '../../store/authStore';
import MesaCard from './MesaCard';

const MisMesasPage = () => {
  const [mesas, setMesas] = useState([]);
  const [pedidos, setPedidos] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [mesasResponse, pedidosResponse] = await Promise.all([
            // SOLUCIÓN: Añadimos '&no_pagination=true' a las peticiones
            api.get('/mesas/?no_pagination=true'),
            api.get('/pedidos/?estado__in=PENDIENTE,RECIBIDO,EN_COCINA,LISTO_PARA_ENTREGA,ENTREGADO&no_pagination=true')
        ]);
        
        // Ahora 'mesasResponse.data' es un array, como antes
        const mesasAsignadas = mesasResponse.data.filter(
          (mesa) => mesa.mesonero_asignado && mesa.mesonero_asignado.id === user.id
        );
        setMesas(mesasAsignadas);

        // 'pedidosResponse.data' también es un array
        const pedidosPorMesa = pedidosResponse.data.reduce((acc, pedido) => {
            acc[pedido.mesa.id] = pedido;
            return acc;
        }, {});
        setPedidos(pedidosPorMesa);

      } catch (err) {
        setError('No se pudieron cargar los datos de las mesas.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user.id]);

  const handleCrearPedido = (mesaId) => {
    navigate(`/mesonero/tomar-pedido/${mesaId}`);
  };

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Mis Mesas Asignadas</Typography>
      <Grid container spacing={3}>
        {mesas.length > 0 ? (
          mesas.map((mesa) => (
            <Grid item xs={12} sm={6} md={4} key={mesa.id}>
              <MesaCard 
                mesa={mesa} 
                pedido={pedidos[mesa.id]}
                onCrearPedido={handleCrearPedido}
              />
            </Grid>
          ))
        ) : (
          <Typography sx={{ p: 3 }}>No tienes mesas asignadas en este momento.</Typography>
        )}
      </Grid>
    </Box>
  );
};

export default MisMesasPage;