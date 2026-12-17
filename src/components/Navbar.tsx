import { useState } from 'react';
import { motion } from 'framer-motion';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import { GraduationCap, LayoutDashboard, LogOut, Home, Menu as MenuIcon, X, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import DbStatus from './DbStatus';
import { scrollToSection } from '../utils/useLenis';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
}

export default function Navbar({ onOpenAuth, onOpenDashboard }: NavbarProps) {
  const { user, items, signOut, liveEvents, loading } = useApp();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (id: string) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  const mobileMenu = (
    <Drawer
      anchor="right"
      open={mobileOpen}
      onClose={() => setMobileOpen(false)}
      slotProps={{ paper: { sx: { width: 280, p: 2, backgroundColor: 'rgba(11,15,25,0.97)' } } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2" color="text.secondary">Menu</Typography>
        <IconButton onClick={() => setMobileOpen(false)}><X size={18} /></IconButton>
      </Box>
      <Divider sx={{ mb: 2 }} />
      <Stack spacing={1}>
        <Button color="inherit" startIcon={<Home size={18} />} onClick={() => go('home')} sx={{ justifyContent: 'flex-start' }}>Home</Button>
        <Button color="inherit" onClick={() => go('browse')} sx={{ justifyContent: 'flex-start' }}>Browse Items</Button>
        <Button color="inherit" onClick={() => go('how-it-works')} sx={{ justifyContent: 'flex-start' }}>How It Works</Button>
        {user && (
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => { setMobileOpen(false); onOpenDashboard(); }} sx={{ mt: 1 }}>
            My Dashboard
          </Button>
        )}
        {!user && (
          <Button variant="contained" onClick={() => { setMobileOpen(false); onOpenAuth(); }} sx={{ mt: 1 }}>
            Sign In
          </Button>
        )}
      </Stack>
      <Box sx={{ mt: 3 }}>
        <DbStatus totalItems={items.length} events={liveEvents} loading={loading} />
      </Box>
    </Drawer>
  );

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(11,15,25,0.7)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {mobileMenu}
      <Toolbar sx={{ gap: 1.5 }}>
        <Box
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer', flexGrow: 1, minWidth: 0 }}
        >
          <Box sx={{ width: 36, height: 36, flexShrink: 0, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(99,102,241,0.25)' }}>
            <GraduationCap size={20} style={{ color: '#818CF8' }} />
          </Box>
          <Typography variant="h6" noWrap sx={{ fontWeight: 700, letterSpacing: '-0.02em', fontSize: { xs: '1.05rem', md: '1.25rem' } }}>
            Campus <span className="text-gradient">Lost & Found</span>
          </Typography>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, alignItems: 'center' }}>
          <DbStatus totalItems={items.length} events={liveEvents} loading={loading} />
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
          <Button color="inherit" startIcon={<Home size={16} />} onClick={() => scrollToSection('home')}>Home</Button>
          <Button color="inherit" onClick={() => scrollToSection('browse')}>Browse</Button>
          <Button color="inherit" onClick={() => scrollToSection('how-it-works')}>How It Works</Button>
        </Box>

        {user ? (
          <>
            <Button variant="contained" onClick={onOpenDashboard} startIcon={<LayoutDashboard size={16} />} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Dashboard
            </Button>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              <Avatar sx={{ width: 34, height: 34, backgroundColor: '#6366F1', fontSize: 14 }}>
                {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </Avatar>
            </IconButton>
            <Menu open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2">{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.studentId}</Typography>
              </Box>
              <MenuItem onClick={() => { setAnchorEl(null); onOpenDashboard(); }}>
                <ListItemIcon><LayoutDashboard size={16} /></ListItemIcon>My Posts
              </MenuItem>
              <MenuItem onClick={() => { setAnchorEl(null); void signOut(); }}>
                <ListItemIcon><LogOut size={16} /></ListItemIcon>Sign Out
              </MenuItem>
            </Menu>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: 'none' }, color: 'text.primary' }}
              aria-label="Open menu"
            >
              <MenuIcon size={22} />
            </IconButton>
          </>
        ) : (
          <>
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              style={{ display: undefined }}
              className="hidden sm:block"
            >
              <Button variant="contained" onClick={onOpenAuth}>Sign In</Button>
            </motion.div>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: 'none' }, color: 'text.primary' }}
              aria-label="Open menu"
            >
              <MenuIcon size={22} />
            </IconButton>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
