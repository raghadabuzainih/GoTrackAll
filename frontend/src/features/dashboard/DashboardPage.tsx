import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, CircularProgress, Link, ListItemIcon, Menu, MenuItem, Paper, Typography } from '@mui/material';
import { useMemo, useState, type ReactNode } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { debtsApi, tasksApi } from '../../api/items.api';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { MaskIcon } from '../../components/MaskIcon';
import { BriefBanner } from '../../components/Notes';
import { PageHeading } from '../../components/PageHeading';
import { StatusBadge, type StatusTone } from '../../components/StatusBadge';
import { SummaryCard, SummaryCards } from '../../components/SummaryCard';
import { CATEGORIES, getCategory } from '../../constants/categories';
import { useAuth } from '../../context/auth-context';
import { useFetch } from '../../hooks/useFetch';
import { useToday } from '../../hooks/useToday';
import { tokens } from '../../theme';
import type { Dashboard, DashboardItem, Debt, ItemCategory, Task } from '../../types/api';
import { dateOfTimestamp, formatDate, formatLongDate } from '../../utils/dates';
import { getErrorMessage } from '../../api/client';
import { formatAmount } from '../../utils/format';

/** How far ahead the dashboard looks */
const DAYS_AHEAD = 30;
const ESSENTIALS: ItemCategory[] = ['personal_care', 'medicine', 'food'];

/** "Good morning" / "Good afternoon" / "Good evening" in the user's time zone */
function greeting(timeZone: string): string {
  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone }).format(new Date()));
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

