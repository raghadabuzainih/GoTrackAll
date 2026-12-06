import { Box } from '@mui/material';
import { tokens } from '../theme';

/**
 * The design's five status badge styles:
 * overdue (rose), due (amber), active (green), done (green), neutral (grey).
 */
export type StatusTone = 'overdue' | 'due' | 'active' | 'done' | 'neutral';

const TONES: Record<StatusTone, { bg: string; color: string }> = {
  overdue: { bg: tokens.roseBg, color: tokens.rose },
  due: { bg: tokens.amberBg, color: tokens.amber },
  active: { bg: tokens.sage, color: tokens.teal },
  done: { bg: tokens.sage, color: tokens.teal },
  neutral: { bg: tokens.neutralBg, color: tokens.muted },
};

export function StatusBadge({ tone, label }: { tone: StatusTone; label: string }) {
  const { bg, color } = TONES[tone];
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        bgcolor: bg,
        color,
        px: '10px',
        py: '4px',
        borderRadius: '5px',
        fontSize: 11,
        fontWeight: 500,
        lineHeight: 1.45,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}
