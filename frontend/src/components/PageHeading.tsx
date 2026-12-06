import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { tokens } from '../theme';

type PageHeadingProps = {
  /** Small text above the title, e.g. "YOUR PERSONAL WORKSPACE" */
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Label of the primary button, e.g. "Add task"; leave out for no button */
  actionLabel?: string;
  onAction?: () => void;
  /** Use instead of actionLabel for a custom button */
  action?: ReactNode;
};

/** The heading at the top of every page: eyebrow, big title, one line of copy, and the main action. */
export function PageHeading({ eyebrow, title, subtitle, actionLabel, onAction, action }: PageHeadingProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap' }}>
      <Box sx={{ flex: '1 0 0', minWidth: 220, display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <Typography sx={{ fontSize: 11, fontWeight: 500, color: tokens.muted, lineHeight: 1.45 }}>{eyebrow}</Typography>
        <Typography component="h1" sx={{ fontSize: { xs: 26, sm: 30 }, fontWeight: 600, color: tokens.ink, lineHeight: 1.45 }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 13, color: tokens.muted, lineHeight: 1.45 }}>{subtitle}</Typography>
      </Box>
      {action ??
        (actionLabel && (
          <Button variant="contained" startIcon={<AddIcon sx={{ fontSize: '16px !important' }} />} onClick={onAction}>
            {actionLabel}
          </Button>
        ))}
    </Box>
  );
}
