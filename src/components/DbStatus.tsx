import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { Database, Zap } from 'lucide-react';
import type { SyncEvent } from '../context/AppContext';

interface DbStatusProps {
  totalItems: number;
  events: SyncEvent[];
  loading: boolean;
}

/** Live "records stored + sync active" indicator for the navbar. */
export default function DbStatus({ totalItems, events, loading }: DbStatusProps) {
  const [pulse, setPulse] = useState(false);
  const [lastEvent, setLastEvent] = useState<SyncEvent | null>(null);

  useEffect(() => {
    if (!events.length) return;
    const latest = events[0];
    if (latest.at > Date.now() - 4000) {
      setPulse(true);
      setLastEvent(latest);
      const t = setTimeout(() => setPulse(false), 2500);
      return () => clearTimeout(t);
    }
  }, [events]);

  const secondsAgo = lastEvent ? Math.round((Date.now() - lastEvent.at) / 1000) : null;

  return (
    <Tooltip
      title={
        lastEvent && pulse
          ? `Live sync active — last change: ${lastEvent.kind.toLowerCase()} on ${lastEvent.table === 'items' ? 'items' : 'chat'}`
          : 'Live sync active — all users share the same database'
      }
      arrow
    >
      <Box
        sx={{
          display: 'flex', alignItems: 'center', gap: 1,
          px: 1.6, py: 0.7, borderRadius: 99,
          border: '1px solid rgba(255,255,255,0.12)',
          backgroundColor: pulse ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)',
          transition: 'background-color 0.4s ease',
          cursor: 'default',
        }}
      >
        {loading ? (
          <CircularProgress size={13} sx={{ color: '#818CF8' }} />
        ) : (
          <Database size={14} style={{ color: '#818CF8' }} />
        )}
        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary', whiteSpace: 'nowrap' }}>
          {loading ? 'syncing' : `${totalItems} live record${totalItems === 1 ? '' : 's'}`}
        </Typography>
        <AnimatePresence>
          {pulse && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <Zap size={13} style={{ color: '#10B981' }} />
            </motion.span>
          )}
        </AnimatePresence>
        <Box
          component="span"
          sx={{
            width: 7, height: 7, borderRadius: '50%',
            backgroundColor: pulse ? '#10B981' : '#34D399',
            boxShadow: pulse ? '0 0 8px #10B981' : 'none',
            transition: 'box-shadow 0.3s ease',
          }}
        />
      </Box>
    </Tooltip>
  );
}
