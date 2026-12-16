import { useState } from 'react';
import { motion } from 'framer-motion';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { GraduationCap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuthError } from '../services/supabaseData';

const DEMO_ACCOUNTS = [
  { email: 'alex@campus.edu', label: 'Alex Osei' },
  { email: 'priya@campus.edu', label: 'Priya Nair' },
  { email: 'jordan@campus.edu', label: 'Jordan Patel' },
  { email: 'maya@campus.edu', label: 'Maya Chen' },
];

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const { signIn, signUp } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [form, setForm] = useState({ name: '', email: '', studentId: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async () => {
    setError('');
    if (mode === 'signup' && (!form.name.trim() || !form.studentId.trim())) {
      setError('Please fill in all fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn(form.email, form.password);
      } else {
        await signUp(form.name, form.email, form.studentId, form.password);
      }
      setForm({ name: '', email: '', studentId: '', password: '' });
      onClose();
    } catch (e) {
      if (e instanceof AuthError) {
        setError(e.message);
      } else {
        setError('Could not connect. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2, backdropFilter: 'blur(6px)' }}>
      <motion.div initial={{ opacity: 0, y: 32, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 280, damping: 26 }}>
        <Box className="glass-card" sx={{ width: 420, maxWidth: '100%', borderRadius: 4, p: 4, backgroundColor: 'rgba(11,15,25,0.92)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(99,102,241,0.2)' }}>
              <GraduationCap size={24} style={{ color: '#818CF8' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {mode === 'signin' ? 'Welcome back' : 'Join Campus Lost & Found'}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Sign in with your college email and student ID to report and message safely.
          </Typography>

          <Tabs value={mode} onChange={(_, v) => setMode(v)} sx={{ mb: 2.5 }}>
            <Tab value="signin" label="Sign In" />
            <Tab value="signup" label="Sign Up" />
          </Tabs>

          <Stack spacing={2}>
            {mode === 'signup' && (
              <>
                <TextField label="Full Name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
                <TextField label="Student ID" value={form.studentId} onChange={(e) => set({ studentId: e.target.value })} placeholder="e.g. S10234" />
              </>
            )}
            <TextField label="College Email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@campus.edu" />
            <TextField
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => set({ password: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && !busy && submit()}
            />
            {error && <Alert severity="error" variant="outlined">{error}</Alert>}
            <Button variant="contained" size="large" onClick={submit} disabled={busy} startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}>
              {busy ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </Button>
            {mode === 'signin' && !busy && (
              <Box sx={{ pt: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, textAlign: 'center' }}>
                  or try a demo account (password: campus123)
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, justifyContent: 'center' }}>
                  {DEMO_ACCOUNTS.map((d) => (
                    <Box
                      key={d.email}
                      onClick={() => set({ email: d.email, password: 'campus123' })}
                      sx={{
                        px: 1.4, py: 0.5, borderRadius: 99, fontSize: 12, cursor: 'pointer',
                        border: '1px solid rgba(99,102,241,0.4)', color: '#A5B4FC',
                        '&:hover': { backgroundColor: 'rgba(99,102,241,0.15)' },
                      }}
                    >
                      {d.label}
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </Stack>
        </Box>
      </motion.div>
    </Modal>
  );
}
