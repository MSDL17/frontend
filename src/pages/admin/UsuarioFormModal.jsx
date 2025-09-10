import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';

const UsuarioFormModal = ({ open, onClose, onSave, usuario }) => {
  const initialState = { email: '', first_name: '', last_name: '', role: 'MESONERO', password: '' };
  const [formData, setFormData] = useState(initialState);
  const isEditing = Boolean(usuario);

  useEffect(() => {
    if (usuario) {
      setFormData({
        email: usuario.email,
        first_name: usuario.first_name,
        last_name: usuario.last_name,
        role: usuario.role,
        password: '' // No se carga la contraseña por seguridad
      });
    } else {
      setFormData(initialState);
    }
  }, [usuario, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, usuario?.id);
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{isEditing ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <TextField autoFocus margin="dense" name="email" label="Correo Electrónico" type="email" fullWidth value={formData.email} onChange={handleChange} required />
          <TextField margin="dense" name="first_name" label="Nombre" type="text" fullWidth value={formData.first_name} onChange={handleChange} required />
          <TextField margin="dense" name="last_name" label="Apellido" type="text" fullWidth value={formData.last_name} onChange={handleChange} required />
          <FormControl fullWidth margin="dense">
            <InputLabel>Rol</InputLabel>
            <Select name="role" value={formData.role} label="Rol" onChange={handleChange}>
              <MenuItem value="MESONERO">Mesonero</MenuItem>
              <MenuItem value="COCINA">Cocina</MenuItem>
              <MenuItem value="CAJA">Caja</MenuItem>
              <MenuItem value="ADMIN">Administrador</MenuItem>
              <MenuItem value="CLIENTE">Cliente</MenuItem>
            </Select>
          </FormControl>
          {!isEditing && (
            <TextField margin="dense" name="password" label="Contraseña" type="password" fullWidth value={formData.password} onChange={handleChange} required />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default UsuarioFormModal;