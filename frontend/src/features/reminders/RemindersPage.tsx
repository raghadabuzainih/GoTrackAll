import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import { remindersApi } from '../../api/items.api';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { MonthCalendar } from '../../components/MonthCalendar';
import { BriefBanner } from '../../components/Notes';
import { PageHeading } from '../../components/PageHeading';
import { RowMenu } from '../../components/RowMenu';
import { StatusBadge, type StatusTone } from '../../components/StatusBadge';
import { useItemsPage } from '../../hooks/useItemsPage';
import { useToday } from '../../hooks/useToday';
import { tokens } from '../../theme';
import type { PersonalReminder } from '../../types/api';
import { addDays, daysBetween, formatTime, startOfWeek } from '../../utils/dates';
import { ReminderForm } from './ReminderForm';

type View = 'upcoming' | 'past' | 'all';

export function RemindersPage() {
  const page = useItemsPage<PersonalReminder>(remindersApi.path);
  const today = useToday();
  const [view, setView] = useState<View>('upcoming');

  const upcoming = page.items.filter((reminder) => reminder.remindDate >= today);
  const past = page.items.filter((reminder) => reminder.remindDate < today).reverse(); // most recent first
  const shown = { upcoming, past, all: [...upcoming, ...past] }[view];

  // Group like the design: "This week", "Later this month", "Later", "Earlier"
  const endOfWeek = addDays(startOfWeek(today), 6);
  const month = today.slice(0, 7);
  const groupOf = (date: string) =>
    date < today ? 'EARLIER' : date <= endOfWeek ? 'THIS WEEK' : date.startsWith(month) ? 'LATER THIS MONTH' : 'LATER';
  const groups: { name: string; items: PersonalReminder[] }[] = [];
  for (const reminder of shown) {
    const name = groupOf(reminder.remindDate);
    const group = groups.find((g) => g.name === name);
    if (group) group.items.push(reminder);
    else groups.push({ name, items: [reminder] });
  }

  const tabs: { value: View; label: string; count?: number }[] = [
    { value: 'upcoming', label: 'Upcoming', count: upcoming.length },
    { value: 'past', label: 'Past' },
    { value: 'all', label: 'All reminders' },
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Personal Reminders"
        subtitle="For the things you don’t want to forget."
        actionLabel="Add reminder"
        onAction={() => page.setEditing('new')}
      />

      <BriefBanner label="MAKE SPACE FOR LIFE">
        Birthdays, little rituals, and everything in between. Keep the important things close.
      </BriefBanner>

      <Box sx={{ display: 'grid', gap: '20px', gridTemplateColumns: { xs: '1fr', md: '1fr 370px' }, alignItems: 'start' }}>
        {/* The list */}
        <Paper variant="outlined" sx={{ p: '20px' }}>
          <Box sx={{ display: 'flex', gap: '22px', mb: '14px', flexWrap: 'wrap' }}>
            {tabs.map((tab) => (
              <Box
                key={tab.value}
                component="button"
                type="button"
                aria-pressed={view === tab.value}
                onClick={() => setView(tab.value)}
                sx={{
                  all: 'unset',
                  cursor: 'pointer',
                  fontSize: 12,
                  whiteSpace: 'pre',
                  fontWeight: view === tab.value ? 600 : 400,
                  color: view === tab.value ? tokens.teal : tokens.muted,
                  '&:focus-visible': { outline: `2px solid ${tokens.teal}`, outlineOffset: 2 },
                }}
              >
                {tab.label}
                {tab.count !== undefined && `  ${tab.count}`}
              </Box>
            ))}
          </Box>

          {page.error ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={page.reload}>
                  Try again
                </Button>
              }
            >
              {page.error.message}
            </Alert>
          ) : page.loading && page.items.length === 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          ) : groups.length === 0 ? (
            <Typography sx={{ fontSize: 13, color: tokens.muted, py: 4, textAlign: 'center' }}>
              {view === 'past' ? 'No past reminders.' : 'No upcoming reminders. Add one with “Add reminder”.'}
            </Typography>
          ) : (
            groups.map((group) => (
              <Box key={group.name} sx={{ mb: 1 }}>
                <Typography sx={{ fontSize: 10, fontWeight: 600, color: tokens.muted, mt: 1, mb: '4px' }}>{group.name}</Typography>
                {group.items.map((reminder) => (
                  <ReminderRow
                    key={reminder.id}
                    reminder={reminder}
                    today={today}
                    onEdit={() => page.setEditing(reminder)}
                    onDelete={() => page.setDeleting(reminder)}
                  />
                ))}
              </Box>
            ))
          )}
        </Paper>

        {/* Calendar + call to action */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <MonthCalendar
            today={today}
            markedDates={new Set(page.items.map((reminder) => reminder.remindDate))}
            legend="Days with reminders"
          />
          <Paper variant="outlined" sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'flex-start' }}>
            <Typography component="h2" sx={{ fontSize: 15, fontWeight: 600, color: tokens.ink }}>
              Make it a small ritual
            </Typography>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>
              A call, a birthday, a moment for yourself. Pick a day and an optional time, and we’ll remind you.
            </Typography>
            <Button variant="contained" startIcon={<AddIcon sx={{ fontSize: '16px !important' }} />} onClick={() => page.setEditing('new')}>
              Create a reminder
            </Button>
          </Paper>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: '14px', flexWrap: 'wrap', px: 2 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 500, color: tokens.teal }}>Notifications are on</Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>
          You’ll get an in-app notification on the day, at the time you choose.
        </Typography>
      </Box>

      {page.editing && (
        <ReminderForm
          item={page.editing === 'new' ? undefined : page.editing}
          onClose={() => page.setEditing(null)}
          onSaved={page.onSaved}
        />
      )}
      <ConfirmDeleteDialog
        noun="reminder"
        itemTitle={page.deleting?.title ?? null}
        onConfirm={() => page.run(() => remindersApi.remove(page.deleting!.id))}
        onClose={() => page.setDeleting(null)}
      />
      <ErrorSnackbar message={page.actionError} onClose={page.clearActionError} />
    </>
  );
}

