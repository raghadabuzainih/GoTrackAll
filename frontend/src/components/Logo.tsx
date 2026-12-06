import { Box, Typography } from '@mui/material';
import logoUrl from '../assets/logo.svg';
import { tokens } from '../theme';

type LogoProps = {
  /** Size of the square mark in px (the design uses 30 in the sidebar) */
  size?: number;
  /** Font size of the "GoTrackAll" wordmark; 0 hides it */
  textSize?: number;
};

/** The GoTrackAll mark (teal tile with the looping route) and wordmark. */
export function Logo({ size = 30, textSize = 22 }: LogoProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <Box component="img" src={logoUrl} alt="" width={size} height={size} sx={{ display: 'block' }} />
      {textSize > 0 && (
        <Typography sx={{ fontSize: textSize, fontWeight: 600, color: tokens.ink, lineHeight: 1.45 }}>
          GoTrackAll
        </Typography>
      )}
    </Box>
  );
}