export function DashboardPage() {
  const { user } = useAuth();
  const timeZone = user?.timezone ?? 'UTC';
  const today = useToday();
  const dashboard = useFetch<Dashboard>(`/dashboard?days=${DAYS_AHEAD}`);
  const tasks = useFetch<Task[]>(tasksApi.path);
  const debts = useFetch<Debt[]>(debtsApi.path);
  const [actionError, setActionError] = useState<string | null>(null);

  const data = dashboard.data;
  const taskList = useMemo(() => tasks.data ?? [], [tasks.data]);
  const debtList = useMemo(() => debts.data ?? [], [debts.data]);
  const doneOn = (completedAt: string | null) => (completedAt ? dateOfTimestamp(completedAt, timeZone) : null);

  // ----- Numbers for the cards -----
  const tasksToday = taskList.filter((task) => task.deadline === today);
  const tasksTodayDone = tasksToday.filter((task) => task.status === 'done').length;
  const ahead = data ? [...data.dueToday, ...data.upcoming] : [];
  const renewals = ahead.filter((item) => item.category === 'document');
  const essentials = ahead.filter((item) => ESSENTIALS.includes(item.category));
  const month = today.slice(0, 7);
  const paymentsThisMonth = debtList.filter(
    (debt) => debt.direction === 'i_owe' && debt.paymentStatus === 'not_paid' && debt.dueDate?.startsWith(month),
  );
  const nextPayment = paymentsThisMonth
    .filter((debt) => debt.dueDate! >= today)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))[0];
  const attention = data ? data.overdue.length + data.dueToday.length : 0;

  // ----- Today's focus: open tasks due today or earlier, plus tasks finished today -----
  const focus = taskList.filter(
    (task) => (task.status === 'not_done' && task.deadline <= today) || doneOn(task.completedAt) === today,
  );

  async function toggleTask(task: Task) {
    try {
      await (task.status === 'done' ? tasksApi.reopen(task.id) : tasksApi.complete(task.id));
      tasks.reload();
      dashboard.reload();
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  }

  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <>
      <PageHeading
        eyebrow={formatLongDate(today)}
        title={`${greeting(timeZone)}, ${firstName}`}
        subtitle="A little clarity for your everyday."
        action={<QuickAddButton />}
      />

      {dashboard.error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={dashboard.reload}>
              Try again
            </Button>
          }
        >
          {dashboard.error.message}
        </Alert>
      )}

      {!data && dashboard.loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        data && (
          <>
            <BriefBanner
              label="YOUR DAILY BRIEF"
              action={
                attention > 0 && (
                  <Link href="#todays-focus" underline="hover" sx={{ fontSize: 12, fontWeight: 500, color: tokens.teal, whiteSpace: 'nowrap' }}>
                    Let’s take a look  →
                  </Link>
                )
              }
            >
              {attention === 0
                ? 'A clear day ahead. Nothing needs your attention right now.'
                : `${attention} ${attention === 1 ? 'thing needs' : 'things need'} your attention today${
                    data.overdue.length ? `, including ${data.overdue.length} overdue` : ''
                  }. Then you’re all set.`}
            </BriefBanner>

            <SummaryCards columns={4}>
              <SummaryCard
                title="Tasks today"
                value={tasksToday.length}
                detail={`${tasksTodayDone} completed · ${tasksToday.length - tasksTodayDone} to go`}
              />
              <SummaryCard title="Renewals coming up" value={renewals.length} detail={`Within the next ${DAYS_AHEAD} days`} />
              <SummaryCard
                title="Payments this month"
                value={formatAmount(paymentsThisMonth.reduce((sum, debt) => sum + debt.amount, 0))}
                detail={nextPayment ? `Next payment on ${formatDate(nextPayment.dueDate!).slice(0, 6)}` : 'Nothing left to pay this month'}
              />
              <SummaryCard title="Expiring soon" value={essentials.length} detail="Across your everyday essentials" />
            </SummaryCards>

            <Box sx={{ display: 'grid', gap: '20px', gridTemplateColumns: { xs: '1fr', md: '1.6fr 1fr' }, alignItems: 'stretch' }}>
              <Card id="todays-focus" title="Today’s focus" link={{ to: '/tasks', label: 'View tasks  ↗' }}>
                <Typography sx={{ fontSize: 12, color: tokens.muted }}>A few small steps toward a lighter week.</Typography>
                {focus.length === 0 ? (
                  <Typography sx={{ fontSize: 13, color: tokens.muted, py: 2 }}>Nothing on your plate today. Enjoy it.</Typography>
                ) : (
                  focus.map((task) => <FocusRow key={task.id} task={task} today={today} onToggle={() => toggleTask(task)} />)
                )}
              </Card>

              <Card title="Coming up" link={{ to: '/tasks', label: '↗', hidden: true }}>
                {data.upcoming.length === 0 ? (
                  <Typography sx={{ fontSize: 13, color: tokens.muted }}>Nothing in the next {DAYS_AHEAD} days.</Typography>
                ) : (
                  data.upcoming.slice(0, 5).map((item) => <UpcomingRow key={item.id} item={item} />)
                )}
              </Card>
            </Box>

            <Box sx={{ display: 'grid',  gap: '20px', alignItems: 'start' }}>
              <Card title="Use it, don’t lose it" link={{ to: '/food', label: 'View inventory  ↗' }}>
                {[...data.overdue, ...ahead].filter((item) => ESSENTIALS.includes(item.category)).length === 0 ? (
                  <Typography sx={{ fontSize: 13, color: tokens.muted }}>Nothing is close to its date. Nice!</Typography>
                ) : (
                  [...data.overdue, ...ahead]
                    .filter((item) => ESSENTIALS.includes(item.category))
                    .slice(0, 5)
                    .map((item) => <EssentialRow key={item.id} item={item} />)
                )}
              </Card>
            </Box>
          </>
        )
      )}

      <ErrorSnackbar message={actionError} onClose={() => setActionError(null)} />
    </>
  );
}

