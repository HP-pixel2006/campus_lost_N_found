import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import { Pencil, Trash2, CheckCircle, MessageCircle, Plus } from 'lucide-react';
import type { Item, ChatMessage } from '../utils/types';
import { useApp } from '../context/AppContext';
import * as db from '../services/supabaseData';
import MagneticButton from '../components/MagneticButton';
import ReportDrawer from '../components/ReportDrawer';
import ChatDrawer from '../components/ChatDrawer';

interface DashboardPageProps {
  onBack: () => void;
}

export default function DashboardPage({ onBack }: DashboardPageProps) {
  const { user, items, updateItem, deleteItem, refreshItems } = useApp();
  const [tab, setTab] = useState(0);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [chatItem, setChatItem] = useState<Item | null>(null);

  const myItems = useMemo(() => items.filter((i) => i.userId === user?.id), [items, user]);
  const [threads, setThreads] = useState<Array<{ itemId: string; messages: ChatMessage[] }>>([]);

  useEffect(() => {
    if (!user) return;
    db.getThreads(user.id, items).then(setThreads).catch(() => setThreads([]));
  }, [user, items]);

  if (!user) return null;

  const shown = tab === 0 ? myItems : tab === 1 ? myItems.filter((i) => i.status === 'active') : myItems.filter((i) => i.status === 'resolved');

  return (
    <Container sx={{ pt: 14, pb: 8, minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mb: 4 }}>
          <Avatar sx={{ width: 56, height: 56, backgroundColor: '#6366F1', fontSize: 18 }}>
            {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>Hi, {user.name.split(' ')[0]}</Typography>
            <Typography color="text.secondary" variant="body2">Student ID {user.studentId} · {user.email}</Typography>
          </Box>
          <MagneticButton variant="contained" startIcon={<Plus size={18} />} onClick={() => setReportOpen(true)}>
            New Report
          </MagneticButton>
        </Stack>
      </motion.div>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'My Active Posts', value: myItems.filter((i) => i.status === 'active').length },
          { label: 'Resolved', value: myItems.filter((i) => i.status === 'resolved').length },
          { label: 'Chat Threads', value: threads.length },
        ].map((s) => (
          <Grid item xs={12} sm={4} key={s.label}>
            <Card sx={{ p: 3, textAlign: 'center', borderRadius: 4 }}>
              <Typography variant="h4" sx={{ color: '#818CF8', fontWeight: 700 }}>{s.value}</Typography>
              <Typography variant="body2" color="text.secondary">{s.label}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="All Posts" />
        <Tab label="Active" />
        <Tab label="Resolved" />
        <Tab label={`Chats (${threads.length})`} />
      </Tabs>

      {tab < 3 ? (
        <Grid container spacing={3}>
          {shown.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card sx={{ borderRadius: 4, height: '100%' }}>
                  <Box component="img" src={item.imageUrl} alt={item.title} sx={{ width: '100%', height: 140, objectFit: 'cover' }} />
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Chip
                        size="small"
                        label={item.type === 'lost' ? 'Lost' : 'Found'}
                        sx={{ backgroundColor: item.type === 'lost' ? '#F59E0B' : '#10B981', color: '#0B0F19', fontWeight: 700 }}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        label={item.status === 'active' ? `${db.daysLeft(item)}d left` : 'Resolved'}
                        sx={{ color: item.status === 'active' ? 'text.secondary' : '#10B981' }}
                      />
                    </Stack>
                    <Typography variant="h6" noWrap>{item.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.location} · {item.date}</Typography>
                    <Divider sx={{ my: 1.5 }} />
                    <Stack direction="row" spacing={1}>
                      <Button size="small" startIcon={<Pencil size={14} />} onClick={() => setEditItem(item)} sx={{ color: '#A5B4FC' }}>
                        Edit
                      </Button>
                      {item.status === 'active' && (
                        <Button size="small" startIcon={<CheckCircle size={14} />} onClick={async () => { await updateItem(item.id, { status: 'resolved' }); }} sx={{ color: '#10B981' }}>
                          Resolve
                        </Button>
                      )}
                      <IconButton size="small" onClick={async () => { await deleteItem(item.id); }} sx={{ ml: 'auto', color: '#F87171' }}>
                        <Trash2 size={15} />
                      </IconButton>
                    </Stack>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
          {shown.length === 0 && (
            <Grid item xs={12}>
              <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                Nothing here yet — post your first lost or found item.
              </Typography>
            </Grid>
          )}
        </Grid>
      ) : (
        <Stack spacing={2}>
          {threads.map(({ itemId, messages }) => {
            const item = items.find((i) => i.id === itemId);
            if (!item || messages.length === 0) return null;
            const last = messages[messages.length - 1];
            return (
              <motion.div key={itemId} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <Card sx={{ borderRadius: 3, p: 2, display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer' }} onClick={() => setChatItem(item)}>
                  <MessageCircle size={22} style={{ color: '#818CF8' }} />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>{item.title}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                      {last.fromUserName === user.name ? 'You' : last.fromUserName}: {last.body}
                    </Typography>
                  </Box>
                  <Chip size="small" label={`${messages.length} msg`} variant="outlined" />
                </Card>
              </motion.div>
            );
          })}
          {threads.length === 0 && (
            <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
              No chats yet. Message a finder or owner from any item card.
            </Typography>
          )}
        </Stack>
      )}

      <Box sx={{ mt: 6, textAlign: 'center' }}>
        <Button color="inherit" onClick={onBack} sx={{ color: 'text.secondary' }}>
          Back to home
        </Button>
      </Box>

      <ReportDrawer open={reportOpen || Boolean(editItem)} editItem={editItem} onClose={() => { setReportOpen(false); setEditItem(null); }} />
      <ChatDrawer item={chatItem} open={Boolean(chatItem)} onClose={() => setChatItem(null)} />
    </Container>
  );
}
