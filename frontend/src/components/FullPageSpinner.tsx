import { Box, CircularProgress } from '@mui/material';

/** Shown while the app checks whether the user is logged in. */
export function FullPageSpinner() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress aria-label="Loading" />
    </Box>
  );
}
