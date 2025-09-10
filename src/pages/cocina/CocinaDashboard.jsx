import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import ColaDeOrdenesPage from './ColaDeOrdenesPage';

const CocinaDashboard = () => {
  return (
    <Layout title="Portal de Cocina">
      <Routes>
        <Route path="ordenes" element={<ColaDeOrdenesPage />} />
        <Route index element={<Navigate to="ordenes" replace />} />
      </Routes>
    </Layout>
  );
};

export default CocinaDashboard;