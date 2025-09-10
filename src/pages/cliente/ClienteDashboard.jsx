import React from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Box, Tabs, Tab } from '@mui/material';
import Layout from '../../components/Layout';
import { useCarritoStore } from '../../store/carritoStore';

import MenuPage from './MenuPage';
import CarritoPage from './CarritoPage';
import EstadoOrdenPage from './EstadoOrdenPage';
import EncuestaPage from './EncuestaPage';

const ClienteDashboard = () => {
  const location = useLocation();
  const itemCount = useCarritoStore((state) => state.getItemCount());

  // --- SOLUCIÓN: Lógica mejorada para determinar la pestaña activa ---
  // Si la ruta es la base ("/cliente"), le pasamos 'false' a las pestañas para que no seleccionen nada.
  // Si no, usamos la ruta completa. Esto evita el valor inválido y la advertencia.
  const currentTab = location.pathname === '/cliente' ? false : location.pathname;

  return (
    <Layout title="Portal del Cliente">
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} aria-label="pestañas del cliente" centered>
            <Tab label="Menú" value="/cliente/menu" component={Link} to="/cliente/menu" />
            <Tab label={itemCount > 0 ? `Carrito (${itemCount})` : 'Carrito'} value="/cliente/carrito" component={Link} to="/cliente/carrito" />
            <Tab label="Estado de mi Pedido" value="/cliente/estado" component={Link} to="/cliente/estado" />
            <Tab label="Encuesta de Satisfacción" value="/cliente/encuesta" component={Link} to="/cliente/encuesta" />
          </Tabs>
        </Box>
        
        <Box sx={{ p: 3 }}>
            <Routes>
                <Route path="menu" element={<MenuPage />} />
                {/* Usamos useNavigate en el hijo, por lo que no es necesario pasar props aquí */}
                <Route path="carrito" element={<CarritoPage />} />
                <Route path="estado" element={<EstadoOrdenPage />} />
                <Route path="encuesta" element={<EncuestaPage />} />
                {/* Ruta por defecto: redirige a /cliente/menu */}
                <Route index element={<Navigate to="/cliente/menu" replace />} />
            </Routes>
        </Box>
      </Box>
    </Layout>
  );
};

export default ClienteDashboard;