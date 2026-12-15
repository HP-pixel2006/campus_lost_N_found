import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider, CssBaseline, Box, Typography } from '@mui/material';
import { theme } from './theme';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';

function Shell() {
  const { user, loading } = useApp();
  const [authOpen, setAuthOpen] = useState(false);
  const [page, setPage] = useState<'home' | 'dashboard'>('home');

  // Navbar / hero dispatch this event to request sign-in
  useEffect(() => {
    const open = () => setAuthOpen(true);
    window.addEventListener('clf:auth', open);
    return () => window.removeEventListener('clf:auth', open);
  }, []);

  useEffect(() => {
    if (user) setAuthOpen(false);
  }, [user]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4 }}>
          <Typography variant="h6" color="text.secondary">Loading Campus Lost & Found...</Typography>
        </motion.div>
      </Box>
    );
  }

  return (
    <div className="grain" style={{ position: 'relative', zIndex: 0 }}>
      <Navbar onOpenAuth={() => setAuthOpen(true)} onOpenDashboard={() => setPage('dashboard')} />
      <AnimatePresence mode="wait">
        {page === 'home' || !user ? (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <HomePage onOpenDashboard={() => setPage('dashboard')} />
          </motion.div>
        ) : (
          <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <DashboardPage onBack={() => setPage('home')} />
          </motion.div>
        )}
      </AnimatePresence>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <Box component="footer" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Campus Lost & Found · posts auto-expire after 15 days · built for students, by students
        </Typography>
      </Box>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppProvider>
        <Shell />
      </AppProvider>
    </ThemeProvider>
  );
}
