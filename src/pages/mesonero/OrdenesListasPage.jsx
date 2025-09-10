import React, { useState, useEffect } from 'react';
import api from '../../api/axiosConfig';
import { List, ListItem, ListItemText, Typography, Paper, Box, Alert, CircularProgress, Divider, Chip } from '@mui/material';
import { useAuthStore } from '../../store/authStore';

// Iconos para los estados
import SoupKitchenIcon from '@mui/icons-material/SoupKitchen';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';

const OrdenesListasPage = () => {
    const [ordenes, setOrdenes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user: currentUser } = useAuthStore();

    // La función para cargar los datos no cambia
    const fetchActiveOrders = async () => {
        if (!currentUser) return;
        try {
            const response = await api.get(`/pedidos/?mesonero=${currentUser.id}&estado__in=EN_COCINA,LISTO_PARA_ENTREGA&no_pagination=true`);
            setOrdenes(response.data);
            setError(null); // Limpiar errores si la petición es exitosa
        } catch (err) {
            setError('No se pudieron cargar las órdenes activas.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // --- SOLUCIÓN: Reemplazamos la lógica de WebSocket con Polling (setInterval) ---
    useEffect(() => {
        // Cargar los datos la primera vez que el componente se monta
        fetchActiveOrders();

        // Establecer un intervalo para refrescar los datos cada 15 segundos
        const intervalId = setInterval(() => {
            fetchActiveOrders();
        }, 15000); // 15000 milisegundos = 15 segundos

        // Muy importante: Limpiar el intervalo cuando el componente se desmonte.
        // Esto previene fugas de memoria y peticiones innecesarias.
        return () => clearInterval(intervalId);
    }, [currentUser]); // Se vuelve a ejecutar si el usuario cambia

    const handleMarcarEntregado = async (pedidoId) => {
        try {
            await api.post(`/pedidos/${pedidoId}/marcar_entregado/`);
            // Actualización optimista: removemos la orden de la UI inmediatamente para una mejor UX
            setOrdenes(prev => prev.filter(o => o.id !== pedidoId));
        } catch (err) {
            setError('Error al marcar el pedido como entregado.');
            console.error(err);
        }
    };
    
    // Componente interno para mostrar el Chip de estado (sin cambios)
    const StatusChip = ({ orden }) => {
        if (orden.estado === 'EN_COCINA') {
            return <Chip icon={<SoupKitchenIcon />} label="En Cocina" color="warning" />;
        }
        if (orden.estado === 'LISTO_PARA_ENTREGA') {
            return (
                <Chip
                    icon={<DeliveryDiningIcon />}
                    label="Entregar Pedido"
                    color="success"
                    onClick={() => handleMarcarEntregado(orden.id)}
                    sx={{ cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
                />
            );
        }
        return null;
    };

    // El JSX para renderizar la página no necesita cambios
    if (loading && ordenes.length === 0) return <CircularProgress />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Monitor de Pedidos Activos
            </Typography>
            {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}
            <Paper elevation={3}>
                <List>
                    {ordenes.length > 0 ? (
                        ordenes.map((orden, index) => (
                            <React.Fragment key={orden.id}>
                                <ListItem secondaryAction={<StatusChip orden={orden} />}>
                                    <ListItemText
                                        primary={`Mesa #${orden.mesa.numero_mesa} - Pedido #${orden.id}`}
                                        secondary={orden.items.map(item => `${item.cantidad}x ${item.plato.nombre}`).join(', ')}
                                    />
                                </ListItem>
                                {index < ordenes.length - 1 && <Divider />}
                            </React.Fragment>
                        ))
                    ) : (
                        <ListItem>
                            <ListItemText primary="No tienes pedidos activos en este momento." />
                        </ListItem>
                    )}
                </List>
            </Paper>
        </Box>
    );
};

export default OrdenesListasPage;