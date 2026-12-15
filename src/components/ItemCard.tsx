import { motion } from 'framer-motion';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { MapPin, Calendar, MessageCircle, Timer, Link2 } from 'lucide-react';
import type { Item } from '../utils/types';
import { daysLeft } from '../services/supabaseData';
import type { MatchResult } from '../utils/smartMatch';

interface ItemCardProps {
  item: Item;
  match?: MatchResult | null;
  isMine: boolean;
  onOpen: (item: Item) => void;
  onMessage: (item: Item) => void;
  onResolve?: (item: Item) => void;
}

const TYPE_STYLES = {
  lost: { color: '#F59E0B', label: 'Lost' },
  found: { color: '#10B981', label: 'Found' },
} as const;

export default function ItemCard({ item, match, isMine, onOpen, onMessage, onResolve }: ItemCardProps) {
  const style = TYPE_STYLES[item.type];
  const remaining = daysLeft(item);

  return (
    <motion.div
      layoutId={`item-${item.id}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      whileHover={{ y: -6 }}
    >
      <Card
        onClick={() => onOpen(item)}
        sx={{ cursor: 'pointer', overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}
      >
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="170"
            image={item.imageUrl}
            alt={item.title}
            sx={{ objectFit: 'cover' }}
          />
          <Chip
            size="small"
            label={style.label}
            sx={{
              position: 'absolute', top: 10, left: 10,
              backgroundColor: style.color, color: '#0B0F19', fontWeight: 700,
            }}
          />
          {match && match.score >= 35 && (
            <Chip
              size="small"
              className="glow-badge"
              icon={<Link2 style={{ fontSize: 14 }} />}
              label={`${match.score}% Smart Match`}
              sx={{
                position: 'absolute', top: 10, right: 10,
                backgroundColor: 'rgba(99,102,241,0.9)', color: '#fff', fontWeight: 700,
              }}
            />
          )}
          <Chip
            size="small"
            icon={<Timer style={{ fontSize: 13, color: 'inherit' }} />}
            label={`Expires in ${remaining} day${remaining === 1 ? '' : 's'}`}
            sx={{
              position: 'absolute', bottom: 10, right: 10,
              backgroundColor: 'rgba(11,15,25,0.75)', color: '#94A3B8', fontSize: 12,
            }}
          />
        </Box>
        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="h6" noWrap sx={{ fontWeight: 600 }}>{item.title}</Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'text.secondary' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <MapPin size={14} />
              <Typography variant="caption">{item.location}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Calendar size={14} />
              <Typography variant="caption">{item.date}</Typography>
            </Box>
          </Box>
          <Box sx={{ mt: 'auto', pt: 1, display: 'flex', gap: 1 }}>
            {isMine ? (
              onResolve && (
                <Button
                  size="small"
                  fullWidth
                  variant="outlined"
                  onClick={(e) => { e.stopPropagation(); onResolve(item); }}
                  sx={{ borderColor: '#10B981', color: '#10B981' }}
                >
                  Mark Resolved
                </Button>
              )
            ) : (
              <Button
                size="small"
                fullWidth
                variant="outlined"
                startIcon={<MessageCircle size={16} />}
                onClick={(e) => { e.stopPropagation(); onMessage(item); }}
                sx={{ borderColor: 'rgba(99,102,241,0.5)', color: '#A5B4FC' }}
              >
                Message {item.type === 'lost' ? 'Owner' : 'Finder'}
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
}
