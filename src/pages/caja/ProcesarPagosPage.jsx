import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axiosConfig';
import { 
    List, ListItem, ListItemText, Typography, Button, Paper, Box, Alert, 
    CircularProgress, Divider, Tabs, Tab, Pagination, Chip 
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TakeoutDiningIcon from '@mui/icons-material/TakeoutDining';
import PagoModal from './PagoModal';
import { generateReceipt } from '../../utils/pdfGenerator';

function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (
      <div role="tabpanel" hidden={value !== index} {...other}>
        {value === index && <Box sx={{ p: 1, pt: 2 }}>{children}</Box>}
      </div>
    );
}

const ProcesarPagosPage = () => {
    // --- NUEVO ESTADO PARA PEDIDOS PARA LLEVAR ---
    const [pedidosParaRetirar, setPedidosParaRetirar] = useState([]);
    const [pedidosEnMesa, setPedidosEnMesa] = useState([]);
    const [pagosRealizados, setPagosRealizados] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tabIndex, setTabIndex] = useState(0);
    
    const [pedidoAPagar, setPedidoAPagar] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    // Estado para paginación de cada pestaña
    const [retirarPage, setRetirarPage] = useState(1);
    const [retirarPageCount, setRetirarPageCount] = useState(0);
    const [retirarCount, setRetirarCount] = useState(0);

    const [pendientesPage, setPendientesPage] = useState(1);
    const [pendientesPageCount, setPendientesPageCount] = useState(0);
    const [pendientesCount, setPendientesCount] = useState(0);

    const [realizadosPage, setRealizadosPage] = useState(1);
    const [realizadosPageCount, setRealizadosPageCount] = useState(0);

    const fetchData = useCallback(async () => {
        setError(null);
        try {
            const [retirarRes, pendientesRes, realizadosRes] = await Promise.all([
                // SOLUCIÓN: Petición para pedidos listos SIN mesonero
                api.get(`/pedidos/?estado=LISTO_PARA_ENTREGA&mesonero__isnull=true&page=${retirarPage}`),
                // Petición para pedidos entregados CON mesonero
                api.get(`/pedidos/?estado=ENTREGADO&mesonero__isnull=false&page=${pendientesPage}`),
                api.get(`/pagos/?ordering=-fecha_pago&page=${realizadosPage}`)
            ]);
            
            setPedidosParaRetirar(retirarRes.data.results);
            setRetirarCount(retirarRes.data.count);
            setRetirarPageCount(Math.ceil(retirarRes.data.count / 10));

            setPedidosEnMesa(pendientesRes.data.results);
            setPendientesCount(pendientesRes.data.count);
            setPendientesPageCount(Math.ceil(pendientesRes.data.count / 10));

            setPagosRealizados(realizadosRes.data.results);
            setRealizadosPageCount(Math.ceil(realizadosRes.data.count / 10));

        } catch (err) {
            setError('No se pudieron cargar los datos de caja.');
        } finally {
            setLoading(false);
        }
    }, [retirarPage, pendientesPage, realizadosPage]);

    useEffect(() => {
        setLoading(true);
        fetchData();
    }, [fetchData]);

    const handleOpenModal = (pedido) => { setPedidoAPagar(pedido); setModalOpen(true); };
    const handleCloseModal = () => { setModalOpen(false); setPedidoAPagar(null); };
    
    // --- NUEVA FUNCIÓN PARA MARCAR COMO ENTREGADO ---
    const handleMarcarEntregado = async (pedidoId) => {
        setLoading(true);
        try {
            await api.post(`/pedidos/${pedidoId}/marcar_entregado/`);
            // Refrescamos todos los datos. El pedido desaparecerá de "Para Retirar"
            // y aparecerá en "Cobrar en Mesas".
            await fetchData();
        } catch (err) {
            setError('Error al marcar el pedido como entregado.');
        } finally {
            setLoading(false);
        }
    };

    const handlePagoExitoso = () => {
        handleCloseModal();
        setLoading(true);
        fetchData().then(() => setTabIndex(2)); // Cambia a la pestaña de historial
    };

    const handlePageChange = (event, value) => {
        if (tabIndex === 0) setRetirarPage(value);
        if (tabIndex === 1) setPendientesPage(value);
        if (tabIndex === 2) setRealizadosPage(value);
    };

    if (loading) return <CircularProgress />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>Portal de Caja</Typography>
            {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}
            
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabIndex} onChange={(e, newValue) => setTabIndex(newValue)}>
                    <Tab label={`Pedidos para Retirar (${retirarCount})`} />
                    <Tab label={`Cobrar en Mesas (${pendientesCount})`} />
                    <Tab label="Historial de Pagos" />
                </Tabs>
            </Box>

            {/* Pestaña de Pedidos para Retirar */}
            <TabPanel value={tabIndex} index={0}>
                <Paper elevation={3}>
                    <List>
                        {pedidosParaRetirar.length > 0 ? (
                            pedidosParaRetirar.map((pedido, index) => (
                                <React.Fragment key={pedido.id}>
                                    <ListItem secondaryAction={
                                        <Button variant="contained" color="success" startIcon={<TakeoutDiningIcon />} onClick={() => handleMarcarEntregado(pedido.id)}>Entregar</Button>
                                    }>
                                        <ListItemText primary={`Pedido #${pedido.id} (Cliente: ${pedido.cliente?.first_name || 'N/A'})`} secondary={`Total: $${pedido.total}`} />
                                    </ListItem>
                                    {index < pedidosParaRetirar.length - 1 && <Divider />}
                                </React.Fragment>
                            ))
                        ) : ( <ListItem><ListItemText primary="No hay pedidos listos para retirar." /></ListItem> )}
                    </List>
                </Paper>
                {retirarPageCount > 1 && ( <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}> <Pagination count={retirarPageCount} page={retirarPage} onChange={handlePageChange} color="primary" /> </Box> )}
            </TabPanel>

            {/* Pestaña de Cobrar en Mesas */}
            <TabPanel value={tabIndex} index={1}>
                 <Paper elevation={3}>
                    <List>
                        {pedidosEnMesa.length > 0 ? (
                            pedidosEnMesa.map((pedido, index) => (
                                <React.Fragment key={pedido.id}>
                                    <ListItem secondaryAction={ <Button variant="contained" onClick={() => handleOpenModal(pedido)}>Procesar Pago</Button> }>
                                        <ListItemText primary={`Mesa #${pedido.mesa.numero_mesa} - Pedido #${pedido.id}`} secondary={`Total: $${pedido.total}`} />
                                    </ListItem>
                                    {index < pedidosEnMesa.length - 1 && <Divider />}
                                </React.Fragment>
                            ))
                        ) : ( <ListItem><ListItemText primary="No hay pedidos pendientes de pago en mesas." /></ListItem> )}
                    </List>
                </Paper>
                {pendientesPageCount > 1 && ( <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}> <Pagination count={pendientesPageCount} page={pendientesPage} onChange={handlePageChange} color="primary" /> </Box> )}
            </TabPanel>

            {/* Pestaña de Historial de Pagos */}
            <TabPanel value={tabIndex} index={2}>
                 <Paper elevation={3}>
                    <List>
                        {pagosRealizados.map((pago, index) => (
                            <React.Fragment key={pago.id}>
                                <ListItem secondaryAction={ <Chip icon={<CheckCircleIcon />} label="Pago Procesado" color="success" onClick={() => generateReceipt(pago)} onDelete={() => generateReceipt(pago)} deleteIcon={<PrintIcon />} sx={{ cursor: 'pointer' }} /> }>
                                    <ListItemText primary={`Pedido #${pago.pedido.id} (Mesa #${pago.pedido.mesa.numero_mesa})`} secondary={`Pagado: $${pago.monto} - ${new Date(pago.fecha_pago).toLocaleString()}`} />
                                </ListItem>
                                {index < pagosRealizados.length - 1 && <Divider />}
                            </React.Fragment>
                        ))}
                    </List>
                </Paper>
                {realizadosPageCount > 1 && ( <Box sx={{mt: 2, display: 'flex', justifyContent: 'center'}}> <Pagination count={realizadosPageCount} page={realizadosPage} onChange={handlePageChange} color="primary" /> </Box> )}
            </TabPanel>
            
            {pedidoAPagar && ( <PagoModal open={modalOpen} onClose={handleCloseModal} pedido={pedidoAPagar} onPagoExitoso={handlePagoExitoso} /> )}
        </Box>
    );
};

export default ProcesarPagosPage;