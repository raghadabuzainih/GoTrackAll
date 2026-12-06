import { Button, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';
import { debtsApi } from '../../api/items.api';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { DataTable, ItemTitle, type Column } from '../../components/DataTable';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { HelpfulNote } from '../../components/Notes';
import { PageHeading } from '../../components/PageHeading';
import { StatusBadge, type StatusTone } from '../../components/StatusBadge';
import { SummaryCard, SummaryCards } from '../../components/SummaryCard';
import { useItemsPage } from '../../hooks/useItemsPage';
import { useToday } from '../../hooks/useToday';
import type { Debt, DebtDirection } from '../../types/api';
import { formatDate } from '../../utils/dates';
import { formatAmount } from '../../utils/format';
import { dateStatus } from '../../utils/status';
import { DebtForm } from './DebtForm';

type View = 'all' | 'upcoming' | 'paid';
type TypeFilter = DebtDirection | 'all';

const TYPE_LABELS: Record<TypeFilter, string> = { all: 'All types', i_owe: 'I owe', owed_to_me: 'Owed to me' };

export function DebtsPage() {
  const page = useItemsPage<Debt>(debtsApi.path);
  const today = useToday();
  const [view, setView] = useState<View>('all');
  const [type, setType] = useState<TypeFilter>('all');
  const [typeMenu, setTypeMenu] = useState<HTMLElement | null>(null);

  const isPaid = (debt: Debt) => debt.paymentStatus === 'paid';
  const ofType = page.items.filter((debt) => type === 'all' || debt.direction === type);
  const unpaid = ofType.filter((debt) => !isPaid(debt));
  const paid = ofType.filter(isPaid);
  const shown = { all: ofType, upcoming: unpaid, paid }[view];

  // Totals of everything still unpaid (all types, not affected by the filter)
  const unpaidOf = (direction: DebtDirection) =>
    page.items.filter((debt) => !isPaid(debt) && debt.direction === direction);
  const total = (debts: Debt[]) => debts.reduce((sum, debt) => sum + debt.amount, 0);
  const iOwe = unpaidOf('i_owe');
  const owedToMe = unpaidOf('owed_to_me');
  const month = today.slice(0, 7); // "2026-12"
  const dueThisMonth = iOwe.filter((debt) => debt.dueDate?.startsWith(month));
  const nextPayment = iOwe
    .filter((debt) => debt.dueDate && debt.dueDate >= today)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))[0];

  function status(debt: Debt): { tone: StatusTone; label: string } {
    if (isPaid(debt)) return { tone: 'done', label: 'Paid' };
    if (!debt.dueDate) return { tone: 'neutral', label: 'No due date' };
    return dateStatus(today, debt.dueDate, debt.reminderDaysBefore, { past: 'Overdue', soon: 'Due soon', later: 'Upcoming' }, 'neutral');
  }

  const columns: Column<Debt>[] = [
    {
      label: 'PAYMENT',
      render: (debt) => (
        <ItemTitle
          title={debt.title}
          detail={debt.direction === 'i_owe' ? `I owe ${debt.personName}` : `${debt.personName} owes me`}
          struck={isPaid(debt)}
        />
      ),
    },
    { label: 'AMOUNT', width: 150, render: (debt) => formatAmount(debt.amount) },
    { label: 'DUE DATE', width: 150, render: (debt) => (debt.dueDate ? formatDate(debt.dueDate) : '—') },
    { label: 'STATUS', width: 120, keepOnMobile: true, render: (debt) => <StatusBadge {...status(debt)} /> },
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Debts & Payments"
        subtitle="A clear picture of what you owe."
        actionLabel="Add payment"
        onAction={() => page.setEditing('new')}
      />

      <SummaryCards>
        <SummaryCard
          title="Total you owe"
          value={formatAmount(total(iOwe))}
          detail={`Across ${iOwe.length} unpaid ${iOwe.length === 1 ? 'payment' : 'payments'}`}
        />
        <SummaryCard
          title="Due this month"
          value={formatAmount(total(dueThisMonth))}
          detail={nextPayment ? `Next payment · ${formatDate(nextPayment.dueDate!).slice(0, 6)}` : 'No payments scheduled'}
        />
        <SummaryCard
          title="Owed to you"
          value={formatAmount(total(owedToMe))}
          detail={`From ${owedToMe.length} unpaid ${owedToMe.length === 1 ? 'payment' : 'payments'}`}
        />
      </SummaryCards>

      <DataTable
        tabs={[
          { value: 'all', label: 'All payments', count: ofType.length },
          { value: 'upcoming', label: 'Upcoming', count: unpaid.length },
          { value: 'paid', label: 'Paid', count: paid.length },
        ]}
        tab={view}
        onTabChange={(value) => setView(value as View)}
        items={shown}
        getKey={(debt) => debt.id}
        columns={columns}
        searchText={(debt) => `${debt.title} ${debt.personName}`}
        searchPlaceholder="Search payments…"
        sortDate={(debt) => debt.dueDate}
        filters={
          <>
            <Button variant="outlined" onClick={(event) => setTypeMenu(event.currentTarget)}>
              {TYPE_LABELS[type]}  ⌄
            </Button>
            <Menu anchorEl={typeMenu} open={typeMenu !== null} onClose={() => setTypeMenu(null)}>
              {(Object.keys(TYPE_LABELS) as TypeFilter[]).map((option) => (
                <MenuItem
                  key={option}
                  selected={option === type}
                  onClick={() => {
                    setType(option);
                    setTypeMenu(null);
                  }}
                >
                  {TYPE_LABELS[option]}
                </MenuItem>
              ))}
            </Menu>
          </>
        }
        isFaded={isPaid}
        rowActions={(debt) => [
          isPaid(debt)
            ? { label: 'Mark as not paid', onClick: () => page.run(() => debtsApi.unpay(debt.id)) }
            : { label: 'Mark as paid', onClick: () => page.run(() => debtsApi.pay(debt.id)) },
          { label: 'Edit', onClick: () => page.setEditing(debt) },
          { label: 'Delete', danger: true, onClick: () => page.setDeleting(debt) },
        ]}
        loading={page.loading}
        error={page.error}
        onRetry={page.reload}
        emptyText={view === 'all' ? 'No payments yet. Add one with “Add payment”.' : 'No payments here.'}
      />

      <HelpfulNote title="You’re moving in the right direction">
        {paid.length
          ? `You’ve settled ${paid.length} ${paid.length === 1 ? 'payment' : 'payments'}. Keep your due dates visible and take it one month at a time.`
          : 'Add a due date to a payment and you’ll get a reminder before it’s due.'}
      </HelpfulNote>

      {page.editing && (
        <DebtForm
          item={page.editing === 'new' ? undefined : page.editing}
          onClose={() => page.setEditing(null)}
          onSaved={page.onSaved}
        />
      )}
      <ConfirmDeleteDialog
        noun="payment"
        itemTitle={page.deleting?.title ?? null}
        onConfirm={() => page.run(() => debtsApi.remove(page.deleting!.id))}
        onClose={() => page.setDeleting(null)}
      />
      <ErrorSnackbar message={page.actionError} onClose={page.clearActionError} />
    </>
  );
}
