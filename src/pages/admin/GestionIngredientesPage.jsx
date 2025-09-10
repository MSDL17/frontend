import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axiosConfig';
import { Box, Button, Typography, Alert, Chip, Pagination, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../../components/DataTable';
import InventarioFormModal from './InventarioFormModal';

const GestionIngredientesPage = () => {
  const [ingredientes, setIngredientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [ingredienteAEditar, setIngredienteAEditar] = useState(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  const fetchIngredientes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get(`/inventario/ingredientes/?page=${page}`);
      setIngredientes(response.data.results);
      setPageCount(Math.ceil(response.data.count / 10));
      setError('');
    } catch (err) {
      if (err.response && err.response.status === 404) {
          setError('Esta página no contiene resultados.');
          setPage(page > 1 ? page - 1 : 1);
      } else {
          setError('No se pudieron cargar los ingredientes.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchIngredientes();
  }, [fetchIngredientes]);

  const handleOpenModal = (ingrediente = null) => { setIngredienteAEditar(ingrediente); setModalOpen(true); };
  const handleCloseModal = () => { setIngredienteAEditar(null); setModalOpen(false); };

  const handleSaveIngrediente = async (formData, id) => {
    try {
      if (id) {
        await api.patch(`/inventario/ingredientes/${id}/`, formData);
      } else {
        await api.post('/inventario/ingredientes/', formData);
      }
      handleCloseModal();
      if (!id && page !== 1) {
          setPage(1);
      } else {
          await fetchIngredientes();
      }
    } catch (err) {
      setError('Ocurrió un error al guardar el ingrediente.');
    }
  };

  // --- SOLUCIÓN: La función ahora recibe el objeto completo 'ingrediente' ---
  const handleDeleteIngrediente = async (ingredienteToDelete) => {
    // Usamos el nombre del ingrediente en la confirmación
    if (window.confirm(`¿Estás seguro de que quieres eliminar "${ingredienteToDelete.nombre}"?`)) {
      try {
        // Usamos el ID del ingrediente para la llamada a la API
        await api.delete(`/inventario/ingredientes/${ingredienteToDelete.id}/`);
        
        if (ingredientes.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          await fetchIngredientes();
        }
      } catch (err) {
        setError('Ocurrió un error al eliminar el ingrediente.');
      }
    }
  };
  
  const columns = [
    { id: 'nombre', label: 'Nombre' },
    { id: 'cantidad_stock', label: 'Stock Actual' },
    { id: 'unidad_medida', label: 'Unidad' },
    { id: 'costo_por_unidad', label: 'Costo Unitario ($)' },
    { id: 'stock_minimo', label: 'Estado', render: (row) => {
        const stockBajo = parseFloat(row.cantidad_stock) <= parseFloat(row.stock_minimo);
        return stockBajo ? <Chip label="Bajo Stock" color="error" size="small" /> : <Chip label="OK" color="success" size="small" />;
    }},
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">Gestión de Inventario (Ingredientes)</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>
          Agregar Ingrediente
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>
      ) : (
        <>
          <DataTable data={ingredientes} columns={columns} onEdit={handleOpenModal} onDelete={handleDeleteIngrediente} />
          {pageCount > 1 && (
            <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}>
              <Pagination count={pageCount || 0} page={page} onChange={(e, value) => setPage(value)} color="primary" />
            </Box>
          )}
        </>
      )}

      <InventarioFormModal open={modalOpen} onClose={handleCloseModal} onSave={handleSaveIngrediente} ingrediente={ingredienteAEditar} />
    </Box>
  );
};

export default GestionIngredientesPage;