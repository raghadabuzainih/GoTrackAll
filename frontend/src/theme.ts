import { createTheme } from '@mui/material/styles';

/**
 * The design's color tokens (from the Figma "Interface system" frame).
 * Use them in sx props, e.g. sx={{ color: tokens.muted }}.
 */
export const tokens = {
  ink: '#243A34',
  muted: '#687970',
  faint: '#B8C4BC',
  teal: '#285F54',
  bg: '#F7F8F6',
  surface: '#FFFFFF',
  line: '#E2E8E3',
  rowLine: '#EDF1ED',
  tableHead: '#F4F7F4',
  sage: '#E5EEE8',
  barLight: '#D0E0D5',
  checkbox: '#BFCBC2',
  amber: '#A87532',
  amberBg: '#FBF1DF',
  rose: '#B45B50',
  roseBg: '#F9EAE7',
  dangerBg: '#F9EAE7',
  neutralBg: '#F0F2EF',
  white: '#FFFFFF',
};

export const FONT_FAMILY = '"Segoe UI", sans-serif';

// App-wide colors, shapes and fonts. Change them here to restyle the whole app.
export const theme = createTheme({
  palette: {
    primary: { main: tokens.teal, contrastText: tokens.white },
    error: { main: tokens.rose },
    warning: { main: tokens.amber },
    success: { main: tokens.teal },
    text: { primary: tokens.ink, secondary: tokens.muted },
    divider: tokens.line,
    background: { default: tokens.white, paper: tokens.white },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    button: { textTransform: 'none', fontWeight: 500, fontSize: 13 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, padding: '9px 16px', lineHeight: 1.45 },
        // "Button / secondary": white with a thin border
        outlined: {
          backgroundColor: tokens.white,
          borderColor: tokens.line,
          color: tokens.ink,
          '&:hover': { backgroundColor: tokens.bg, borderColor: tokens.line },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        outlined: { borderColor: tokens.line, borderRadius: 12 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: tokens.white,
          borderRadius: 8,
          fontSize: 13,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.line },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: tokens.checkbox },
        },
        input: { padding: '11.5px 16px' },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 12, border: `1px solid ${tokens.line}`, boxShadow: 'none' } },
    },
    MuiMenu: {
      styleOverrides: { paper: { border: `1px solid ${tokens.line}`, boxShadow: '0 8px 24px rgba(35,53,50,0.08)' } },
    },
    MuiMenuItem: { styleOverrides: { root: { fontSize: 13 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: tokens.ink, fontSize: 11 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 9, fontSize: 13 } } },
  },
});
