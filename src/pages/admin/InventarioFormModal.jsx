import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Select, MenuItem, FormControl, InputLabel, Grid
} from '@mui/material';

const InventarioFormModal = ({ open, onClose, onSave, ingrediente }) => {
  const initialState = {
    nombre: '',
    descripcion: '',
    unidad_medida: 'GR',
    cantidad_stock: '',
    costo_por_unidad: '',
    stock_minimo: ''
  };
  const [formData, setFormData] = useState(initialState);

  useEffect(() => {
    if (ingrediente) {
      setFormData({
        nombre: ingrediente.nombre,
        descripcion: ingrediente.descripcion,
        unidad_medida: ingrediente.unidad_medida,
        cantidad_stock: ingrediente.cantidad_stock,
        costo_por_unidad: ingrediente.costo_por_unidad,
        stock_minimo: ingrediente.stock_minimo,
      });
    } else {
      setFormData(initialState);
    }
  }, [ingrediente, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, ingrediente?.id);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{ingrediente ? 'Editar Ingrediente' : 'Agregar Nuevo Ingrediente'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="nombre"
            label="Nombre del Ingrediente"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
          <TextField
            margin="dense"
            name="descripcion"
            label="Descripción (Opcional)"
            type="text"
            fullWidth
            multiline
            rows={2}
            variant="outlined"
            value={formData.descripcion}
            onChange={handleChange}
          />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="dense">
                <InputLabel>Unidad de Medida</InputLabel>
                <Select
                  name="unidad_medida"
                  value={formData.unidad_medida}
                  label="Unidad de Medida"
                  onChange={handleChange}
                >
                  <MenuItem value="KG">Kilogramos (KG)</MenuItem>
                  <MenuItem value="GR">Gramos (GR)</MenuItem>
                  <MenuItem value="LT">Litros (LT)</MenuItem>
                  <MenuItem value="ML">Mililitros (ML)</MenuItem>
                  <MenuItem value="UN">Unidades (UN)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    margin="dense"
                    name="cantidad_stock"
                    label="Cantidad en Stock"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={formData.cantidad_stock}
                    onChange={handleChange}
                    required
                    inputProps={{ step: "0.001" }}
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                <TextField
                    margin="dense"
                    name="costo_por_unidad"
                    label="Costo por Unidad/Kg/Lt"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={formData.costo_por_unidad}
                    onChange={handleChange}
                    required
                    inputProps={{ step: "0.01" }}
                />
            </Grid>
            <Grid item xs={12} sm={6}>
                 <TextField
                    margin="dense"
                    name="stock_minimo"
                    label="Alerta de Stock Mínimo"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={formData.stock_minimo}
                    onChange={handleChange}
                    required
                    inputProps={{ step: "0.001" }}
                />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default InventarioFormModal;