import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import { X, UploadCloud } from 'lucide-react';
import type { Item, ItemType } from '../utils/types';
import { CATEGORIES, CAMPUS_LOCATIONS } from '../utils/types';
import { useApp } from '../context/AppContext';
import CircularProgress from '@mui/material/CircularProgress';

interface ReportDrawerProps {
  open: boolean;
  onClose: () => void;
  editItem?: Item | null;
}

const PAPER_SX = {
  width: { xs: '100%', sm: 480 },
  p: 3,
  backgroundImage: 'linear-gradient(160deg, rgba(99,102,241,0.08), rgba(11,15,25,0.9) 45%)',
} as const;

const EMPTY = {
  type: 'lost' as ItemType,
  title: '',
  category: CATEGORIES[0],
  description: '',
  location: CAMPUS_LOCATIONS[0],
  date: new Date().toISOString().slice(0, 10),
  imageUrl: '',
};

export default function ReportDrawer({ open, onClose, editItem }: ReportDrawerProps) {
  const { user, addItem, updateItem, uploadImage } = useApp();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(() =>
    editItem
      ? {
          type: editItem.type,
          title: editItem.title,
          category: editItem.category,
          description: editItem.description,
          location: editItem.location,
          date: editItem.date,
          imageUrl: editItem.imageUrl,
        }
      : { ...EMPTY },
  );

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      set({ imageUrl: await fileToCompressedDataUrl(file) });
    } catch {
      setError('Could not read that image. Try a different photo.');
    }
  };

  const canSubmit = form.title.trim() && form.description.trim() && user && !busy;

  const handleSubmit = async () => {
    if (!user || !canSubmit) return;
    setBusy(true);
    setError('');
    try {
      let imageUrl = form.imageUrl;
      // Upload local previews to storage; keep existing URLs as-is.
      if (imageUrl.startsWith('data:')) {
        imageUrl = await uploadImage(imageUrl);
      }
      if (editItem) {
        await updateItem(editItem.id, { ...form, imageUrl });
      } else {
        await addItem({ ...form, imageUrl, userId: user.id, userName: user.name });
      }
      onClose();
      setStep(0);
      setForm({ ...EMPTY });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const steps = ['Details', 'Description', 'Photo'];

/**
 * Phone cameras produce multi-MB images (and iOS may hand over HEIC).
 * Downscale to a reasonable JPEG data URL so preview + upload stay reliable.
 */
async function fileToCompressedDataUrl(file: File, maxDim = 1600): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    // Decode failed (e.g. unusual format) — fall back to the raw file.
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('read failed'));
      reader.readAsDataURL(file);
    });
  }
}

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: PAPER_SX } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">{editItem ? 'Edit Post' : 'Report an Item'}</Typography>
        <IconButton onClick={onClose}><X size={18} /></IconButton>
      </Box>

      <Stepper activeStep={step} sx={{ mb: 3 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {step === 0 && (
        <Stack spacing={2.5} component={motion.div} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <FormControl>
            <FormLabel>What are you reporting?</FormLabel>
            <RadioGroup row value={form.type} onChange={(e) => set({ type: e.target.value as ItemType })}>
              <FormControlLabel value="lost" control={<Radio />} label="I lost something" />
              <FormControlLabel value="found" control={<Radio />} label="I found something" />
            </RadioGroup>
          </FormControl>
          <TextField label="Title" value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Black Nike backpack" />
          <TextField label="Category" select value={form.category} onChange={(e) => set({ category: e.target.value })}>
            {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField label="Campus Location" select value={form.location} onChange={(e) => set({ location: e.target.value })}>
            {CAMPUS_LOCATIONS.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
          </TextField>
          <TextField label="Date" type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} InputLabelProps={{ shrink: true }} />
        </Stack>
      )}

      {step === 1 && (
        <Stack spacing={2.5} component={motion.div} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <TextField
            label="Description"
            multiline
            rows={6}
            value={form.description}
            onChange={(e) => set({ description: e.target.value })}
            placeholder="Describe the item, any identifying details, and where exactly it was lost or found..."
          />
          <Typography variant="caption" color="text.secondary">
            Tip: mentioning colors, brands, and contents helps our Smart Match engine find the other side of your report.
          </Typography>
        </Stack>
      )}

      {step === 2 && (
        <Stack spacing={2.5} component={motion.div} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Box
            component="label"
            sx={{
              display: 'block',
              border: '2px dashed rgba(255,255,255,0.15)',
              borderRadius: 3,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': { borderColor: '#6366F1', backgroundColor: 'rgba(99,102,241,0.06)' },
            }}
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => { void handleImage(e.target.files?.[0]); e.target.value = ''; }}
              style={{
                position: 'absolute', width: 1, height: 1,
                opacity: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)',
              }}
            />
            <UploadCloud size={32} style={{ margin: '0 auto 8px', color: '#6366F1' }} />
            <Typography variant="body2">Tap to add a photo</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Choose from your gallery or take a new photo
            </Typography>
          </Box>
          {form.imageUrl && (
            <Box component="img" src={form.imageUrl} alt="preview" sx={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 2 }} />
          )}
        </Stack>
      )}

      {error && <Typography color="error" variant="body2" sx={{ mt: 2 }}>{error}</Typography>}

      <Box sx={{ mt: 'auto', pt: 3, display: 'flex', gap: 1.5 }}>
        {step > 0 && (
          <Button fullWidth onClick={() => setStep((s) => s - 1)} sx={{ color: 'text.secondary' }}>
            Back
          </Button>
        )}
        {step < 2 ? (
          <Button
            fullWidth
            variant="contained"
            disabled={!form.title.trim()}
            onClick={() => setStep((s) => s + 1)}
          >
            Continue
          </Button>
        ) : (
          <Button fullWidth variant="contained" disabled={!canSubmit} onClick={handleSubmit} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {busy ? 'Saving...' : editItem ? 'Save Changes' : 'Publish Report'}
          </Button>
        )}
      </Box>
    </Drawer>
  );
}
