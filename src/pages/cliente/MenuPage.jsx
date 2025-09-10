import React, { useState, useEffect, useMemo } from 'react';
import { Grid, Typography, CircularProgress, Alert, Box, Tabs, Tab } from '@mui/material';
import api from '../../api/axiosConfig';
import MenuItemCard from './MenuItemCard';
import PersonalizarPlatoModal from './PersonalizarPlatoModal';
import { useCarritoStore } from '../../store/carritoStore';

const NOMBRES_CATEGORIAS = {
    'ENTRADA': 'Entradas',
    'PLATO_PRINCIPAL': 'Platos Principales',
    'BEBIDA': 'Bebidas',
    'POSTRE': 'Postres',
    'OTRO': 'Otros',
};

const MenuPage = () => {
    const [menu, setMenu] = useState([]); // Se inicializa como array vacío
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tabIndex, setTabIndex] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [platoSeleccionado, setPlatoSeleccionado] = useState(null);
    const addItemToCart = useCarritoStore((state) => state.addItem);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                // SOLUCIÓN 1: Añadimos '?no_pagination=true' para obtener TODOS los platos
                const response = await api.get('/inventario/platos/?no_pagination=true');
                
                // SOLUCIÓN 2: Nos aseguramos de que 'response.data' sea un array.
                // Con el cambio en la API, ahora será un array directamente.
                if (Array.isArray(response.data)) {
                    setMenu(response.data);
                } else {
                    // Fallback por si la paginación no se desactivó, para evitar el crash.
                    setMenu(response.data.results || []);
                }
            } catch (err) {
                setError('No se pudo cargar el menú.');
                console.error(err)
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
    }, []);

    const handleOpenModal = (plato) => {
        setPlatoSeleccionado(plato);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setPlatoSeleccionado(null);
    };

    const menuAgrupado = useMemo(() => {
        // Verificación de seguridad: solo procesar si menu es un array
        if (!Array.isArray(menu) || menu.length === 0) return {};
        
        return menu.reduce((acc, plato) => {
            if (plato.disponible) {
                 (acc[plato.categoria] = acc[plato.categoria] || []).push(plato);
            }
            return acc;
        }, {});
    }, [menu]);

    const categoriasDisponibles = Object.keys(menuAgrupado);
    const platosDeLaCategoriaActual = menuAgrupado[categoriasDisponibles[tabIndex]] || [];

    const handleTabChange = (event, newValue) => {
        if (newValue >= 0 && newValue < categoriasDisponibles.length) {
            setTabIndex(newValue);
        }
    };

    if (loading) return <CircularProgress />;
    if (error) return <Alert severity="error">{error}</Alert>;

    return (
        <div>
            <Typography variant="h4" gutterBottom>Nuestro Menú</Typography>
            
            {categoriasDisponibles.length > 0 ? (
                <>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                        <Tabs value={tabIndex} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
                            {categoriasDisponibles.map(cat => <Tab key={cat} label={NOMBRES_CATEGORIAS[cat] || cat} />)}
                        </Tabs>
                    </Box>

                    <Grid container spacing={3}>
                        {platosDeLaCategoriaActual.map((plato) => (
                            <Grid item key={plato.id} xs={12} sm={6} md={4}>
                                <MenuItemCard plato={plato} onAgregar={handleOpenModal} />
                            </Grid>
                        ))}
                    </Grid>
                </>
            ) : (
                <Typography sx={{mt: 3}}>No hay platos disponibles en el menú en este momento.</Typography>
            )}

            <PersonalizarPlatoModal
                open={modalOpen}
                onClose={handleCloseModal}
                plato={platoSeleccionado}
                onConfirmar={addItemToCart}
            />
        </div>
    );
};

export default MenuPage;