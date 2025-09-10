import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axiosConfig';
import {
  Box, Button, Typography, Paper, Grid, TextField, FormControl, InputLabel,
  Select, MenuItem, IconButton, List, ListItem, ListItemText, Switch, FormControlLabel, CircularProgress, Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const PlatoFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [plato, setPlato] = useState({ 
        nombre: '', descripcion: '', precio: '', disponible: true, categoria: 'PLATO_PRINCIPAL',
        cantidad_stock: '', stock_minimo: '', unidad_medida: 'UN'
    });
    const [receta, setReceta] = useState([]);
    const [imagenFile, setImagenFile] = useState(null);
    const [ingredientes, setIngredientes] = useState([]);
    const [selectedIngrediente, setSelectedIngrediente] = useState('');
    const [cantidadIngrediente, setCantidadIngrediente] = useState('');
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // SOLUCIÓN: Optimizamos la carga de datos en un solo useEffect para evitar condiciones de carrera
    useEffect(() => {
        const loadData = async () => {
            try {
                // 1. Siempre cargamos la lista completa de ingredientes primero.
                const ingredientesResponse = await api.get('/inventario/ingredientes/?no_pagination=true');
                const allIngredientes = ingredientesResponse.data;
                if (Array.isArray(allIngredientes)) {
                    setIngredientes(allIngredientes);
                } else {
                    throw new Error("La lista de ingredientes no es válida.");
                }

                // 2. Si estamos editando, cargamos los datos del plato DESPUÉS de tener los ingredientes.
                if (isEditing) {
                    const platoResponse = await api.get(`/inventario/platos/${id}/`);
                    const { receta, ...platoData } = platoResponse.data;
                    setPlato(platoData);
                    
                    // Mapeamos la receta usando la lista completa de ingredientes que ya cargamos.
                    const recetaMapeada = receta.map(item => {
                        const ingredienteCompleto = allIngredientes.find(i => i.id === item.ingrediente);
                        return {
                            ...item,
                            ingrediente_nombre: ingredienteCompleto?.nombre || 'Desconocido',
                            ingrediente_unidad_medida: ingredienteCompleto?.unidad_medida || 'undefined'
                        };
                    });
                    setReceta(recetaMapeada);
                }
            } catch (err) {
                setError('No se pudieron cargar los datos necesarios.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id, isEditing]);
    
    const handlePlatoChange = (e) => {
        const { name, value, type, checked } = e.target;
        setPlato(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleAddIngrediente = () => {
        if (!selectedIngrediente || !cantidadIngrediente || parseFloat(cantidadIngrediente) <= 0) {
            return; // No hace nada si los campos están vacíos o la cantidad es cero/negativa
        }
        const ingredienteObj = ingredientes.find(i => i.id === selectedIngrediente);
        
        // Evitar añadir el mismo ingrediente dos veces
        if (receta.some(item => item.ingrediente === ingredienteObj.id)) return;

        const newRecetaItem = {
            ingrediente: ingredienteObj.id,
            ingrediente_nombre: ingredienteObj.nombre,
            ingrediente_unidad_medida: ingredienteObj.unidad_medida,
            cantidad: cantidadIngrediente
        };
        setReceta(prev => [...prev, newRecetaItem]);
        setSelectedIngrediente('');
        setCantidadIngrediente('');
    };

    const handleRemoveIngrediente = (ingredienteId) => {
        setReceta(prev => prev.filter(item => item.ingrediente !== ingredienteId));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('nombre', plato.nombre);
        formData.append('descripcion', plato.descripcion);
        formData.append('precio', plato.precio);
        formData.append('disponible', plato.disponible);
        formData.append('categoria', plato.categoria);
        if (imagenFile) {
            formData.append('imagen', imagenFile);
        }
        if (plato.categoria === 'BEBIDA') {
            formData.append('cantidad_stock', plato.cantidad_stock || 0);
            formData.append('stock_minimo', plato.stock_minimo || 0);
            formData.append('unidad_medida', plato.unidad_medida);
        }
        
        let recetaParaEnviar = [];
        if (plato.categoria !== 'BEBIDA') {
            recetaParaEnviar = receta.map(({ ingrediente, cantidad }) => ({ ingrediente, cantidad }));
        }
        formData.append('receta', JSON.stringify(recetaParaEnviar));

        try {
            if (isEditing) {
                await api.patch(`/inventario/platos/${id}/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await api.post('/inventario/platos/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            navigate('/admin/inventario/platos');
        } catch (err) {
            const errorData = err.response?.data;
            let errorMessage = "Ocurrió un error inesperado al guardar el plato.";

            if (typeof errorData === 'object' && errorData !== null) {
                const errorKeys = Object.keys(errorData);
                if (errorKeys.length > 0) {
                    const firstErrorKey = errorKeys[0];
                    errorMessage = `Error en el campo '${firstErrorKey}': ${errorData[firstErrorKey][0]}`;
                }
            } else if (err.response?.status === 500) {
                errorMessage = "Error interno del servidor. Revise los logs del backend para más detalles.";
            }
            setError(errorMessage);
            setLoading(false);
            console.error("Respuesta del error del backend:", errorData);
        }
    };    
    if (loading) return <CircularProgress />;

    return (
        <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }} elevation={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <IconButton onClick={() => navigate('/admin/inventario/platos')} sx={{ mr: 1 }}>
                    <ArrowBackIcon />
                </IconButton>
                <Typography variant="h4">{isEditing ? 'Editar Plato o Producto' : 'Crear Nuevo Plato o Producto'}</Typography>
            </Box>
            
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Grid container spacing={3}>
                {/* Columna Izquierda: Datos del Plato */}
                <Grid item xs={12} md={5}>
                    <Typography variant="h6" gutterBottom>Información del Plato o Producto</Typography>
                    <TextField name="nombre" label="Nombre del Plato o Producto" value={plato.nombre} onChange={handlePlatoChange} fullWidth required margin="normal" />
                    <TextField name="descripcion" label="Descripción" value={plato.descripcion} onChange={handlePlatoChange} fullWidth multiline rows={4} margin="normal" />
                    <TextField name="precio" label="Precio ($)" value={plato.precio} onChange={handlePlatoChange} type="number" inputProps={{step: "0.01"}} fullWidth required margin="normal" />
                    <FormControl fullWidth required margin="normal">
                        <InputLabel>Categoría</InputLabel>
                        <Select name="categoria" value={plato.categoria} label="Categoría" onChange={handlePlatoChange}>
                            <MenuItem value="ENTRADA">Entrada</MenuItem>
                            <MenuItem value="PLATO_PRINCIPAL">Plato Principal</MenuItem>
                            <MenuItem value="BEBIDA">Bebida</MenuItem>
                            <MenuItem value="POSTRE">Postre</MenuItem>
                            <MenuItem value="OTRO">Otro</MenuItem>
                        </Select>
                    </FormControl>
                    {plato.categoria === 'BEBIDA' && (
                        <Box sx={{mt: 2, p: 2, border: '1px dashed grey', borderRadius: 1}}>
                            <Typography variant="h6" gutterBottom>Inventario del Producto</Typography>
                            <TextField name="cantidad_stock" label="Cantidad en Stock" value={plato.cantidad_stock} onChange={handlePlatoChange} type="number" inputProps={{step: "1"}} fullWidth required margin="normal" />
                            <TextField name="stock_minimo" label="Stock Mínimo de Alerta" value={plato.stock_minimo} onChange={handlePlatoChange} type="number" inputProps={{step: "1"}} fullWidth required margin="normal" />
                            <FormControl fullWidth margin="normal">
                                <InputLabel>Unidad</InputLabel>
                                <Select name="unidad_medida" value={plato.unidad_medida} label="Unidad" onChange={handlePlatoChange}>
                                    <MenuItem value="UN">Unidades</MenuItem>
                                    <MenuItem value="LT">Litros</MenuItem>
                                    <MenuItem value="ML">Mililitros</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    )}
                    <Typography>Imagen del Plato o Producto</Typography>
                    <input type="file" onChange={(e) => setImagenFile(e.target.files[0])} accept="image/*" />
                    <FormControlLabel control={<Switch name="disponible" checked={plato.disponible} onChange={handlePlatoChange} />} label="Disponible en el menú" />
                </Grid>

                {/* Columna Derecha: Receta */}
                <Grid item xs={12} md={7}>
                    {plato.categoria !== 'BEBIDA' ? (
                        <>
                    <Typography variant="h6" gutterBottom>Receta</Typography>
                    {/* Form para añadir ingredientes */}
                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                        <FormControl fullWidth>
                            <InputLabel>Ingrediente</InputLabel>
                            <Select value={selectedIngrediente} onChange={(e) => setSelectedIngrediente(e.target.value)} label="Ingrediente">
                                {ingredientes.map(i => <MenuItem key={i.id} value={i.id}>{i.nombre} / {i.unidad_medida}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <TextField label="Cantidad" type="number" inputProps={{step: "0.001"}} value={cantidadIngrediente} onChange={(e) => setCantidadIngrediente(e.target.value)} sx={{ width: 150 }}/>
                        <Button variant="outlined" onClick={handleAddIngrediente} startIcon={<AddIcon />} disabled={!selectedIngrediente || !cantidadIngrediente || parseFloat(cantidadIngrediente) <= 0}>Añadir</Button>
                    </Box>
                    {/* Lista de ingredientes añadidos */}
                    <List>
                        {receta.map(item => (
                            <ListItem key={`${item.ingrediente_nombre} / ${item.unidad_medida}`} secondaryAction={<IconButton edge="end" onClick={() => handleRemoveIngrediente(item.ingrediente)}><DeleteIcon /></IconButton>}>
                                <ListItemText primary={`${item.ingrediente_nombre} / ${item.ingrediente_unidad_medida}`} secondary={`Cantidad: ${item.cantidad}`} />
                            </ListItem>
                        ))}
                    </List>
                    </>
                    ) : (
                        <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'text.secondary'}}>
                            <Typography>La receta no aplica. El stock se gestiona individualmente.</Typography>
                        </Box>
                    )}
                </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="contained" disabled={loading}>
                    {loading ? 'Guardando...' : 'Guardar Plato'}
                </Button>
            </Box>
        </Paper>
    );
};

export default PlatoFormPage;