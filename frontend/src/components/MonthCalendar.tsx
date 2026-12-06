import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, IconButton, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import { tokens } from '../theme';

type MonthCalendarProps = {
  today: string;
  /** Dates ("YYYY-MM-DD") to highlight, e.g. days that have reminders */
  markedDates: Set<string>;
  legend: string;
};

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** A month view with ‹ › buttons: today is a filled square, marked days are bold teal. */
export function MonthCalendar({ today, markedDates, legend }: MonthCalendarProps) {
  // The shown month as [year, month 0-11]
  const [[year, month], setMonth] = useState(() => [Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1]);

  const first = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leadingBlanks = (first.getUTCDay() + 6) % 7; // weeks start on Monday
  const title = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);

  const move = (delta: number) => {
    const next = new Date(Date.UTC(year, month + delta, 1));
    setMonth([next.getUTCFullYear(), next.getUTCMonth()]);
  };

  const cells = [...Array<null>(leadingBlanks).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  return (
    <Paper variant="outlined" sx={{ p: '20px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography component="h2" sx={{ flex: 1, fontSize: 15, fontWeight: 600, color: tokens.ink }}>
          {title}
        </Typography>
        <IconButton size="small" aria-label="Previous month" onClick={() => move(-1)} sx={{ color: tokens.ink }}>
          <ChevronLeftIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" aria-label="Next month" onClick={() => move(1)} sx={{ color: tokens.ink }}>
          <ChevronRightIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: '10px', textAlign: 'center' }}>
        {WEEKDAYS.map((day, index) => (
          <Typography key={index} sx={{ fontSize: 10, color: tokens.muted }}>
            {day}
          </Typography>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <Box key={`blank-${index}`} />;
          const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isToday = date === today;
          const marked = markedDates.has(date);
          return (
            <Box key={date} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box
                aria-label={marked ? `${date}: has reminders` : undefined}
                sx={{
                  width: 32,
                  height: 32,
                  lineHeight: '32px',
                  borderRadius: '6px',
                  fontSize: 12,
                  bgcolor: isToday ? tokens.teal : 'transparent',
                  color: isToday ? tokens.white : marked ? tokens.teal : tokens.ink,
                  fontWeight: isToday || marked ? 600 : 400,
                }}
              >
                {day}
              </Box>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: tokens.teal }} />
        <Typography sx={{ fontSize: 10, color: tokens.teal }}>{legend}</Typography>
      </Box>
    </Paper>
  );
}
