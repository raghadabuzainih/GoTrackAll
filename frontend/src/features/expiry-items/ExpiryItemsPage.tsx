import { useState } from 'react';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { DataTable, ItemTitle, type Column } from '../../components/DataTable';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { HelpfulNote } from '../../components/Notes';
import { PageHeading } from '../../components/PageHeading';
import { StatusBadge } from '../../components/StatusBadge';
import { SummaryCard, SummaryCards } from '../../components/SummaryCard';
import { useItemsPage } from '../../hooks/useItemsPage';
import { useToday } from '../../hooks/useToday';
import type { Medicine } from '../../types/api';
import { formatDate } from '../../utils/dates';
import { dateStatus, describeReminder } from '../../utils/status';
import type { ExpiryPageConfig } from './expiry-configs';
import { ExpiryItemForm } from './ExpiryItemForm';

type View = 'all' | 'soon' | 'expired';

/**
 * One page for both Medicines and Food & Groceries; the wording comes from the config:
 *
 *   <ExpiryItemsPage config={MEDICINES_CONFIG} />
 */
export function ExpiryItemsPage({ config }: { config: ExpiryPageConfig }) {
  const page = useItemsPage<Medicine>(config.itemsApi.path);
  const today = useToday();
  const [view, setView] = useState<View>('all');

  const status = (item: Medicine) =>
    dateStatus(today, item.expiryDate, config.soonDays, { past: 'Expired', soon: config.soonLabel, later: config.laterLabel });

  const expired = page.items.filter((item) => status(item).daysLeft < 0);
  const soon = page.items.filter((item) => {
    const { daysLeft } = status(item);
    return daysLeft >= 0 && daysLeft <= config.soonDays;
  });
  const shown = { all: page.items, soon, expired }[view];

  const columns: Column<Medicine>[] = [
    { label: config.columnLabel, render: (item) => <ItemTitle title={item.title} /> },
    { label: 'REMINDER', width: 150, render: (item) => describeReminder(item.reminderDaysBefore) },
    { label: config.dateLabel, width: 150, render: (item) => formatDate(item.expiryDate) },
    { label: 'STATUS', width: 120, keepOnMobile: true, render: (item) => <StatusBadge {...status(item)} /> },
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title={config.title}
        subtitle={config.subtitle}
        actionLabel={config.addLabel}
        onAction={() => page.setEditing('new')}
      />

      <SummaryCards>
        <SummaryCard title={config.cards.tracked[0]} value={page.items.length} detail={config.cards.tracked[1]} />
        <SummaryCard title={config.cards.soon[0]} value={soon.length} detail={config.cards.soon[1]} />
        <SummaryCard title={config.cards.expired[0]} value={expired.length} detail={config.cards.expired[1]} />
      </SummaryCards>

      <DataTable
        tabs={[
          { value: 'all', label: `All ${config.nounPlural}`, count: page.items.length },
          { value: 'soon', label: config.soonTab, count: soon.length },
          { value: 'expired', label: 'Expired', count: expired.length },
        ]}
        tab={view}
        onTabChange={(value) => setView(value as View)}
        items={shown}
        getKey={(item) => item.id}
        columns={columns}
        searchText={(item) => item.title}
        searchPlaceholder={`Search ${config.nounPlural}…`}
        sortDate={(item) => item.expiryDate}
        sortLabel="Expiration date"
        rowActions={(item) => [
          { label: 'Edit', onClick: () => page.setEditing(item) },
          { label: 'Delete', danger: true, onClick: () => page.setDeleting(item) },
        ]}
        loading={page.loading}
        error={page.error}
        onRetry={page.reload}
        emptyText={view === 'all' ? `Nothing here yet. Add one with “${config.addLabel}”.` : `No ${config.nounPlural} here.`}
        noun={config.nounPlural}
      />

      <HelpfulNote title={config.note.title}>{config.note.text}</HelpfulNote>

      {page.editing && (
        <ExpiryItemForm
          config={config}
          item={page.editing === 'new' ? undefined : page.editing}
          onClose={() => page.setEditing(null)}
          onSaved={page.onSaved}
        />
      )}
      <ConfirmDeleteDialog
        noun={config.noun}
        itemTitle={page.deleting?.title ?? null}
        onConfirm={() => page.run(() => config.itemsApi.remove(page.deleting!.id))}
        onClose={() => page.setDeleting(null)}
      />
      <ErrorSnackbar message={page.actionError} onClose={page.clearActionError} />
    </>
  );
}
