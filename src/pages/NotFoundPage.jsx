import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <Container component="main" maxWidth="sm" sx={{ textAlign: 'center', mt: 8 }}>
    <Box>
      <Typography variant="h1" component="h1" gutterBottom>
        404
      </Typography>
      <Typography variant="h5" component="h2" gutterBottom>
        Página No Encontrada
      </Typography>
      <Typography variant="body1" sx={{ mb: 4 }}>
        La página que buscas no existe o ha sido movida.
      </Typography>
      <Button component={Link} to="/" variant="contained">
        Volver al Inicio
      </Button>
    </Box>
  </Container>
);

export default NotFoundPage;