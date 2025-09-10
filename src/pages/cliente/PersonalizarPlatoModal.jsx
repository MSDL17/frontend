import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField,
  Typography, Box, List, ListItem, FormControlLabel, Checkbox, InputAdornment, IconButton
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';

const PersonalizarPlatoModal = ({ open, onClose, plato, onConfirmar }) => {
  const [cantidad, setCantidad] = useState(1);
  const [ingredientesExcluidos, setIngredientesExcluidos] = useState(new Set());
  const [notas, setNotas] = useState('');
  const [alergias, setAlergias] = useState('');

  useEffect(() => {
    if (open) {
      setCantidad(1);
      setIngredientesExcluidos(new Set());
      setNotas('');
      setAlergias('');
    }
  }, [open]);

  if (!plato) return null;

  const handleIngredienteToggle = (ingredienteId) => {
    const newSet = new Set(ingredientesExcluidos);
    if (newSet.has(ingredienteId)) {
      newSet.delete(ingredienteId);
    } else {
      newSet.add(ingredienteId);
    }
    setIngredientesExcluidos(newSet);
  };

  // Esta es la función que se ejecutará al confirmar
  const handleConfirmarClick = () => {
    const ingredientesExcluidosNombres = plato.receta
      .filter(r => ingredientesExcluidos.has(r.ingrediente))
      .map(r => r.ingrediente_nombre);

    let notasFinales = '';
    if (ingredientesExcluidosNombres.length > 0) {
      notasFinales += `Sin: ${ingredientesExcluidosNombres.join(', ')}. `;
    }
    if (notas) {
      notasFinales += `Notas: ${notas}. `;
    }
    if (alergias) {
      notasFinales += `Alergias: ${alergias}.`;
    }

    const newItem = {
      plato: plato,
      cantidad: cantidad,
      notas: notasFinales.trim(),
    };
    
    onConfirmar(newItem);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Personaliza tu {plato.nombre}</DialogTitle>
      <DialogContent>
        <Typography variant="h6">Ingredientes Base</Typography>
        <Typography variant="body2" color="text.secondary">
          Desmarca los ingredientes que no deseas incluir.
        </Typography>
        <List dense>
          {plato.receta.map(recetaItem => (
            <ListItem key={recetaItem.ingrediente}>
              <FormControlLabel
                control={
                  <Checkbox
                    defaultChecked
                    onChange={() => handleIngredienteToggle(recetaItem.ingrediente)}
                  />
                }
                label={recetaItem.ingrediente_nombre}
              />
            </ListItem>
          ))}
        </List>
        <TextField
          label="Alergias o restricciones importantes"
          fullWidth
          margin="normal"
          value={alergias}
          onChange={(e) => setAlergias(e.target.value)}
        />
        <TextField
          label="Otras notas (ej. extra picante, sin borde)"
          fullWidth
          margin="normal"
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2 }}>
          <IconButton onClick={() => setCantidad(Math.max(1, cantidad - 1))}>
            <RemoveCircleOutlineIcon />
          </IconButton>
          <Typography variant="h6" sx={{ mx: 2 }}>{cantidad}</Typography>
          <IconButton onClick={() => setCantidad(cantidad + 1)}>
            <AddCircleOutlineIcon />
          </IconButton>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleConfirmarClick} variant="contained">
          Agregar al Pedido
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PersonalizarPlatoModal;