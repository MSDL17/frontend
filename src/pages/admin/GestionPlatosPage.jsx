import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { Box, Button, Typography, Alert, Chip, Tabs, Tab, CircularProgress, Pagination } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../../components/DataTable';

const CATEGORIAS = ['PLATO_PRINCIPAL', 'ENTRADA', 'BEBIDA', 'POSTRE', 'OTRO'];
const NOMBRES_CATEGORIAS = {
    'PLATO_PRINCIPAL': 'Platos Principales',
    'ENTRADA': 'Entradas',
    'BEBIDA': 'Bebidas',
    'POSTRE': 'Postres',
    'OTRO': 'Otros',
};

const GestionPlatosPage = () => {
    const [platos, setPlatos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tabIndex, setTabIndex] = useState(0);
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageCount, setPageCount] = useState(0);

    const fetchPlatos = async () => {
        try {
            const currentCategory = CATEGORIAS[tabIndex];
            const response = await api.get(`/inventario/platos/?categoria=${currentCategory}&page=${page}`);
            setPlatos(response.data.results);
            setPageCount(Math.ceil(response.data.count / 10));
            setError('');
        } catch (err) {
            setError('No se pudieron cargar los platos para esta categoría.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchPlatos();
    }, [tabIndex, page]);

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este plato?')) {
            try {
                await api.delete(`/inventario/platos/${id}/`);
                if (platos.length === 1 && page > 1) {
                    setPage(page - 1);
                } else {
                    fetchPlatos();
                }
            } catch (err) {
                setError('Error al eliminar el plato.');
            }
        }
    };

    const handleTabChange = (event, newValue) => {
        setTabIndex(newValue);
        setPage(1);
    };

    const handlePageChange = (event, value) => {
        setPage(value);
    };

    const columns = [
        { id: 'nombre', label: 'Nombre del Plato' },
        { id: 'precio', label: 'Precio ($)', render: (row) => parseFloat(row.precio).toFixed(2) },
        
        // La nueva y mejorada columna de disponibilidad
        { id: 'disponibilidad', label: 'Disponibilidad', render: (row) => {
            // Si es una bebida, mostramos su stock individual
            if (row.categoria === 'BEBIDA') {
                const stock = parseFloat(row.cantidad_stock) || 0;
                const minStock = parseFloat(row.stock_minimo) || 0;
                const color = stock <= minStock ? 'error' : 'default';
                return <Chip label={`${stock} ${row.unidad_medida}`} color={color} variant="outlined" size="small" />;
            }
            // Si es un plato con receta
            if (row.receta.length > 0) {
                const stockPlatos = row.disponibilidad_preparacion;
                if (stockPlatos > 0) {
                    return `${stockPlatos} platos`;
                } else {
                    return <Chip label="Falta Ingrediente" color="error" size="small" />;
                }
            }
            // Si no tiene receta ni es bebida
            return 'N/A';
        }},
        
        { id: 'disponible', label: 'Visible en Menú', render: (row) => (
            <Chip label={row.disponible ? 'Sí' : 'No'} color={row.disponible ? 'success' : 'default'} size="small" />
        )},
    ];
    
    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Gestión de Productos, Platos y Recetas</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/admin/inventario/platos/nuevo')}>
                    Agregar Plato o Producto
                </Button>
            </Box>
            
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={tabIndex} onChange={handleTabChange} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile>
                    {CATEGORIAS.map((cat, index) => <Tab key={cat} label={NOMBRES_CATEGORIAS[cat]} value={index} />)}
                </Tabs>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>
            ) : (
                <>
                    <DataTable data={platos} columns={columns} onEdit={(row) => navigate(`/admin/inventario/platos/editar/${row.id}`)} onDelete={handleDelete} />
                    {pageCount > 1 && (
                        <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}>
                            <Pagination count={pageCount} page={page} onChange={handlePageChange} color="primary" />
                        </Box>
                    )}
                </>
            )}
        </Box>
    );
};

export default GestionPlatosPage;