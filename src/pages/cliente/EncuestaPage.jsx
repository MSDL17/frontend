import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Paper, Rating, TextField, Button, CircularProgress, Alert, List, ListItem, ListItemButton, ListItemText, Divider } from '@mui/material';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axiosConfig';

const EncuestaForm = ({ pedido, onSurveySubmit }) => {
    const [calificacionComida, setCalificacionComida] = useState(5);
    const [calificacionServicio, setCalificacionServicio] = useState(5);
    const [comentarios, setComentarios] = useState('');
    const [submitError, setSubmitError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        const encuestaData = {
            pedido: pedido.id,
            calificacion_comida: calificacionComida,
            calificacion_servicio: calificacionServicio,
            comentarios: comentarios,
        };
        try {
            await api.post('/encuestas/', encuestaData);
            onSurveySubmit(pedido.id); // Llama al callback para actualizar la lista
        } catch(err) {
            const errorData = err.response?.data;
            const errorMessage = errorData?.pedido?.[0] || 'Ocurrió un error inesperado.';
            setSubmitError(errorMessage);
        }
    };

    return (
        <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
                Valora tu experiencia con el Pedido #{pedido.id}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
                {pedido.items.map(item => `${item.cantidad}x ${item.plato.nombre}`).join(', ')}
            </Typography>
            <Box component="form" onSubmit={handleSubmit} noValidate>
                <Box sx={{ my: 2 }}>
                    <Typography component="legend">Calidad de la Comida</Typography>
                    <Rating name="calificacion_comida" value={calificacionComida} onChange={(e, val) => setCalificacionComida(val)} />
                </Box>
                <Box sx={{ my: 2 }}>
                    <Typography component="legend">Calidad del Servicio</Typography>
                    <Rating name="calificacion_servicio" value={calificacionServicio} onChange={(e, val) => setCalificacionServicio(val)} />
                </Box>
                <TextField margin="normal" fullWidth multiline rows={4} name="comentarios" label="Comentarios Adicionales (Opcional)" value={comentarios} onChange={(e) => setComentarios(e.target.value)} />
                {submitError && <Alert severity="error">{submitError}</Alert>}
                <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
                    Enviar Opinión
                </Button>
            </Box>
        </Paper>
    );
};


const EncuestaPage = () => {
    const { user: currentUser } = useAuthStore();
    const [pedidosParaEncuestar, setPedidosParaEncuestar] = useState([]);
    const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchSurveyableOrders = useCallback(async () => {
        if (!currentUser) return;
        setLoading(true);
        try {
            // SOLUCIÓN: Pedimos al backend los pedidos del cliente que están completos Y no tienen encuesta
            const response = await api.get(`/pedidos/?cliente=${currentUser.id}&estado__in=ENTREGADO,PAGADO&encuesta__isnull=true&no_pagination=true`);
            setPedidosParaEncuestar(response.data);
            // Si solo hay un pedido pendiente, lo seleccionamos automáticamente
            if (response.data.length === 1) {
                setPedidoSeleccionado(response.data[0]);
            }
        } catch (err) {
            setError("Error al cargar las encuestas pendientes.");
        } finally {
            setLoading(false);
        }
    }, [currentUser]);

    useEffect(() => {
        fetchSurveyableOrders();
    }, [fetchSurveyableOrders]);

    const handleSurveySubmit = (submittedPedidoId) => {
        // Al enviar una encuesta, la quitamos de la lista de pendientes y reseteamos la vista
        setPedidosParaEncuestar(prev => prev.filter(p => p.id !== submittedPedidoId));
        setPedidoSeleccionado(null);
    };

    if (loading) return <CircularProgress />;
    if (error) return <Alert severity="error">{error}</Alert>;

    // Si hay un pedido seleccionado, mostramos el formulario
    if (pedidoSeleccionado) {
        return <EncuestaForm pedido={pedidoSeleccionado} onSurveySubmit={handleSurveySubmit} />;
    }

    // Si hay varios pedidos pendientes, mostramos la lista para elegir
    if (pedidosParaEncuestar.length > 0) {
        return (
            <Paper sx={{p: 2}}>
                <Typography variant="h5" gutterBottom>Encuestas Pendientes</Typography>
                <Typography variant="body1" sx={{mb: 2}}>Por favor, selecciona un pedido para dejar tu opinión.</Typography>
                <List>
                    {pedidosParaEncuestar.map((pedido, index) => (
                        <React.Fragment key={pedido.id}>
                            <ListItemButton onClick={() => setPedidoSeleccionado(pedido)}>
                                <ListItemText 
                                    primary={`Pedido #${pedido.id}`}
                                    secondary={pedido.items.map(item => `${item.cantidad}x ${item.plato.nombre}`).join(', ')}
                                />
                            </ListItemButton>
                            {index < pedidosParaEncuestar.length - 1 && <Divider />}
                        </React.Fragment>
                    ))}
                </List>
            </Paper>
        );
    }

    // Si no hay pedidos pendientes, mostramos el mensaje de agradecimiento
    return (
        <Paper sx={{p:3, textAlign: 'center'}}>
            <Typography variant="h5">¡Gracias!</Typography>
            <Typography>No tienes encuestas pendientes en este momento. Tus comentarios nos ayudan a mejorar.</Typography>
        </Paper>
    );
};

export default EncuestaPage;