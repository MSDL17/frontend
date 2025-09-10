import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axiosConfig';
import { Box, Button, Typography, Alert, Chip, CircularProgress, Pagination } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../../components/DataTable';
import MesaFormModal from './MesaFormModal';

const GestionMesasPage = () => {
  const [mesas, setMesas] = useState([]);
  const [mesoneros, setMesoneros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [mesaAEditar, setMesaAEditar] = useState(null);
  
  // Estado para paginación
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  // --- SOLUCIÓN: Añadimos un "disparador" para recargar los datos ---
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  // useEffect ahora carga todos los datos necesarios y depende de 'page' y 'refetchTrigger'
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [mesasRes, mesonerosRes] = await Promise.all([
          api.get(`/mesas/?page=${page}`),
          api.get('/auth/users/?no_pagination=true&role=MESONERO')
        ]);
        
        setMesas(mesasRes.data.results);
        setPageCount(Math.ceil(mesasRes.data.count / 10));
        setMesoneros(mesonerosRes.data);
      } catch (err) {
        if (err.response && err.response.status === 404 && page > 1) {
            setPage(p => p - 1); // Retrocede si la página ya no existe
        } else {
            setError('No se pudieron cargar los datos.');
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, refetchTrigger]); // Se ejecuta si cambia la página O si forzamos una recarga

  const handleOpenModal = (mesa = null) => { setMesaAEditar(mesa); setModalOpen(true); };
  const handleCloseModal = () => { setMesaAEditar(null); setModalOpen(false); };

  const handleSaveMesa = async (formData, id) => {
    const dataToSend = {
        ...formData,
        numero_mesa: parseInt(formData.numero_mesa, 10),
        capacidad: parseInt(formData.capacidad, 10),
        mesonero_asignado_id: formData.mesonero_asignado_id ? parseInt(formData.mesonero_asignado_id, 10) : null,
    };
    try {
      if (id) {
        await api.patch(`/mesas/${id}/`, dataToSend);
      } else {
        await api.post('/mesas/', dataToSend);
      }
      handleCloseModal();
      // --- SOLUCIÓN: En lugar de llamar a fetch, disparamos el useEffect ---
      setRefetchTrigger(count => count + 1);
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = "Ocurrió un error inesperado al guardar la mesa.";
      if (errorData) {
          const firstErrorKey = Object.keys(errorData)[0];
          errorMessage = `Error en el campo '${firstErrorKey}': ${errorData[firstErrorKey][0]}`;
      }
      setError(errorMessage);
    }
  };

  const handleDeleteMesa = async (mesaParaEliminar) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar la Mesa #${mesaParaEliminar.numero_mesa}?`)) {
      try {
        await api.delete(`/mesas/${mesaParaEliminar.id}/`);
        // --- SOLUCIÓN: Disparamos el useEffect para recargar los datos ---
        // Si borramos el último item de una página, la lógica del useEffect se encargará de retroceder.
        setRefetchTrigger(count => count + 1);
      } catch (err) {
        setError('Ocurrió un error al eliminar la mesa.');
      }
    }
  };
  
  const columns = [
    { id: 'numero_mesa', label: 'Número' },
    { id: 'capacidad', label: 'Capacidad' },
    { id: 'estado', label: 'Estado', render: (row) => {
        const color = { DISPONIBLE: 'success', OCUPADA: 'warning', RESERVADA: 'info' }[row.estado];
        return <Chip label={row.estado} color={color} size="small" />;
    }},
    { id: 'mesonero_asignado', label: 'Mesonero Asignado', render: (row) => (
        row.mesonero_asignado ? `${row.mesonero_asignado.first_name} ${row.mesonero_asignado.last_name}` : 'N/A'
    )},
  ];

  if (loading) return <CircularProgress />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">Gestión de Mesas</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>
          Agregar Mesa
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      <DataTable data={mesas} columns={columns} onEdit={handleOpenModal} onDelete={handleDeleteMesa} />
      {pageCount > 1 && (
        <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}>
          <Pagination count={pageCount} page={page} onChange={(e, value) => setPage(value)} color="primary" />
        </Box>
      )}
      <MesaFormModal 
        open={modalOpen} 
        onClose={handleCloseModal} 
        onSave={handleSaveMesa} 
        mesa={mesaAEditar} 
        mesoneros={mesoneros} 
      />
    </Box>
  );
};

export default GestionMesasPage;