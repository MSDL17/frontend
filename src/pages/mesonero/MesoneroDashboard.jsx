import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import MisMesasPage from './MisMesasPage';
import OrdenesListasPage from './OrdenesListasPage';
import TomarPedidoPage from './TomarPedidoPage';

const MesoneroDashboard = () => {
  return (
    <Layout title="Portal de Mesonero">
      <Routes>
        <Route path="mesas" element={<MisMesasPage />} />
        <Route path="ordenes" element={<OrdenesListasPage />} />
        <Route path="tomar-pedido/:mesaId" element={<TomarPedidoPage />} />
        <Route index element={<Navigate to="mesas" replace />} />
      </Routes>
    </Layout>
  );
};

export default MesoneroDashboard;