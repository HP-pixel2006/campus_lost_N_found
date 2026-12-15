import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import { X, Send, ShieldCheck } from 'lucide-react';
import type { Item } from '../utils/types';
import { useApp } from '../context/AppContext';
import * as db from '../services/supabaseData';
import type { ChatMessage } from '../utils/types';

interface ChatDrawerProps {
  item: Item | null;
  open: boolean;
  onClose: () => void;
}

const PAPER_SX = {
  width: { xs: '100%', sm: 420 },
  p: 0,
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
} as const;

export default function ChatDrawer({ item, open, onClose }: ChatDrawerProps) {
  const { user } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!item) return;
    const load = async () => {
      try {
        setMessages(await db.getMessages(item.id));
      } catch {
        // transient network error; next poll will retry
      }
    };
    load();
    const interval = setInterval(load, 2500);
    return () => clearInterval(interval);
  }, [item]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!item || !user) return null;

  const send = async () => {
    const body = draft.trim();
    if (!body) return;
    try {
      await db.addMessage({
        itemId: item.id,
        fromUserId: user.id,
        fromUserName: user.name,
        body,
      });
      setDraft('');
      setMessages(await db.getMessages(item.id));
    } catch {
      // message send failed; keep draft so the user can retry
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} slotProps={{ paper: { sx: PAPER_SX } }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <Box>
          <Typography variant="h6">Chat about: {item.title}</Typography>
          <Typography variant="caption" color="text.secondary">
            with {item.userName} · {item.type === 'lost' ? 'owner' : 'finder'}
          </Typography>
        </Box>
        <IconButton onClick={onClose}><X size={18} /></IconButton>
      </Box>

      <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1, backgroundColor: 'rgba(16,185,129,0.08)' }}>
        <ShieldCheck size={14} style={{ color: '#10B981' }} />
        <Typography variant="caption" sx={{ color: '#10B981' }}>
          Private chat — contact details stay hidden until you share them.
        </Typography>
      </Box>

      <Stack spacing={1.5} sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
        {messages.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
            Say hi! Describe your item to verify ownership, then arrange a safe public meetup spot.
          </Typography>
        )}
        {messages.map((m) => {
          const mine = m.fromUserId === user.id;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '78%' }}
            >
              <Box
                sx={{
                  px: 2, py: 1.2, borderRadius: 3,
                  borderBottomRightRadius: mine ? 0.5 : 3,
                  borderBottomLeftRadius: mine ? 3 : 0.5,
                  backgroundColor: mine ? 'rgba(99,102,241,0.85)' : 'rgba(255,255,255,0.07)',
                  border: mine ? 'none' : '1px solid rgba(255,255,255,0.1)',
                }}
              >
                {!mine && (
                  <Typography variant="caption" sx={{ display: 'block', color: '#A5B4FC', fontWeight: 600 }}>
                    {m.fromUserName}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{m.body}</Typography>
              </Box>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </Stack>

      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <TextField
          fullWidth
          placeholder="Type a message..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={send} disabled={!draft.trim()} sx={{ color: '#6366F1' }}>
                  <Send size={18} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Box>
    </Drawer>
  );
}
