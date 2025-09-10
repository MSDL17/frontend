import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Box, Typography, CircularProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const DataTable = ({ data, columns, onEdit, onDelete, loading }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Define una función para obtener el valor de una celda, manejando el renderizado custom
  const getCellValue = (row, column) => {
    if (column.render) {
      return column.render(row);
    }
    // Para acceder a datos anidados (ej. 'cliente.nombre')
    return column.id.split('.').reduce((acc, part) => acc && acc[part], row);
  };

  return (
    <TableContainer component={Paper} elevation={3}>
      <Table sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead sx={{ backgroundColor: 'primary.main' }}>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.id} sx={{ color: 'white', fontWeight: 'bold' }}>
                {column.label}
              </TableCell>
            ))}
            {/* La columna de acciones solo aparece si se pasa onEdit o onDelete */}
            {(onEdit || onDelete) && <TableCell sx={{ color: 'white', fontWeight: 'bold', textAlign: 'right' }}>Acciones</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length + 1} align="center">
                <Typography sx={{ p: 2 }}>No hay datos disponibles</Typography>
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
              <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                {columns.map((column) => (
                  <TableCell key={column.id}>
                    {getCellValue(row, column)}
                  </TableCell>
                ))}
                {(onEdit || onDelete) && (
                  <TableCell align="right">
                    {onEdit && (
                      <IconButton onClick={() => onEdit(row)} color="primary">
                        <EditIcon />
                      </IconButton>
                    )}
                    {onDelete && (
                      // --- SOLUCIÓN: Pasamos el objeto 'row' completo en lugar de solo 'row.id' ---
                      <IconButton onClick={() => onDelete(row)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;