import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router';
import { Logo } from '../components/Logo';
import { tokens } from '../theme';

export function NotFoundPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        textAlign: 'center',
        p: 3,
        bgcolor: tokens.white,
      }}
    >
      <Logo />
      <Typography sx={{ fontSize: 11, fontWeight: 500, color: tokens.muted, mt: 2 }}>PAGE NOT FOUND</Typography>
      <Typography component="h1" sx={{ fontSize: 34, fontWeight: 600, color: tokens.ink }}>
        This page doesn’t exist
      </Typography>
      <Typography sx={{ fontSize: 13, color: tokens.muted }}>The link may be old, or the address has a typo.</Typography>
      <Button variant="contained" component={Link} to="/" sx={{ mt: 1 }}>
        Go to dashboard
      </Button>
    </Box>
  );
}