type ReminderRowProps = {
  reminder: PersonalReminder;
  today: string;
  onEdit: () => void;
  onDelete: () => void;
};

/** "Call Mum · Today · 5:00 PM" with a badge and the "···" menu. */
function ReminderRow({ reminder, today, onEdit, onDelete }: ReminderRowProps) {
  const days = daysBetween(today, reminder.remindDate);
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: '2-digit', timeZone: 'UTC' }).format(
    new Date(reminder.remindDate),
  );
  const when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : weekday;
  const detail = reminder.remindTime ? `${when} · ${formatTime(reminder.remindTime)}` : `${when} · Any time`;

  let badge: { tone: StatusTone; label: string };
  if (days < 0) badge = { tone: 'neutral', label: 'Past' };
  else if (days === 0) badge = { tone: 'active', label: 'Today' };
  else if (days === 1) badge = { tone: 'due', label: 'Tomorrow' };
  else badge = { tone: 'neutral', label: `In ${days} days` };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '13px', py: '10px', opacity: days < 0 ? 0.7 : 1 }}>
      <Box sx={{ flex: '1 0 0', minWidth: 0 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 500, color: tokens.ink, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
          {reminder.title}
        </Typography>
        <Typography sx={{ fontSize: 11, color: tokens.muted, lineHeight: 1.45 }}>{detail}</Typography>
      </Box>
      <StatusBadge {...badge} />
      <RowMenu
        label={`Actions for ${reminder.title}`}
        actions={[
          { label: 'Edit', onClick: onEdit },
          { label: 'Delete', danger: true, onClick: onDelete },
        ]}
      />
    </Box>
  );
}
