import React from 'react';
import { Card, CardMedia, CardContent, Typography, CardActions, Button } from '@mui/material';

const IMAGE_BASE_URL = 'http://localhost:8000'; 

const MenuItemCard = ({ plato, onAgregar }) => {
  const imageUrl = plato.imagen && plato.imagen.startsWith('/media/')
    ? `${IMAGE_BASE_URL}${plato.imagen}`
    : plato.imagen;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="img"
        height="200"
        image={imageUrl || 'https://via.placeholder.com/300x160.png?text=Sin+Imagen'}
        alt={plato.nombre}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h5" component="h2">
          {plato.nombre}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {plato.descripcion}
        </Typography>
        <Typography variant="h6" color="primary" sx={{ mt: 2 }}>
          ${parseFloat(plato.precio).toFixed(2)}
        </Typography>
      </CardContent>
      <CardActions>
        <Button fullWidth variant="contained" onClick={() => onAgregar(plato)}>
          Agregar
        </Button>
      </CardActions>
    </Card>
  );
};

export default MenuItemCard;