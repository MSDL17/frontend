import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import PrivateRoute from './auth/PrivateRoute';

// Páginas
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import MesoneroDashboard from './pages/mesonero/MesoneroDashboard';
import CajaDashboard from './pages/caja/CajaDashboard';
import CocinaDashboard from './pages/cocina/CocinaDashboard';
import ClienteDashboard from './pages/cliente/ClienteDashboard';
import NotFoundPage from './pages/NotFoundPage';

// Componente para redirigir al dashboard correcto después del login
const DashboardRedirect = () => {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" />;
  }

  switch (user.role) {
    case 'ADMIN':
      return <Navigate to="/admin" />;
    case 'MESONERO':
      return <Navigate to="/mesonero" />;
    case 'CAJA':
      return <Navigate to="/caja" />;
    case 'COCINA':
      return <Navigate to="/cocina" />;
    case 'CLIENTE':
      return <Navigate to="/cliente" />;
    default:
      // Si el rol no es reconocido, desloguear y mandar a login
      useAuthStore.getState().logout();
      return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      {/* Ruta raíz redirige al dashboard correspondiente si está logueado, o a login si no */}
      <Route path="/" element={<DashboardRedirect />} />

      {/* Rutas Protegidas por Rol */}
      <Route path="/admin/*" element={<PrivateRoute role="ADMIN"><AdminDashboard /></PrivateRoute>} />
      <Route path="/mesonero/*" element={<PrivateRoute role="MESONERO"><MesoneroDashboard /></PrivateRoute>} />
      <Route path="/caja/*" element={<PrivateRoute role="CAJA"><CajaDashboard /></PrivateRoute>} />
      <Route path="/cocina/*" element={<PrivateRoute role="COCINA"><CocinaDashboard /></PrivateRoute>} />
      <Route path="/cliente/*" element={<PrivateRoute role="CLIENTE"><ClienteDashboard /></PrivateRoute>} />
      
      {/* Ruta para páginas no encontradas */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;