/** "+ Quick add": pick a category, its page opens with the Add form ready. */
function QuickAddButton() {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  return (
    <>
      <Button variant="contained" startIcon={<AddIcon sx={{ fontSize: '16px !important' }} />} onClick={(event) => setAnchorEl(event.currentTarget)}>
        Quick add
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={anchorEl !== null}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {CATEGORIES.map((info) => (
          <MenuItem key={info.category} onClick={() => navigate(`${info.path}?new=1`)}>
            <ListItemIcon sx={{ color: tokens.muted }}>
              <MaskIcon src={info.icon} />
            </ListItemIcon>
            {info.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

type CardProps = {
  id?: string;
  title: string;
  link?: { to: string; label: string; hidden?: boolean };
  children: ReactNode;
};

/** A white dashboard card with a heading and an optional link on the right. */
function Card({ id, title, link, children }: CardProps) {
  return (
    <Paper id={id} variant="outlined" sx={{ p: '22px', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, scrollMarginTop: 96 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <Typography component="h2" sx={{ flex: 1, fontSize: 17, fontWeight: 600, color: tokens.ink, lineHeight: 1.45 }}>
          {title}
        </Typography>
        {link && !link.hidden && (
          <Link component={RouterLink} to={link.to} underline="hover" sx={{ fontSize: 12, fontWeight: 500, color: tokens.teal, whiteSpace: 'pre' }}>
            {link.label}
          </Link>
        )}
      </Box>
      {children}
    </Paper>
  );
}

/** A task with a checkbox: tick it to mark it done (or untick to reopen). */
function FocusRow({ task, today, onToggle }: { task: Task; today: string; onToggle: () => void }) {
  const done = task.status === 'done';
  const overdue = !done && task.deadline < today;
  const badge: { tone: StatusTone; label: string } = done
    ? { tone: 'done', label: 'Completed' }
    : overdue
      ? { tone: 'overdue', label: 'Overdue' }
      : { tone: 'neutral', label: 'Today' };
  const detail = done ? 'Completed today' : overdue ? `Was due ${formatDate(task.deadline)}` : 'Due today';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '13px', py: '6px' }}>
      <Box
        component="button"
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `Mark “${task.title}” as not done` : `Mark “${task.title}” as done`}
        onClick={onToggle}
        sx={{
          all: 'unset',
          cursor: 'pointer',
          width: 18,
          height: 18,
          flexShrink: 0,
          borderRadius: '5px',
          border: `1px solid ${done ? tokens.teal : tokens.checkbox}`,
          bgcolor: done ? tokens.teal : tokens.white,
          color: tokens.white,
          fontSize: 12,
          lineHeight: '18px',
          textAlign: 'center',
          '&:focus-visible': { outline: `2px solid ${tokens.teal}`, outlineOffset: 2 },
        }}
      >
        {done && '✓'}
      </Box>
      <Box sx={{ flex: '1 0 0', minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 500,
            lineHeight: 1.45,
            color: done ? tokens.muted : tokens.ink,
            textDecoration: done ? 'line-through' : 'none',
            overflowWrap: 'anywhere',
          }}
        >
          {task.title}
        </Typography>
        <Typography sx={{ fontSize: 11, color: tokens.muted, lineHeight: 1.45 }}>Tasks · {detail}</Typography>
      </Box>
      <StatusBadge {...badge} />
    </Box>
  );
}

/** The "08 DEC" date block plus the item's name and category. */
function UpcomingRow({ item }: { item: DashboardItem }) {
  const info = getCategory(item.category);
  const date = new Date(item.dueDate);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(date).toUpperCase();

  return (
    <Box component={RouterLink} to={info.path} sx={{ display: 'flex', alignItems: 'center', gap: '13px', textDecoration: 'none', borderRadius: '6px', '&:hover': { bgcolor: tokens.bg } }}>
      <Box sx={{ bgcolor: tokens.bg, width: 46, height: 52, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Typography sx={{ fontSize: 18, fontWeight: 600, color: tokens.ink, lineHeight: 1.2 }}>{day}</Typography>
        <Typography sx={{ fontSize: 9, fontWeight: 500, color: tokens.muted }}>{monthName}</Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink, lineHeight: 1.45, overflowWrap: 'anywhere' }}>{item.title}</Typography>
        <Typography sx={{ fontSize: 10, color: tokens.muted, lineHeight: 1.45 }}>{info.label}</Typography>
      </Box>
    </Box>
  );
}

/** A food / medicine / personal care item close to its date, with a "Tomorrow" / "In 4 days" badge. */
function EssentialRow({ item }: { item: DashboardItem }) {
  const info = getCategory(item.category);
  const days = item.daysLeft;
  const badge: { tone: StatusTone; label: string } =
    days < 0
      ? { tone: 'overdue', label: 'Expired' }
      : days === 0
        ? { tone: 'overdue', label: 'Today' }
        : days <= 7
          ? { tone: 'due', label: days === 1 ? 'Tomorrow' : `In ${days} days` }
          : { tone: 'neutral', label: `In ${days} days` };

  return (
    <Box component={RouterLink} to={info.path} sx={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
      <Box sx={{ flex: '1 0 0', minWidth: 0 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink, lineHeight: 1.45, overflowWrap: 'anywhere' }}>{item.title}</Typography>
        <Typography sx={{ fontSize: 10, color: tokens.muted, lineHeight: 1.45 }}>
          {info.label} · {days < 0 ? 'Expired' : 'Use by'} {formatDate(item.dueDate)}
        </Typography>
      </Box>
      <StatusBadge {...badge} />
    </Box>
  );
}
