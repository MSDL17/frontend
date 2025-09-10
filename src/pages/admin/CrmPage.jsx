import React, { useState, useEffect, useMemo } from 'react';
import api from '../../api/axiosConfig';
import { Grid, CircularProgress, Alert, Box, Typography, Paper, List, ListItem, ListItemText, Divider, Rating } from '@mui/material';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StarIcon from '@mui/icons-material/Star';
import CommentIcon from '@mui/icons-material/Comment';
import DashboardCard from '../../components/DashboardCard';

const CrmPage = () => {
  const [surveys, setSurveys] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSurveys = async () => {
      try {
        setLoading(true);
        // SOLUCIÓN 1: Corregimos la URL de la API añadiendo "/crm"
        const response = await api.get('/encuestas/?no_pagination=true');
        
        if (Array.isArray(response.data)) {
            setSurveys(response.data);
        } else {
            // Esto no debería pasar con el backend corregido, pero es una buena defensa
            setSurveys(response.data.results || []);
        }

      } catch (err) {
        setError('No se pudieron cargar los datos de las encuestas.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSurveys();
  }, []);
  
  // Usamos useMemo para que las estadísticas no se recalculen en cada render, solo si las encuestas cambian.
  useEffect(() => {
    if (surveys.length > 0) {
      // Calcular promedios generales
      const totalComida = surveys.reduce((sum, s) => sum + s.calificacion_comida, 0);
      const totalServicio = surveys.reduce((sum, s) => sum + s.calificacion_servicio, 0);
      const avgComida = (totalComida / surveys.length).toFixed(2);
      const avgServicio = (totalServicio / surveys.length).toFixed(2);

      // Calcular distribución de calificaciones
      const distribucionComida = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      surveys.forEach(s => {
        distribucionComida[s.calificacion_comida]++;
      });
      const distribucionData = Object.keys(distribucionComida).map(key => ({
        name: `${key} Estrella${key > 1 ? 's' : ''}`,
        'Calificaciones de Comida': distribucionComida[key],
      }));

      // Preparar datos para el gráfico de tiempo (agrupando por día)
      const encuestasPorDia = surveys.reduce((acc, s) => {
        const fecha = new Date(s.fecha_creacion).toLocaleDateString('es-EC', { month: 'short', day: 'numeric' });
        if (!acc[fecha]) {
          acc[fecha] = { comida: [], servicio: [], count: 0 };
        }
        acc[fecha].comida.push(s.calificacion_comida);
        acc[fecha].servicio.push(s.calificacion_servicio);
        acc[fecha].count++;
        return acc;
      }, {});

      const timelineData = Object.keys(encuestasPorDia).map(fecha => ({
        fecha,
        'Promedio Comida': (encuestasPorDia[fecha].comida.reduce((a, b) => a + b, 0) / encuestasPorDia[fecha].count).toFixed(2),
        'Promedio Servicio': (encuestasPorDia[fecha].servicio.reduce((a, b) => a + b, 0) / encuestasPorDia[fecha].count).toFixed(2),
      })).slice(-15);

      setStats({
        avgComida,
        avgServicio,
        totalEncuestas: surveys.length,
        distribucionData,
        timelineData,
      });
    }
  }, [surveys]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }
  
  if (surveys.length === 0) {
      return <Typography>No hay encuestas de satisfacción para analizar todavía.</Typography>
  }

  // SOLUCIÓN 2: Creamos una variable con los 10 comentarios más recientes
  const recentSurveys = surveys.slice(0, 10);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Análisis CRM - Satisfacción del Cliente</Typography>
      <Grid container spacing={3}>
        {/* KPI Cards (sin cambios) */}
        <Grid item xs={12} sm={4}>
          <DashboardCard title="Calificación Promedio (Comida)" value={stats?.avgComida || 'N/A'} icon={<StarIcon />} color="warning.main" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <DashboardCard title="Calificación Promedio (Servicio)" value={stats?.avgServicio || 'N/A'} icon={<StarIcon />} color="info.main" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <DashboardCard title="Total Encuestas Recibidas" value={stats?.totalEncuestas || 0} icon={<CommentIcon />} color="secondary.main" />
        </Grid>

        {/* Gráficos (sin cambios en la estructura) */}
        <Grid item xs={12} lg={6}>
            <Paper sx={{ p: 2, height: 350 }} elevation={3}>
                <Typography variant="h6" gutterBottom>Rendimiento en el Tiempo</Typography>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats?.timelineData} margin={{ top: 5, right: 20, bottom: 50, left: 0 }}>
                        <Line type="monotone" dataKey="Promedio Comida" stroke="#e05d05ff" />
                        <Line type="monotone" dataKey="Promedio Servicio" stroke="#1ca101ff" />
                        <CartesianGrid stroke="#ccc" strokeDasharray="5 5" />
                        <XAxis dataKey="fecha" />
                        <YAxis domain={[1, 5]}/>
                        <Tooltip />
                        <Legend />
                    </LineChart>
                </ResponsiveContainer>
            </Paper>
        </Grid>
        <Grid item xs={12} lg={6}>
            <Paper sx={{ p: 2, height: 350 }} elevation={3}>
                <Typography variant="h6" gutterBottom>Distribución de Calificaciones (Comida)</Typography>
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats?.distribucionData} margin={{ top: 5, right: 20, bottom: 50, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Calificaciones de Comida" fill="#d89206ff" />
                    </BarChart>
                </ResponsiveContainer>
            </Paper>
        </Grid>

        {/* Comentarios Recientes */}
        <Grid item xs={12}>
            <Paper sx={{p:2}} elevation={3}>
                <Typography variant="h6" gutterBottom>Últimos 10 Comentarios de Clientes</Typography>
                <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                    {/* SOLUCIÓN 3: Usamos la nueva variable 'recentSurveys' para el mapeo */}
                    {recentSurveys.map((survey, index) => (
                        <React.Fragment key={survey.id}>
                            <ListItem alignItems="flex-start">
                                <ListItemText
                                    primary={survey.comentarios || <i>Sin comentario escrito.</i>}
                                    secondary={
                                        <Box component="span" sx={{mt: 1, display: 'block'}}>
                                            <Rating value={survey.calificacion_comida} readOnly size="small" sx={{mr: 2}}/>
                                            <Typography component="span" variant="body2" color="text.primary">
                                                Pedido #{survey.pedido} - {new Date(survey.fecha_creacion).toLocaleDateString()}
                                            </Typography>
                                        </Box>
                                    }
                                />
                            </ListItem>
                            {/* SOLUCIÓN 4: Corregimos la lógica del divisor */}
                            {index < recentSurveys.length - 1 && <Divider variant="inset" component="li" />}
                        </React.Fragment>
                    ))}
                </List>
            </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CrmPage;