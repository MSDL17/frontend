import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import ProcesarPagosPage from './ProcesarPagosPage';

const CajaDashboard = () => {
  return (
    <Layout title="Portal de Caja">
      <Routes>
        <Route path="pagos" element={<ProcesarPagosPage />} />
        <Route index element={<Navigate to="pagos" replace />} />
      </Routes>
    </Layout>
  );
};

export default CajaDashboard;