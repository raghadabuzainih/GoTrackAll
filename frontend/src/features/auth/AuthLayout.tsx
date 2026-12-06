import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Logo } from '../../components/Logo';
import { tokens } from '../../theme';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** Logo + centered card, used by the login and register pages. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '28px',
        p: 2,
        bgcolor: tokens.white,
      }}
    >
      <Logo size={36} textSize={24} />
      <Paper variant="outlined" sx={{ width: '100%', maxWidth: 420, p: { xs: '24px', sm: '32px' } }}>
        <Typography component="h1" sx={{ fontSize: 26, fontWeight: 600, color: tokens.ink, lineHeight: 1.3 }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 13, color: tokens.muted, mt: '6px', mb: '24px' }}>{subtitle}</Typography>
        {children}
      </Paper>
    </Box>
  );
}
