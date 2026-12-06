import { useState } from 'react';
import { documentsApi } from '../../api/items.api';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { DataTable, ItemTitle, type Column } from '../../components/DataTable';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { HelpfulNote } from '../../components/Notes';
import { PageHeading } from '../../components/PageHeading';
import { StatusBadge } from '../../components/StatusBadge';
import { SummaryCard, SummaryCards } from '../../components/SummaryCard';
import { useItemsPage } from '../../hooks/useItemsPage';
import { useToday } from '../../hooks/useToday';
import type { DocumentItem } from '../../types/api';
import { formatDate } from '../../utils/dates';
import { dateStatus, describeReminder } from '../../utils/status';
import { DocumentForm } from './DocumentForm';

/** "Renewing soon" = within this many days */
const SOON_DAYS = 30;

type View = 'all' | 'soon' | 'expired';

export function DocumentsPage() {
  const page = useItemsPage<DocumentItem>(documentsApi.path);
  const today = useToday();
  const [view, setView] = useState<View>('all');

  const status = (doc: DocumentItem) =>
    dateStatus(today, doc.expiryDate, SOON_DAYS, { past: 'Expired', soon: 'Due soon', later: 'Up to date' });

  const renewingSoon = page.items.filter((doc) => status(doc).tone === 'due' || status(doc).label === 'Today');
  const expired = page.items.filter((doc) => status(doc).tone === 'overdue');
  const upToDate = page.items.length - renewingSoon.length - expired.length;
  const shown = { all: page.items, soon: renewingSoon, expired }[view];

  const columns: Column<DocumentItem>[] = [
    {
      label: 'DOCUMENT',
      render: (doc) => <ItemTitle title={doc.title} detail={doc.issueDate ? `Issued ${formatDate(doc.issueDate)}` : undefined} />,
    },
    { label: 'REMINDER', width: 150, render: (doc) => describeReminder(doc.reminderDaysBefore) },
    { label: 'RENEWAL DATE', width: 150, render: (doc) => formatDate(doc.expiryDate) },
    { label: 'STATUS', width: 120, keepOnMobile: true, render: (doc) => <StatusBadge {...status(doc)} /> },
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Documents & Renewals"
        subtitle="Life admin, without the last-minute rush."
        actionLabel="Add document"
        onAction={() => page.setEditing('new')}
      />

      <SummaryCards>
        <SummaryCard title="Documents tracked" value={page.items.length} detail="Everything important, together" />
        <SummaryCard title="Renewing soon" value={renewingSoon.length} detail={`Within the next ${SOON_DAYS} days`} />
        <SummaryCard
          title="Up to date"
          value={upToDate}
          detail={expired.length ? `${expired.length} expired: time to renew` : 'No action needed'}
        />
      </SummaryCards>

      <DataTable
        tabs={[
          { value: 'all', label: 'All documents', count: page.items.length },
          { value: 'soon', label: 'Renewing soon', count: renewingSoon.length },
          { value: 'expired', label: 'Expired', count: expired.length },
        ]}
        tab={view}
        onTabChange={(value) => setView(value as View)}
        items={shown}
        getKey={(doc) => doc.id}
        columns={columns}
        searchText={(doc) => doc.title}
        searchPlaceholder="Search documents…"
        sortDate={(doc) => doc.expiryDate}
        rowActions={(doc) => [
          { label: 'Edit', onClick: () => page.setEditing(doc) },
          { label: 'Delete', danger: true, onClick: () => page.setDeleting(doc) },
        ]}
        loading={page.loading}
        error={page.error}
        onRetry={page.reload}
        emptyText={view === 'all' ? 'All your important papers. One place. Add your first document.' : 'No documents here.'}
      />

      <HelpfulNote title="Never miss a renewal">
        You get a notification before each renewal date. Choose how early for every document with its “Reminder” setting.
      </HelpfulNote>

      {page.editing && (
        <DocumentForm
          item={page.editing === 'new' ? undefined : page.editing}
          onClose={() => page.setEditing(null)}
          onSaved={page.onSaved}
        />
      )}
      <ConfirmDeleteDialog
        noun="document"
        itemTitle={page.deleting?.title ?? null}
        onConfirm={() => page.run(() => documentsApi.remove(page.deleting!.id))}
        onClose={() => page.setDeleting(null)}
      />
      <ErrorSnackbar message={page.actionError} onClose={page.clearActionError} />
    </>
  );
}
