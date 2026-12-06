import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../theme';

type SummaryCardProps = {
  title: string;
  value: ReactNode;
  detail: string;
};

/** "Card / Summary": a label, one big number and a short green line. */
export function SummaryCard({ title, value, detail }: SummaryCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{ minHeight: 136, px: '22px', py: '20px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}
    >
      <Typography sx={{ fontSize: 13, fontWeight: 500, color: tokens.muted, lineHeight: 1.45 }}>{title}</Typography>
      <Typography sx={{ fontSize: { xs: 26, sm: 30 }, fontWeight: 600, color: tokens.ink, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
      <Typography sx={{ fontSize: 12, color: tokens.teal, lineHeight: 1.45 }}>{detail}</Typography>
    </Paper>
  );
}

/** A row of summary cards: side by side on wide screens, 2 per row on tablets, stacked on phones. */
export function SummaryCards({ children, columns = 3 }: { children: ReactNode; columns?: 3 | 4 }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: `repeat(${columns}, 1fr)` },
      }}
    >
      {children}
    </Box>
  );
}
