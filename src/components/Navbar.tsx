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
import { GraduationCap, LayoutDashboard, LogOut, Home } from 'lucide-react';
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
      <Toolbar sx={{ gap: 2 }}>
        <Box
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{ display: 'flex', alignItems: 'center', gap: 1.2, cursor: 'pointer', flexGrow: 1 }}
        >
          <Box sx={{ width: 36, height: 36, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(99,102,241,0.25)' }}>
            <GraduationCap size={20} style={{ color: '#818CF8' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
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
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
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
          </>
        ) : (
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Button variant="contained" onClick={onOpenAuth}>Sign In</Button>
          </motion.div>
        )}
      </Toolbar>
    </AppBar>
  );
}
