import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../theme';

/** "Helpful note": the soft green box at the bottom of a page. */
export function HelpfulNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ bgcolor: tokens.sage, borderRadius: '9px', p: '18px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <Typography sx={{ fontSize: 13, fontWeight: 500, color: tokens.teal, lineHeight: 1.45 }}>{title}</Typography>
      <Typography sx={{ fontSize: 12, color: tokens.muted, lineHeight: 1.45 }}>{children}</Typography>
    </Box>
  );
}

type BriefBannerProps = {
  /** Small caps label, e.g. "YOUR DAILY BRIEF" */
  label: string;
  children: ReactNode;
  /** Optional link-like action on the right */
  action?: ReactNode;
};

/** "Daily briefing": one line of context in a green band. */
export function BriefBanner({ label, children, action }: BriefBannerProps) {
  return (
    <Box
      sx={{
        bgcolor: tokens.sage,
        borderRadius: '9px',
        p: '17px',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
      }}
    >
      <Typography sx={{ fontSize: 10, fontWeight: 600, color: tokens.teal, lineHeight: 1.45, whiteSpace: 'nowrap' }}>
        {label}
      </Typography>
      <Typography sx={{ flex: '1 0 0', minWidth: 200, fontSize: 13, color: tokens.ink, lineHeight: 1.45 }}>{children}</Typography>
      {action}
    </Box>
  );
}
