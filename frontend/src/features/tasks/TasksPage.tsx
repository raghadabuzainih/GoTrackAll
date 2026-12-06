import { useState } from 'react';
import { tasksApi } from '../../api/items.api';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { DataTable, ItemTitle, type Column } from '../../components/DataTable';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { HelpfulNote } from '../../components/Notes';
import { PageHeading } from '../../components/PageHeading';
import { StatusBadge } from '../../components/StatusBadge';
import { SummaryCard, SummaryCards } from '../../components/SummaryCard';
import { useAuth } from '../../context/auth-context';
import { useItemsPage } from '../../hooks/useItemsPage';
import { useToday } from '../../hooks/useToday';
import type { Task } from '../../types/api';
import { addDays, dateOfTimestamp, formatDate, startOfWeek } from '../../utils/dates';
import { dateStatus, describeReminder } from '../../utils/status';
import { TaskForm } from './TaskForm';

type View = 'all' | 'today' | 'upcoming' | 'completed';

export function TasksPage() {
  const page = useItemsPage<Task>(tasksApi.path);
  const today = useToday();
  const { user } = useAuth();
  const timeZone = user?.timezone ?? 'UTC';
  const [view, setView] = useState<View>('all');

  const isDone = (task: Task) => task.status === 'done';
  const open = page.items.filter((task) => !isDone(task));
  const dueToday = open.filter((task) => task.deadline === today);
  const upcoming = open.filter((task) => task.deadline > today);
  const overdue = open.filter((task) => task.deadline < today);
  const completed = page.items.filter(isDone);
  const weekStart = startOfWeek(today);
  const completedThisWeek = completed.filter(
    (task) => task.completedAt && dateOfTimestamp(task.completedAt, timeZone) >= weekStart,
  ).length;
  const nextWeek = upcoming.filter((task) => task.deadline <= addDays(today, 7)).length;

  const shown = { all: page.items, today: dueToday, upcoming, completed }[view];

  function status(task: Task) {
    if (isDone(task)) return { tone: 'done' as const, label: 'Completed' };
    return dateStatus(today, task.deadline, task.reminderDaysBefore, { past: 'Overdue', soon: 'Due soon', later: 'Upcoming' }, 'neutral');
  }

  const columns: Column<Task>[] = [
    { label: 'TASK', render: (task) => <ItemTitle title={task.title} detail={task.description} struck={isDone(task)} /> },
    { label: 'REMINDER', width: 150, render: (task) => describeReminder(task.reminderDaysBefore) },
    { label: 'DUE DATE', width: 150, render: (task) => formatDate(task.deadline) },
    { label: 'STATUS', width: 120, keepOnMobile: true, render: (task) => <StatusBadge {...status(task)} /> },
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Tasks"
        subtitle="Make room for what matters."
        actionLabel="Add task"
        onAction={() => page.setEditing('new')}
      />

      <SummaryCards>
        <SummaryCard title="Open tasks" value={open.length} detail={`${dueToday.length} scheduled for today`} />
        <SummaryCard title="Completed this week" value={completedThisWeek} detail="A little progress, every day" />
        <SummaryCard
          title="Overdue"
          value={overdue.length}
          detail={overdue.length ? 'Let’s get this off your mind' : 'Nothing overdue. Nice!'}
        />
      </SummaryCards>

      <DataTable
        tabs={[
          { value: 'all', label: 'All tasks', count: page.items.length },
          { value: 'today', label: 'Today', count: dueToday.length },
          { value: 'upcoming', label: 'Upcoming', count: upcoming.length },
          { value: 'completed', label: 'Completed', count: completed.length },
        ]}
        tab={view}
        onTabChange={(value) => setView(value as View)}
        items={shown}
        getKey={(task) => task.id}
        columns={columns}
        searchText={(task) => `${task.title} ${task.description ?? ''}`}
        searchPlaceholder="Search tasks…"
        sortDate={(task) => task.deadline}
        isFaded={isDone}
        rowActions={(task) => [
          isDone(task)
            ? { label: 'Mark as not done', onClick: () => page.run(() => tasksApi.reopen(task.id)) }
            : { label: 'Mark as done', onClick: () => page.run(() => tasksApi.complete(task.id)) },
          { label: 'Edit', onClick: () => page.setEditing(task) },
          { label: 'Delete', danger: true, onClick: () => page.setDeleting(task) },
        ]}
        loading={page.loading}
        error={page.error}
        onRetry={page.reload}
        emptyText={view === 'all' ? 'No tasks yet. Add one with “Add task”.' : 'No tasks here.'}
      />

      <HelpfulNote title="A little planning goes a long way">
        {nextWeek === 0
          ? 'Nothing is due in the next 7 days. A good moment to plan ahead.'
          : `You have ${nextWeek} ${nextWeek === 1 ? 'task' : 'tasks'} due in the next 7 days. Give each one a little time.`}
      </HelpfulNote>

      {page.editing && (
        <TaskForm
          item={page.editing === 'new' ? undefined : page.editing}
          onClose={() => page.setEditing(null)}
          onSaved={page.onSaved}
        />
      )}
      <ConfirmDeleteDialog
        noun="task"
        itemTitle={page.deleting?.title ?? null}
        onConfirm={() => page.run(() => tasksApi.remove(page.deleting!.id))}
        onClose={() => page.setDeleting(null)}
      />
      <ErrorSnackbar message={page.actionError} onClose={page.clearActionError} />
    </>
  );
}
