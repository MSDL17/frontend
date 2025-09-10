import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axiosConfig';
import { Box, Button, Typography, Alert, Chip, Switch, IconButton, CircularProgress, Pagination } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DataTable from '../../components/DataTable';
import UsuarioFormModal from './UsuarioFormModal';
import { useAuthStore } from '../../store/authStore';

const GestionUsuariosPage = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [usuarioAEditar, setUsuarioAEditar] = useState(null);
  
  const { user: currentUser } = useAuthStore();
  
  // Estado para la paginación
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  // --- SOLUCIÓN: Lógica de carga de datos centralizada y optimizada ---
  const fetchUsuarios = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get(`/auth/users/?page=${page}`);
      setUsuarios(response.data.results);
      setPageCount(Math.ceil(response.data.count / 10));
      setError('');
    } catch (err) {
      if (err.response && err.response.status === 404) {
          setError('Esta página no contiene resultados. Volviendo a la primera página.');
          setPage(1);
      } else {
          setError('No se pudieron cargar los usuarios.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  // useEffect ahora simplemente llama a la función de carga cuando 'page' cambia
  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const handleOpenModal = (usuario = null) => { setUsuarioAEditar(usuario); setModalOpen(true); };
  const handleCloseModal = () => { setUsuarioAEditar(null); setModalOpen(false); };

  const handleSaveUsuario = async (formData, id) => {
    const dataToSend = { ...formData };
    if (id && !dataToSend.password) { delete dataToSend.password; }

    try {
      if (id) {
        await api.patch(`/auth/users/${id}/`, dataToSend);
      } else {
        await api.post('/auth/register/', dataToSend);
      }
      handleCloseModal();
      // Si estamos en una página que no es la 1, volvemos a ella.
      // Si no, forzamos la recarga de la página actual.
      if (!id && page !== 1) {
          setPage(1);
      } else {
          await fetchUsuarios();
      }
    } catch (err) {
      setError(err.response?.data?.email?.[0] || 'Ocurrió un error al guardar el usuario.');
    }
  };
  
  const handleToggleActive = async (usuario) => {
    if (currentUser && currentUser.id === usuario.id) {
      alert("No puedes desactivar tu propia cuenta.");
      return;
    }
    try {
      await api.patch(`/auth/users/${usuario.id}/`, { is_active: !usuario.is_active });
      await fetchUsuarios(); // Refrescamos para ver el cambio
    } catch (err) {
      setError('Error al cambiar el estado del usuario.');
    }
  };

  // --- SOLUCIÓN: Lógica de eliminación inteligente ---
  const handleDeleteUsuario = async (userId) => {
    if (currentUser && currentUser.id === userId) {
      alert("No puedes eliminar tu propia cuenta.");
      return;
    }
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario? Esta acción es irreversible.')) {
      try {
        await api.delete(`/auth/users/${userId}/`);
        
        // Si acabamos de eliminar el último usuario de una página que no es la primera...
        if (usuarios.length === 1 && page > 1) {
          setPage(page - 1); // ...vamos a la página anterior.
        } else {
          await fetchUsuarios(); // Si no, solo refrescamos la página actual.
        }
      } catch (err) {
        setError('Ocurrió un error al eliminar el usuario.');
      }
    }
  };

  const columns = [
    { id: 'email', label: 'Email' },
    { id: 'first_name', label: 'Nombre' },
    { id: 'last_name', label: 'Apellido' },
    { id: 'role', label: 'Rol', render: (row) => <Chip label={row.role} size="small" /> },
    { id: 'is_active', label: 'Activo', render: (row) => (
      <Switch checked={row.is_active} onChange={() => handleToggleActive(row)} disabled={currentUser?.id === row.id} color="success" />
    )},
    { id: 'actions', label: 'Acciones', render: (row) => (
      <Box>
        <IconButton onClick={() => handleOpenModal(row)} color="primary"><EditIcon /></IconButton>
        {currentUser?.id !== row.id && (
          <IconButton onClick={() => handleDeleteUsuario(row.id)} color="error"><DeleteIcon /></IconButton>
        )}
      </Box>
    )},
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">Gestión de Usuarios</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>
          Agregar Usuario
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>
      ) : (
        <>
          <DataTable data={usuarios} columns={columns} />
          <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}>
            {pageCount > 1 && (
              <Pagination count={pageCount || 0} page={page} onChange={(e, value) => setPage(value)} color="primary" />
            )}
          </Box>
        </>
      )}

      <UsuarioFormModal open={modalOpen} onClose={handleCloseModal} onSave={handleSaveUsuario} usuario={usuarioAEditar} />
    </Box>
  );
};

export default GestionUsuariosPage;