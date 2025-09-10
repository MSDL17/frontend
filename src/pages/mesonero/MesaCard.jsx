import React from 'react';
import { Card, CardContent, Typography, CardActions, Button, Chip, Box, List, ListItem, ListItemText, Divider } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledCard = styled(Card)(({ theme, status }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  borderTop: `5px solid ${status === 'OCUPADA' ? theme.palette.warning.main : theme.palette.success.main}`,
}));

const CardHeader = styled(Box)(({ theme }) => ({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(2),
    backgroundColor: theme.palette.grey[100],
}));


const MesaCard = ({ mesa, pedido, onCrearPedido }) => {
  const statusColor = mesa.estado === 'OCUPADA' ? 'warning' : 'success';

  return (
    <StyledCard elevation={4} status={mesa.estado}>
        <CardHeader>
            <Typography variant="h5" component="div">
                Mesa #{mesa.numero_mesa}
            </Typography>
            <Chip label={mesa.estado} color={statusColor} />
        </CardHeader>
      <CardContent sx={{ flexGrow: 1 }}>
        {mesa.estado === 'OCUPADA' && pedido ? (
          <>
            <Typography sx={{ mb: 1.5 }} color="text.secondary">
              Pedido Activo #{pedido.id}
            </Typography>
            <List dense>
                {pedido.items.slice(0, 3).map(item => (
                    <ListItem key={item.id} disableGutters>
                        <ListItemText primary={`${item.cantidad}x ${item.plato.nombre}`} />
                    </ListItem>
                ))}
                {pedido.items.length > 3 && <ListItemText primary="..." />}
            </List>
            <Divider sx={{ my: 1 }}/>
            <Typography variant="h6" align="right">Total: ${pedido.total}</Typography>
          </>
        ) : (
          <Typography sx={{ mt: 2 }} variant="body2" color="text.secondary">
            Esta mesa está lista para un nuevo pedido.
          </Typography>
        )}
      </CardContent>
      <Divider />
      <CardActions sx={{ justifyContent: 'center', p: 2 }}>
        {mesa.estado === 'DISPONIBLE' && (
          <Button size="small" variant="contained" onClick={() => onCrearPedido(mesa.id)}>
            Crear Pedido
          </Button>
        )}
        {mesa.estado === 'OCUPADA' && (
          <Button size="small" variant="outlined">
            Ver/Editar Pedido
          </Button>
        )}
      </CardActions>
    </StyledCard>
  );
};

export default MesaCard;