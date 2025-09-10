import React from 'react';
import { useCarritoStore } from '../../store/carritoStore';
import { List, ListItem, ListItemText, Typography, Button, Box, Paper, IconButton, TextField, Divider, Alert } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAuthStore } from '../../store/authStore';
import api from '../../api/axiosConfig';
import { usePedidoStore } from '../../store/pedidoStore';
import { useNavigate } from 'react-router-dom';

const CarritoPage = ({ switchToPath }) => { // Recibimos la ruta como prop
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCarritoStore();
  const { user } = useAuthStore();
  const setActiveOrderId = usePedidoStore((state) => state.setActiveOrderId);
  const [error, setError] = React.useState('');
  const navigate = useNavigate(); // Hook para navegar

  const handleRealizarPedido = async () => {
      if (items.length === 0) {
          alert("El carrito está vacío.");
          return;
      }
      setError(''); // Limpiar errores previos

      // Asumimos que la mesa se asigna automáticamente (ej. Mesa 1)
      const MESA_ID_FIJA = 1; 

      const pedidoData = {
          mesa_id: MESA_ID_FIJA,
          cliente: user.id,
          // --- SOLUCIÓN: Añadimos el estado para que vaya directo a la cocina ---
          estado: 'EN_COCINA', 
          items: items.map(item => ({
              plato_id: item.plato.id,
              cantidad: item.cantidad,
              notas: item.notas,
          })),
      };

      try {
        const response = await api.post('/pedidos/', pedidoData);
        setActiveOrderId(response.data.id);
        alert("¡Pedido realizado con éxito!");
        clearCart();
        
        // --- SOLUCIÓN: Usamos navigate para ir a la nueva ruta ---
        if (switchToPath) {
            navigate(switchToPath);
        }

      } catch(err) {
        console.error("Error al realizar el pedido:", err.response?.data || err.message);
        const errorMessage = err.response?.data?.detail || 'Hubo un error al procesar tu pedido. Inténtalo de nuevo.';
        setError(errorMessage);
      }
  };

  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <Typography variant="h4" gutterBottom>Mi Carrito</Typography>
      
      {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}

      {items.length === 0 ? (
        <Typography>Tu carrito está vacío.</Typography>
      ) : (
        <List>
          {items.map(item => (
            <React.Fragment key={`${item.plato.id}-${item.notas}`}>
                <ListItem
                secondaryAction={
                    <IconButton edge="end" aria-label="delete" color='error' onClick={() => removeItem(item.plato.id, item.notas)}>
                    <DeleteIcon />
                    </IconButton>
                }
                >
                <ListItemText
                    primary={item.plato.nombre}
                    secondary={`$${item.plato.precio} c/u`}
                />
                <TextField
                    type="number"
                    value={item.cantidad}
                    onChange={(e) => {
                        const newQuantity = parseInt(e.target.value);
                        if (!isNaN(newQuantity)) {
                            updateQuantity(item.plato.id, item.notas, newQuantity);
                        }
                    }}
                    inputProps={{ min: 1, style: { width: 60, textAlign: 'center' } }}
                    size="small"
                />
                <Typography sx={{ width: 100, textAlign: 'right', fontWeight: 'bold' }}>
                    ${(item.plato.precio * item.cantidad).toFixed(2)}
                </Typography>
                </ListItem>
                <Divider />
            </React.Fragment>
          ))}
          <ListItem>
            <ListItemText primary={<Typography variant="h6">Total</Typography>} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              ${getTotal().toFixed(2)}
            </Typography>
          </ListItem>
        </List>
      )}
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button 
            variant="contained" 
            color="primary" 
            disabled={items.length === 0}
            onClick={handleRealizarPedido}
        >
          Realizar Pedido
        </Button>
      </Box>
    </Paper>
  );
};

export default CarritoPage;