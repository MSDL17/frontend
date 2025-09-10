import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    Grid, Typography, Box, CircularProgress, Alert, Paper, List, ListItem, ListItemText, 
    Divider, Button, IconButton, TextField, Tabs, Tab 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// Reutilizamos componentes y stores
import api from '../../api/axiosConfig';
import { useAuthStore } from '../../store/authStore';
import { usePedidoTemporalStore } from '../../store/pedidoTemporalStore';
import MenuItemCard from '../cliente/MenuItemCard';
import PersonalizarPlatoModal from '../cliente/PersonalizarPlatoModal';

const NOMBRES_CATEGORIAS = {
    'ENTRADA': 'Entradas',
    'PLATO_PRINCIPAL': 'Platos Principales',
    'BEBIDA': 'Bebidas',
    'POSTRE': 'Postres',
    'OTRO': 'Otros',
};

// Componente interno para el panel de cada pestaña principal
function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (
      <div role="tabpanel" hidden={value !== index} {...other}>
        {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
      </div>
    );
}

const TomarPedidoPage = () => {
    const { mesaId } = useParams();
    const navigate = useNavigate();
    const { items, addItem, removeItem, updateQuantity, getTotal, clearPedido } = usePedidoTemporalStore();

    const [mainTab, setMainTab] = useState(0);
    const [menu, setMenu] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [categoryTab, setCategoryTab] = useState(0);
    const [modalOpen, setModalOpen] = useState(false);
    const [platoSeleccionado, setPlatoSeleccionado] = useState(null);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                // SOLUCIÓN: Añadimos '?no_pagination=true' para obtener TODOS los platos
                const response = await api.get('/inventario/platos/?no_pagination=true');
                
                // Verificamos que la respuesta sea un array para evitar el error
                if (Array.isArray(response.data)) {
                    setMenu(response.data.filter(p => p.disponible));
                } else {
                    setError('La respuesta del menú no tuvo el formato esperado.');
                    setMenu([]);
                }
            } catch (err) {
                setError('No se pudo cargar el menú.');
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
        return () => clearPedido(); // Limpiar el pedido al salir
    }, [clearPedido]);

    const handleOpenModal = (plato) => {
        setPlatoSeleccionado(plato);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setPlatoSeleccionado(null);
    };

    const handleEnviarPedido = async () => {
        if (items.length === 0) return;
        
        // --- SOLUCIÓN: Simplificamos el objeto de datos ---
        // Ya no enviamos 'mesonero: user.id'. El backend lo hará automáticamente.
        const pedidoData = {
            mesa_id: parseInt(mesaId),
            estado: 'EN_COCINA',
            items: items.map(item => ({
                plato_id: item.plato.id,
                cantidad: item.cantidad,
                notas: item.notas,
            })),
        };

        try {
            await api.post('/pedidos/', pedidoData);
            alert('¡Pedido enviado a cocina!');
            clearPedido();
            navigate('/mesonero/mesas');
        } catch(err) {
            setError("Error al enviar el pedido.");
            console.error(err.response?.data || err.message)
        }
    };

    const menuAgrupado = useMemo(() => {
        // Añadida una capa extra de seguridad
        if (!Array.isArray(menu)) return {};
        return menu.reduce((acc, plato) => {
            (acc[plato.categoria] = acc[plato.categoria] || []).push(plato);
            return acc;
        }, {});
    }, [menu]);

    const categoriasDisponibles = Object.keys(menuAgrupado);
    const platosDeLaCategoriaActual = menuAgrupado[categoriasDisponibles[categoryTab]] || [];

    if (loading) return <CircularProgress />;

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <IconButton onClick={() => navigate('/mesonero/mesas')} sx={{ mr: 1 }}>
                    <ArrowBackIcon />
                </IconButton>
                <Typography variant="h4">Tomar Pedido para Mesa #{mesaId}</Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={mainTab} onChange={(e, newValue) => setMainTab(newValue)} centered>
                    <Tab label="Menú" />
                    <Tab label={`Pedido Actual (${items.length})`} />
                </Tabs>
            </Box>

            {/* Panel de la Pestaña "Menú" */}
            <TabPanel value={mainTab} index={0}>
                {categoriasDisponibles.length > 0 ? (
                    <>
                        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                            <Tabs value={categoryTab} onChange={(e, newVal) => setCategoryTab(newVal)} variant="scrollable" scrollButtons="auto">
                                {categoriasDisponibles.map(cat => <Tab key={cat} label={NOMBRES_CATEGORIAS[cat] || cat} />)}
                            </Tabs>
                        </Box>
                        <Grid container spacing={2}>
                            {platosDeLaCategoriaActual.map(plato => (
                                <Grid item key={plato.id} xs={12} sm={6} md={4} lg={3}>
                                    <MenuItemCard plato={plato} onAgregar={handleOpenModal} />
                                </Grid>
                            ))}
                        </Grid>
                    </>
                ) : (
                    <Typography>No hay platos en el menú.</Typography>
                )}
            </TabPanel>

            {/* Panel de la Pestaña "Pedido Actual" */}
            <TabPanel value={mainTab} index={1}>
                <Paper elevation={3} sx={{ p: 2 }}>
                    {items.length === 0 ? (
                        <Typography color="text.secondary">Aún no has agregado productos al pedido.</Typography>
                    ) : (
                        <List>
                            {items.map(item => (
                                <React.Fragment key={`${item.plato.id}-${item.notas}`}>
                                    <ListItem
                                        secondaryAction={
                                            <IconButton edge="end" onClick={() => removeItem(item.plato.id, item.notas)}>
                                                <DeleteIcon color="error" />
                                            </IconButton>
                                        }
                                        sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                                    >
                                        <ListItemText 
                                            primaryTypographyProps={{fontWeight: 'bold'}}
                                            primary={item.plato.nombre}
                                            secondary={item.notas || 'Sin personalización'}
                                        />
                                        
                                        {/* === SOLUCIÓN: CAMPO DE NÚMERO PARA EDITAR CANTIDAD === */}
                                        <TextField
                                            type="number"
                                            size="small"
                                            value={item.cantidad}
                                            onChange={(e) => {
                                                const newQuantity = parseInt(e.target.value, 10);
                                                // Prevenir NaN si el campo se vacía
                                                if (!isNaN(newQuantity)) {
                                                    updateQuantity(item.plato.id, item.notas, newQuantity);
                                                }
                                            }}
                                            inputProps={{ min: 1, style: { width: 60, textAlign: 'center' } }}
                                            sx={{ minWidth: 70 }}
                                        />

                                        <Typography sx={{ fontWeight: 'bold', minWidth: 80, textAlign: 'right' }}>
                                            ${(item.plato.precio * item.cantidad).toFixed(2)}
                                        </Typography>
                                    </ListItem>
                                    <Divider />
                                </React.Fragment>
                            ))}
                        </List>
                    )}
                    <Box sx={{ mt: 3, textAlign: 'right' }}>
                        <Typography variant="h5">Total: ${getTotal().toFixed(2)}</Typography>
                    </Box>
                    <Button 
                        fullWidth 
                        variant="contained" 
                        color="success" 
                        sx={{ mt: 2, p: 1.5, fontSize: '1.1rem' }} 
                        disabled={items.length === 0}
                        onClick={handleEnviarPedido}
                    >
                        Enviar Pedido a Cocina
                    </Button>
                </Paper>
            </TabPanel>
            
<PersonalizarPlatoModal
                open={modalOpen}
                onClose={handleCloseModal}
                plato={platoSeleccionado}
                onConfirmar={addItem}
            />
        </Box>
    );
};

export default TomarPedidoPage;