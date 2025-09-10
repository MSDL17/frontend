import React, { useMemo } from 'react';
import { Card, CardHeader, CardContent, Typography, List, ListItem, ListItemText, Divider, CardActions, Button, Chip, Box } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const OrdenCocinaCard = ({ orden, onMarcarListo, timeAgo }) => {

  // --- SOLUCIÓN: Procesamos las notas para separar las alergias ---
  // Usamos useMemo para que este cálculo solo se haga si la orden cambia.
  const processedItems = useMemo(() => {
    if (!orden?.items) return { itemsConNotas: [], notasDeAlergiaGenerales: [] };

    // 1. Extraemos todas las notas de alergia de todos los items
    const notasDeAlergiaGenerales = orden.items
      .map(item => {
        if (item.notas && item.notas.includes('Alergias:')) {
          // Extrae el texto que viene después de "Alergias:"
          return item.notas.split('Alergias:')[1].trim();
        }
        return null;
      })
      .filter(Boolean); // Filtra los resultados nulos

    // 2. Creamos una nueva lista de items con las notas ya separadas
    const itemsConNotas = orden.items.map(item => {
      let notasNormales = item.notas || 'Sin Notas Adicionales.';
      if (notasNormales.includes('Alergias:')) {
        // Quita la parte de la alergia de las notas normales
        notasNormales = notasNormales.split('Alergias:')[0].trim();
      }
      // Si después de quitar la alergia no queda nada, ponemos el texto por defecto
      if (notasNormales === '') {
        notasNormales = 'Sin Notas Adicionales.';
      }
      return { ...item, notasNormales };
    });

    return { itemsConNotas, notasDeAlergiaGenerales };
  }, [orden]);

  const { itemsConNotas, notasDeAlergiaGenerales } = processedItems;

  return (
    <Card elevation={4} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={`Mesa #${orden.mesa.numero_mesa}`}
        subheader={`Pedido #${orden.id}`}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary', mt: 1, mr: 1 }}>
            <AccessTimeIcon fontSize="small" sx={{ mr: 0.5 }} />
            <Typography variant="body2">{timeAgo}</Typography>
          </Box>
        }
        sx={{ backgroundColor: 'grey.200' }}
      />
      <CardContent sx={{ flexGrow: 1, p: 2 }}>
        {/* Mostramos el Chip de Alergia principal si existe alguna */}
        {notasDeAlergiaGenerales.length > 0 && (
            <Chip 
              label={`ALERGIA: ${notasDeAlergiaGenerales.join(', ')}`} 
              color="error" 
              sx={{ mb: 2, width: '100%', height: 'auto', '& .MuiChip-label': { whiteSpace: 'normal' } }} 
            />
        )}
        <List dense sx={{py: 0}}>
          {itemsConNotas.map(item => (
            <React.Fragment key={item.id}>
              <ListItem sx={{px: 0, py: 1}}>
                <ListItemText
                  primary={`${item.cantidad}x ${item.plato.nombre}`}
                  // Mostramos solo las notas normales en el Chip amarillo
                  secondary={
                    <Chip 
                      label={item.notasNormales} 
                      color="warning" 
                      sx={{
                        mt: 0.5,
                        height: 'auto',
                        '& .MuiChip-label': {
                          display: 'block',
                          whiteSpace: 'normal',
                          padding: '4px 6px'
                        },
                      }}
                      variant="outlined" 
                    />
                  }
                  primaryTypographyProps={{ variant: 'h6', component: 'span' }}
                  secondaryTypographyProps={{ component: 'div' }} // Usar 'div' para anidación correcta
                />
              </ListItem>
              <Divider component="li" />
            </React.Fragment>
          ))}
        </List>
      </CardContent>
      <CardActions sx={{ justifyContent: 'center', p: 2, backgroundColor: 'grey.100' }}>
        <Button 
            fullWidth 
            variant="contained" 
            color="success"
            onClick={() => onMarcarListo(orden.id)}
        >
          Marcar como Listo
        </Button>
      </CardActions>
    </Card>
  );
};

export default OrdenCocinaCard;