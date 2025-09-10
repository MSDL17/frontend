import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Box, Tabs, Tab } from '@mui/material';
import GestionIngredientesPage from './GestionIngredientesPage';
import GestionPlatosPage from './GestionPlatosPage';
import PlatoFormPage from './PlatoFormPage';

const InventarioRootPage = () => {
    const location = useLocation();
    const currentTab = location.pathname.includes('/platos') ? '/admin/inventario/platos' : '/admin/inventario/ingredientes';

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={currentTab}>
                    <Tab label="Ingredientes" value="/admin/inventario/ingredientes" component={Link} to="ingredientes" />
                    <Tab label="Productos, Platos y Recetas" value="/admin/inventario/platos" component={Link} to="platos" />
                </Tabs>
            </Box>
            <Box sx={{ pt: 2 }}>
                <Routes>
                    <Route path="ingredientes" element={<GestionIngredientesPage />} />
                    <Route path="platos" element={<GestionPlatosPage />} />
                    <Route path="platos/nuevo" element={<PlatoFormPage />} />
                    <Route path="platos/editar/:id" element={<PlatoFormPage />} />
                </Routes>
            </Box>
        </Box>
    );
};

export default InventarioRootPage;