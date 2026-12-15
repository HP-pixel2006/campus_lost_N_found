import { createTheme, alpha } from '@mui/material/styles';

export const COLORS = {
  navy: '#0B0F19',
  navySoft: '#111827',
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.10)',
  indigo: '#6366F1',
  mint: '#10B981',
  amber: '#F59E0B',
  text: '#F1F5F9',
  textDim: '#94A3B8',
};

export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: COLORS.navy, paper: COLORS.navySoft },
    primary: { main: COLORS.indigo },
    secondary: { main: COLORS.mint },
    warning: { main: COLORS.amber },
    text: { primary: COLORS.text, secondary: COLORS.textDim },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Space Grotesk", "Outfit", system-ui, sans-serif',
    h2: { fontWeight: 700, lineHeight: 1.15 },
    h3: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: alpha('#FFFFFF', 0.05),
          border: `1px solid ${COLORS.glassBorder}`,
          backdropFilter: 'blur(18px)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: alpha('#FFFFFF', 0.05),
          border: `1px solid ${COLORS.glassBorder}`,
          backdropFilter: 'blur(18px)',
        },
      },
    },
    MuiButton: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiChip: { styleOverrides: { root: { backdropFilter: 'blur(8px)' } } },
  },
});

export default theme;
