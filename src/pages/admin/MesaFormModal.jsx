import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
// No se necesita api aquí, ya que los mesoneros se reciben por props
// import api from '../../api/axiosConfig';

const MesaFormModal = ({ open, onClose, onSave, mesa, mesoneros }) => {
  const [formData, setFormData] = useState({ numero_mesa: '', capacidad: '', estado: 'DISPONIBLE', mesonero_asignado_id: '' });

  useEffect(() => {
    if (mesa) {
      setFormData({
        numero_mesa: mesa.numero_mesa,
        capacidad: mesa.capacidad,
        estado: mesa.estado,
        // Esta línea ya convierte null a '' al cargar, lo cual es correcto.
        mesonero_asignado_id: mesa.mesonero_asignado?.id || '' 
      });
    } else {
      setFormData({ numero_mesa: '', capacidad: '', estado: 'DISPONIBLE', mesonero_asignado_id: '' });
    }
  }, [mesa, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, mesa?.id);
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{mesa ? 'Editar Mesa' : 'Agregar Nueva Mesa'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <TextField autoFocus margin="dense" name="numero_mesa" label="Número de Mesa" type="number" fullWidth variant="outlined" value={formData.numero_mesa} onChange={handleChange} required />
          <TextField margin="dense" name="capacidad" label="Capacidad" type="number" fullWidth variant="outlined" value={formData.capacidad} onChange={handleChange} required />
          <FormControl fullWidth margin="dense">
            <InputLabel>Estado</InputLabel>
            <Select name="estado" value={formData.estado} label="Estado" onChange={handleChange}>
              <MenuItem value="DISPONIBLE">Disponible</MenuItem>
              <MenuItem value="OCUPADA">Ocupada</MenuItem>
              <MenuItem value="RESERVADA">Reservada</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth margin="dense">
            <InputLabel id="mesonero-select-label">Asignar Mesonero (Opcional)</InputLabel>
            <Select
              labelId="mesonero-select-label"
              name="mesonero_asignado_id"
              // --- SOLUCIÓN: Aseguramos que el valor nunca sea null o undefined ---
              // Lo forzamos a ser un string vacío ('') si es necesario.
              value={formData.mesonero_asignado_id || ''}
              label="Asignar Mesonero (Opcional)"
              onChange={handleChange}
            >
              <MenuItem value=""><em>Ninguno</em></MenuItem>
              {/* Se mapea la lista que llega por props desde la página principal */}
              {mesoneros.map(m => (
                <MenuItem key={m.id} value={m.id}>{m.first_name} {m.last_name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default MesaFormModal;