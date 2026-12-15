import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import { Search, Sparkles, HandHeart, ShieldCheck, Magnet } from 'lucide-react';
import HeroScene from '../components/HeroScene';
import ItemCard from '../components/ItemCard';
import MagneticButton from '../components/MagneticButton';
import ReportDrawer from '../components/ReportDrawer';
import ItemDetailModal from '../components/ItemDetailModal';
import ChatDrawer from '../components/ChatDrawer';
import { useApp } from '../context/AppContext';
import type { Item } from '../utils/types';
import { smartMatch } from '../utils/smartMatch';
import useLenis from '../utils/useLenis';

type TabKey = 'all' | 'lost' | 'found' | 'matches';

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.12, type: 'spring' as const, stiffness: 120, damping: 18 },
  }),
};

export default function HomePage({ onOpenDashboard }: { onOpenDashboard: () => void }) {
  const { items, user, updateItem, loading, error } = useApp();
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<Item | null>(null);
  const [chatItem, setChatItem] = useState<Item | null>(null);

  useLenis();

  // close smooth-scroll when modals open
  useEffect(() => {
    window.dispatchEvent(new Event(reportOpen || detailItem || chatItem ? 'clf:modal-open' : 'clf:modal-close'));
  }, [reportOpen, detailItem, chatItem]);

  const bestMatchFor = useMemo(() => {
    const map = new Map<string, { score: number; reasons: string[] }>();
    for (const a of items) {
      let best: { score: number; reasons: string[] } | null = null;
      for (const b of items) {
        if (a.type === b.type || b.status !== 'active') continue;
        const m = smartMatch(a, b);
        if (!best || m.score > best.score) best = { score: m.score, reasons: m.reasons };
      }
      if (best && best.score >= 35) map.set(a.id, best);
    }
    return map;
  }, [items]);

  const visible = useMemo(() => {
    let list = items;
    if (tab === 'lost' || tab === 'found') list = list.filter((i) => i.type === tab);
    if (tab === 'matches') list = list.filter((i) => bestMatchFor.has(i.id));
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q),
      );
    }
    return list;
  }, [items, tab, search, bestMatchFor]);

  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const matchCount = [...bestMatchFor.keys()].length;

  const handleResolve = async (item: Item) => {
    await updateItem(item.id, { status: 'resolved' });
    setDetailItem(null);
  };

  return (
    <Box id="home">
      {/* ---- HERO ---- */}
      <Box sx={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', inset: 0, opacity: 0.9 }}>
          <HeroScene />
        </Box>
        <Box sx={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 70% 30%, rgba(99,102,241,0.12), transparent 55%), radial-gradient(ellipse at 20% 80%, rgba(16,185,129,0.08), transparent 50%)',
        }} />

        <Container sx={{ position: 'relative', zIndex: 2, textAlign: { xs: 'center', md: 'left' } }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
                <Stack direction="row" spacing={1} justifyContent={{ xs: 'center', md: 'flex-start' }} sx={{ mb: 2 }}>
                  <ChipSmall icon={<Sparkles size={13} />} label="Smart Matching" />
                  <ChipSmall icon={<ShieldCheck size={13} />} label="Private Chat" />
                  <ChipSmall icon={<Magnet size={13} />} label="15-Day Auto Cleanup" />
                </Stack>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1}>
                <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: '2.6rem', md: '4.2rem' }, letterSpacing: '-0.03em' }}>
                  Lost something
                  <br />
                  on campus?{' '}
                  <span className="text-gradient">We find it.</span>
                </Typography>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}>
                <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary', fontWeight: 400, maxWidth: 560, mx: { xs: 'auto', md: 0 } }}>
                  Report lost items, post what you've found, and let our Smart Match engine
                  reunite owners with their things — safely and privately.
                </Typography>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4, justifyContent: { xs: 'center', md: 'flex-start' } }}>
                  <MagneticButton variant="contained" size="large" onClick={() => (user ? setReportOpen(true) : window.dispatchEvent(new CustomEvent('clf:auth')))}>
                    Report an Item
                  </MagneticButton>
                  <MagneticButton variant="outlined" size="large" color="inherit" onClick={() => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth' })}>
                    Browse Items
                  </MagneticButton>
                </Stack>
              </motion.div>
            </Grid>
          </Grid>
        </Container>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
          style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)' }}
        >
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
            <Typography variant="caption" color="text.secondary">scroll</Typography>
          </motion.div>
        </motion.div>
      </Box>

      {/* ---- STATS ---- */}
      <Container id="stats" sx={{ py: 8 }}>
        <Grid container spacing={3}>
          {[
            { label: 'Active Lost Reports', value: lostCount, color: '#F59E0B' },
            { label: 'Items Found', value: foundCount, color: '#10B981' },
            { label: 'Smart Matches', value: matchCount, color: '#6366F1' },
          ].map((s, i) => (
            <Grid item xs={12} sm={4} key={s.label}>
              <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}>
                <Box className="glass-card" sx={{ p: 3, borderRadius: 4, textAlign: 'center' }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: s.color }}>{s.value}</Typography>
                  <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ---- FEED ---- */}
      <Container id="browse" sx={{ py: 6 }}>
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <Typography variant="h3" sx={{ mb: 1 }}>Browse Items</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Every post auto-expires 15 days after it was created.
          </Typography>
        </motion.div>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 4, alignItems: { sm: 'center' } }}>
          <Tabs value={tab} onChange={(_, v: TabKey) => setTab(v)} variant="scrollable" scrollButtons="auto">
            <Tab value="all" label={`All (${items.length})`} />
            <Tab value="lost" label={`Lost (${lostCount})`} sx={{ '&.Mui-selected': { color: '#F59E0B' } }} />
            <Tab value="found" label={`Found (${foundCount})`} sx={{ '&.Mui-selected': { color: '#10B981' } }} />
            <Tab value="matches" label={`Smart Matches (${matchCount})`} icon={<Sparkles size={16} />} iconPosition="start" />
          </Tabs>
          <Box sx={{ flexGrow: 1 }} />
          <Box className="glass-card" sx={{ borderRadius: 3, px: 2, py: 0.5, display: 'flex', alignItems: 'center', minWidth: 240 }}>
            <Search size={16} style={{ color: '#94A3B8' }} />
            <Box
              component="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items..."
              sx={{ border: 'none', outline: 'none', background: 'transparent', color: 'text.primary', px: 1.5, py: 1.2, width: '100%', fontSize: 14, fontFamily: 'inherit' }}
            />
          </Box>
        </Stack>

        <Grid container spacing={3}>
          {loading && (
            <Grid item xs={12} sx={{ textAlign: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#6366F1' }} />
            </Grid>
          )}
          {error && !loading && (
            <Grid item xs={12}>
              <Typography color="error" align="center" sx={{ py: 4 }}>{error}</Typography>
            </Grid>
          )}
          {visible.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <ItemCard
                item={item}
                match={bestMatchFor.get(item.id) ?? null}
                isMine={user?.id === item.userId}
                onOpen={setDetailItem}
                onMessage={(i) => (user ? setChatItem(i) : window.dispatchEvent(new CustomEvent('clf:auth')))}
              />
            </Grid>
          ))}
        </Grid>
        {visible.length === 0 && !loading && !error && (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 8 }}>
            {tab === 'matches' ? 'No smart matches yet — post an item and the engine will scan for pairs.' : 'No items found.'}
          </Typography>
        )}
      </Container>

      {/* ---- HOW IT WORKS ---- */}
      <Container id="how-it-works" sx={{ py: 10 }}>
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <Typography variant="h3" align="center" sx={{ mb: 1 }}>How it works</Typography>
          <Typography align="center" color="text.secondary" sx={{ mb: 6 }}>Three steps between "gone" and "got it back".</Typography>
        </motion.div>
        <Grid container spacing={4}>
          {[
            { icon: <HandHeart size={28} />, title: 'Report it', text: 'Post a lost or found item in under a minute — photo, location, description. It stays live for 15 days.' },
            { icon: <Sparkles size={28} />, title: 'Smart Match scans', text: 'Our engine compares keywords, category, and location to pair lost reports with found items automatically.' },
            { icon: <ShieldCheck size={28} />, title: 'Chat & reclaim', text: 'Verify ownership in a private in-app chat — no phone numbers or emails exposed — and meet somewhere public.' },
          ].map((s, i) => (
            <Grid item xs={12} md={4} key={s.title}>
              <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}>
                <Box className="glass-card" sx={{ p: 4, borderRadius: 4, height: '100%' }}>
                  <Box sx={{ width: 56, height: 56, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(99,102,241,0.15)', mb: 2 }}>
                    {s.icon}
                  </Box>
                  <Typography variant="h6" sx={{ mb: 1 }}>{s.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{s.text}</Typography>
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <Typography variant="h4" sx={{ mb: 3 }}>Ready to reunite with your stuff?</Typography>
            <MagneticButton variant="contained" size="large" onClick={() => (user ? setReportOpen(true) : window.dispatchEvent(new CustomEvent('clf:auth')))}>
              Report an Item
            </MagneticButton>
            {user && (
              <Button color="inherit" sx={{ ml: 2 }} onClick={onOpenDashboard}>
                Manage my posts
              </Button>
            )}
          </motion.div>
        </Box>
      </Container>

      <ReportDrawer open={reportOpen} onClose={() => setReportOpen(false)} />
      <ItemDetailModal
        item={detailItem}
        match={detailItem ? bestMatchFor.get(detailItem.id) ?? null : null}
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        onMessage={(i) => { setDetailItem(null); setChatItem(i); }}
        onResolve={handleResolve}
        isMine={detailItem ? user?.id === detailItem.userId : false}
      />
      <ChatDrawer item={chatItem} open={Boolean(chatItem)} onClose={() => setChatItem(null)} />
    </Box>
  );
}

function ChipSmall({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <Box className="glass-card" sx={{ px: 1.6, py: 0.6, borderRadius: 99, display: 'flex', alignItems: 'center', gap: 0.7, fontSize: 13, color: '#A5B4FC' }}>
      {icon}
      {label}
    </Box>
  );
}
