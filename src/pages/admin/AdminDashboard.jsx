import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { Typography } from '@mui/material';

import DashboardHomePage from './DashboardHomePage';
import GestionMesasPage from './GestionMesasPage';
import InventarioRootPage from './InventarioRootPage';
import GestionUsuariosPage from './GestionUsuariosPage';
import CrmPage from './CrmPage';

const AdminDashboard = () => {
  return (
    <Layout title="Panel de Administrador">
      <Routes>
        <Route path="dashboard" element={<DashboardHomePage />} />
        <Route path="usuarios" element={<GestionUsuariosPage />} />
        <Route path="mesas" element={<GestionMesasPage />} />
        <Route path="inventario/*" element={<InventarioRootPage />} />
        <Route path="crm" element={<CrmPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Routes>
    </Layout>
  );
};

export default AdminDashboard;