import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  AppBar, Box, CssBaseline, Drawer, IconButton, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Toolbar, Typography, Divider, Tooltip, Avatar, Menu, MenuItem,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Logout from '@mui/icons-material/Logout';

// Iconos
import DashboardIcon from '@mui/icons-material/Dashboard';
import SupervisedUserCircleIcon from '@mui/icons-material/SupervisedUserCircle';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';
import InventoryIcon from '@mui/icons-material/Inventory';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import SoupKitchenIcon from '@mui/icons-material/SoupKitchen';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import miLogo from "./../assets/images/logota.png";

const drawerWidth = 240;

const menuItems = {
  ADMIN: [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
    { text: 'Gestión de Usuarios', icon: <SupervisedUserCircleIcon />, path: '/admin/usuarios' },
    { text: 'Gestión de Mesas', icon: <TableRestaurantIcon />, path: '/admin/mesas' },
    { text: 'Inventario', icon: <InventoryIcon />, path: '/admin/inventario/ingredientes' },
    { text: 'Análisis CRM', icon: <AssessmentIcon />, path: '/admin/crm' },
  ],
  MESONERO: [
    { text: 'Mis Mesas', icon: <TableRestaurantIcon />, path: '/mesonero/mesas' },
    { text: 'Pedidos Activos', icon: <FastfoodIcon />, path: '/mesonero/ordenes' },
  ],
  CAJA: [
    { text: 'Procesar Pagos', icon: <PointOfSaleIcon />, path: '/caja/pagos' },
  ],
  COCINA: [
    { text: 'Cola de Órdenes', icon: <SoupKitchenIcon />, path: '/cocina/ordenes' },
  ],
  CLIENTE: [
    { text: 'Menú', icon: <RestaurantMenuIcon />, path: '/cliente/menu' },
    { text: 'Carrito', icon: <ShoppingCartIcon />, path: '/cliente/carrito' },
    { text: 'Estado de mi Pedido', icon: <FastfoodIcon />, path: '/cliente/estado' },
    { text: 'Encuesta', icon: <RateReviewOutlinedIcon />, path: '/cliente/encuesta' },
  ],
};

function Layout(props) {
  const { window, children } = props;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);
  
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorElUser(null);

  const handleLogout = () => {
    handleCloseUserMenu(); // Cierra el menú primero
    logout();
    navigate('/login');
  };

  const drawer = (
    <div>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', my: 2 }}>
        <img src={miLogo} alt="Logo Empresa" style={{ width: 'auto', height: '140px', marginBottom: '8px' }} />
        <Typography variant="h6" noWrap component="div">
          Hestia ERP
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {user && menuItems[user.role] ? (
          menuItems[user.role].map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={RouterLink} to={item.path}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))
        ) : null}
      </List>
    </div>
  );

  const container = window !== undefined ? () => window().document.body : undefined;

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {props.title || 'Dashboard'}
          </Typography>
          
          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="Opciones de usuario">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                {/* Usamos las iniciales del email como fallback para el Avatar */}
                <Avatar alt={user?.email.toUpperCase()}>{user?.email.substring(0, 1).toUpperCase()}</Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: '45px' }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
              keepMounted
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {/* --- SOLUCIÓN: AÑADIR ESTE BLOQUE --- */}
              <MenuItem disabled sx={{ opacity: '1 !important' }}>
                <ListItemText
                  primary={user?.email || 'Cargando...'}
                  secondary={`Tipo de Usuario: ${user?.role}`}                  
                  // Esto permite que el email se muestre en varias líneas si es muy largo
                  primaryTypographyProps={{ style: { whiteSpace: 'normal' } }}
                />
              </MenuItem>
              <Divider />
              {/* --- FIN DE LA SOLUCIÓN --- */}

              <MenuItem onClick={handleLogout}>
                <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                <Typography textAlign="center">Cerrar Sesión</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          container={container}
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}>
        <Toolbar /> 
        {children}
      </Box>
    </Box>
  );
}

export default Layout;