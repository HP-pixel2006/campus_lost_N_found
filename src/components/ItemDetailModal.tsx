import { motion } from 'framer-motion';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import { X, MapPin, Calendar, Tag, User, MessageCircle, CheckCircle, Timer } from 'lucide-react';
import type { Item } from '../utils/types';
import { daysLeft } from '../services/supabaseData';
import type { MatchResult } from '../utils/smartMatch';

interface ItemDetailModalProps {
  item: Item | null;
  match?: MatchResult | null;
  open: boolean;
  onClose: () => void;
  onMessage: (item: Item) => void;
  onResolve?: (item: Item) => void;
  isMine: boolean;
}

export default function ItemDetailModal({ item, match, open, onClose, onMessage, onResolve, isMine }: ItemDetailModalProps) {
  if (!item) return null;
  const accent = item.type === 'lost' ? '#F59E0B' : '#10B981';
  const remaining = daysLeft(item);

  return (
    <Modal open={open} onClose={onClose} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }}
      >
        <Box className="glass-card" sx={{ borderRadius: 4, overflow: 'hidden', backgroundColor: 'rgba(11,15,25,0.92)' }}>
          <Box sx={{ position: 'relative' }}>
            <Box component="img" src={item.imageUrl} alt={item.title} sx={{ width: '100%', height: 260, objectFit: 'cover' }} />
            <Chip label={item.type === 'lost' ? 'Lost' : 'Found'} sx={{ position: 'absolute', top: 14, left: 14, backgroundColor: accent, color: '#0B0F19', fontWeight: 700 }} />
            {match && match.score >= 35 && (
              <Chip className="glow-badge" label={`${match.score}% Smart Match`} sx={{ position: 'absolute', top: 14, right: 14, backgroundColor: 'rgba(99,102,241,0.9)', color: '#fff', fontWeight: 700 }} />
            )}
          </Box>
          <Box sx={{ p: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{item.title}</Typography>
              <Button onClick={onClose} sx={{ minWidth: 'auto', color: 'text.secondary' }}><X size={18} /></Button>
            </Stack>
            <Stack direction="row" spacing={2} sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
              <Chip size="small" icon={<MapPin size={13} />} label={item.location} variant="outlined" />
              <Chip size="small" icon={<Calendar size={13} />} label={item.date} variant="outlined" />
              <Chip size="small" icon={<Tag size={13} />} label={item.category} variant="outlined" />
              <Chip size="small" icon={<Timer size={13} />} label={`Expires in ${remaining}d`} variant="outlined" />
            </Stack>
            <Typography variant="body1" sx={{ mt: 2.5, color: 'text.secondary', lineHeight: 1.7 }}>
              {item.description}
            </Typography>
            <Divider sx={{ my: 2.5 }} />
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2.5 }}>
              <User size={16} />
              <Typography variant="body2">Posted by <strong>{item.userName}</strong> · contact details stay private</Typography>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              {isMine ? (
                onResolve && item.status === 'active' && (
                  <Button fullWidth variant="contained" startIcon={<CheckCircle size={18} />}
                    onClick={() => onResolve(item)}
                    sx={{ backgroundColor: '#10B981', '&:hover': { backgroundColor: '#059669' } }}>
                    Mark as Resolved / Claimed
                  </Button>
                )
              ) : (
                <Button fullWidth variant="contained" startIcon={<MessageCircle size={18} />} onClick={() => onMessage(item)}>
                  Message {item.type === 'lost' ? 'Owner' : 'Finder'}
                </Button>
              )}
            </Stack>
          </Box>
        </Box>
      </motion.div>
    </Modal>
  );
}
