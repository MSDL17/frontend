import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Select, MenuItem, FormControl, InputLabel, Typography, Box, List, ListItem, ListItemText, Divider
} from '@mui/material';
import api from '../../api/axiosConfig';

const PagoModal = ({ open, onClose, pedido, onPagoExitoso }) => {
  const [metodoPago, setMetodoPago] = useState('EFECTIVO');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const pagoData = {
      pedido_id: pedido.id,
      monto: pedido.total,
      metodo_pago: metodoPago,
    };
    try {
      await api.post('/pagos/', pagoData);
      onPagoExitoso();
    } catch (err) {
      console.error("Error al procesar pago:", err.response?.data || err.message);
      const errorMessage = err.response?.data?.pedido_id?.[0] || 'Error al procesar el pago. Verifique que el pedido no haya sido pagado antes.';
      setError(errorMessage);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Procesar Pago Pedido #{pedido.id}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Typography variant="h6">Resumen del Pedido</Typography>
          <List dense>
            {pedido.items.map(item => (
                <ListItem key={item.id} disableGutters>
                    <ListItemText primary={`${item.cantidad}x ${item.plato.nombre}`} secondary={`$${item.subtotal}`}/>
                </ListItem>
            ))}
          </List>
          <Divider sx={{my:2}} />
          <Box sx={{display: 'flex', justifyContent: 'space-between'}}>
            <Typography variant="h5">Total a Pagar:</Typography>
            <Typography variant="h5" color="primary">${pedido.total}</Typography>
          </Box>
          <FormControl fullWidth margin="normal">
            <InputLabel>Método de Pago</InputLabel>
            <Select
              name="metodo_pago"
              value={metodoPago}
              label="Método de Pago"
              onChange={(e) => setMetodoPago(e.target.value)}
            >
              <MenuItem value="EFECTIVO">Efectivo</MenuItem>
              <MenuItem value="TARJETA_CREDITO">Tarjeta de Crédito</MenuItem>
              <MenuItem value="TARJETA_DEBITO">Tarjeta de Débito</MenuItem>
              <MenuItem value="TRANSFERENCIA">Transferencia</MenuItem>
            </Select>
          </FormControl>
          {error && <Typography color="error">{error}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">Confirmar Pago</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default PagoModal;