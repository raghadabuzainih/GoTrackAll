import { Alert, Box, Button, CircularProgress, InputBase, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import { personalCareApi } from '../../api/items.api';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { ErrorSnackbar } from '../../components/ErrorSnackbar';
import { PageHeading } from '../../components/PageHeading';
import { RowMenu } from '../../components/RowMenu';
import { StatusBadge, type StatusTone } from '../../components/StatusBadge';
import { SummaryCard, SummaryCards } from '../../components/SummaryCard';
import { useItemsPage } from '../../hooks/useItemsPage';
import { useToday } from '../../hooks/useToday';
import { tokens } from '../../theme';
import type { PersonalCareProduct } from '../../types/api';
import { formatDate } from '../../utils/dates';
import { dateStatus } from '../../utils/status';
import { PersonalCareForm } from './PersonalCareForm';

/** "Expiring soon" = within this many days */
const SOON_DAYS = 30;

type View = 'all' | 'soon' | 'expired';

export function PersonalCarePage() {
  const page = useItemsPage<PersonalCareProduct>(personalCareApi.path);
  const today = useToday();
  const [view, setView] = useState<View>('all');
  const [search, setSearch] = useState('');

  function status(product: PersonalCareProduct): { tone: StatusTone; label: string; daysLeft: number | null } {
    if (!product.effectiveExpiryDate) return { tone: 'neutral', label: 'No date yet', daysLeft: null };
    const result = dateStatus(today, product.effectiveExpiryDate, SOON_DAYS, { past: 'Expired', later: 'Fresh' });
    // "Expires in 4 days" instead of "In 4 days", as in the design
    if (result.tone === 'due') result.label = `Expires ${result.label.toLowerCase()}`;
    return result;
  }

  const soon = page.items.filter((product) => {
    const { daysLeft } = status(product);
    return daysLeft !== null && daysLeft >= 0 && daysLeft <= SOON_DAYS;
  });
  const expired = page.items.filter((product) => (status(product).daysLeft ?? 0) < 0);
  const query = search.trim().toLowerCase();
  const shown = { all: page.items, soon, expired }[view].filter((product) => product.title.toLowerCase().includes(query));

  const tabs: { value: View; label: string; count: number }[] = [
    { value: 'all', label: 'All products', count: page.items.length },
    { value: 'soon', label: 'Expiring soon', count: soon.length },
    { value: 'expired', label: 'Expired', count: expired.length },
  ];

  return (
    <>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Personal Care"
        subtitle="Good routines start with a little care."
        actionLabel="Add product"
        onAction={() => page.setEditing('new')}
      />

      <SummaryCards>
        <SummaryCard title="Products tracked" value={page.items.length} detail="Your everyday essentials" />
        <SummaryCard title="Expiring soon" value={soon.length} detail="Time to use these first" />
        <SummaryCard title="Expired" value={expired.length} detail={expired.length ? 'Time for a replacement' : 'Nothing past its date'} />
      </SummaryCards>

      {/* Views + search */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 0 0', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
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
              {tab.label}  {tab.count}
            </Box>
          ))}
        </Box>
        <InputBase
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products…"
          inputProps={{ 'aria-label': 'Search products' }}
          sx={{
            width: { xs: '100%', sm: 255 },
            height: 38,
            px: '14px',
            bgcolor: tokens.white,
            border: `1px solid ${tokens.line}`,
            borderRadius: '8px',
            fontSize: 12,
            '& input::placeholder': { color: tokens.muted, opacity: 1 },
          }}
        />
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
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : shown.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 13, color: tokens.muted }}>
            {query ? `Nothing matches “${search.trim()}”.` : view === 'all' ? 'No products yet. Add one with “Add product”.' : 'No products here.'}
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' } }}>
          {shown.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              status={status(product)}
              onEdit={() => page.setEditing(product)}
              onDelete={() => page.setDeleting(product)}
            />
          ))}
        </Box>
      )}

      {/* "A good habit" note, with the PAO explanation */}
      <Box sx={{ bgcolor: tokens.sage, borderRadius: '9px', p: '18px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: tokens.teal }}>A good habit</Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted, flex: '1 0 240px' }}>
          Add the open date to track a product’s period-after-opening (PAO: the open-jar icon with a number like 12M), not
          just its printed expiration. The use-by date is whichever comes first.
        </Typography>
      </Box>

      {page.editing && (
        <PersonalCareForm
          item={page.editing === 'new' ? undefined : page.editing}
          onClose={() => page.setEditing(null)}
          onSaved={page.onSaved}
        />
      )}
      <ConfirmDeleteDialog
        noun="product"
        itemTitle={page.deleting?.title ?? null}
        onConfirm={() => page.run(() => personalCareApi.remove(page.deleting!.id))}
        onClose={() => page.setDeleting(null)}
      />
      <ErrorSnackbar message={page.actionError} onClose={page.clearActionError} />
    </>
  );
}

type ProductCardProps = {
  product: PersonalCareProduct;
  status: { tone: StatusTone; label: string };
  onEdit: () => void;
  onDelete: () => void;
};

/** One product card: where its use-by date comes from, opened / use before dates, and a status badge. */
function ProductCard({ product, status, onEdit, onDelete }: ProductCardProps) {
  const source =
    product.effectiveExpirySource === 'pao'
      ? `OPENED + ${product.paoMonths} MONTHS`
      : product.effectiveExpirySource === 'expiry_date'
        ? 'PRINTED EXPIRY'
        : 'NO USE-BY DATE YET';

  const hint = !product.effectiveExpiryDate
    ? product.paoMonths
      ? 'Add the date you opened it'
      : 'Add an expiry date, or an open date + PAO'
    : product.paoMonths
      ? `PAO ${product.paoMonths}M`
      : 'Printed expiration';

  const rows = [
    ['Opened', product.openedDate ? formatDate(product.openedDate) : '—'],
    ['Use before', product.effectiveExpiryDate ? formatDate(product.effectiveExpiryDate) : '—'],
  ];

  return (
    <Paper variant="outlined" sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Typography sx={{ flex: 1, fontSize: 10, fontWeight: 500, color: tokens.muted, letterSpacing: 0.2 }}>{source}</Typography>
        <RowMenu
          label={`Actions for ${product.title}`}
          actions={[
            { label: 'Edit', onClick: onEdit },
            { label: 'Delete', danger: true, onClick: onDelete },
          ]}
        />
      </Box>
      <Box>
        <Typography sx={{ fontSize: 17, fontWeight: 600, color: tokens.ink, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
          {product.title}
        </Typography>
        <Typography sx={{ fontSize: 11, color: tokens.muted, lineHeight: 1.45 }}>{hint}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', mt: '4px' }}>
        {rows.map(([label, value]) => (
          <Box key={label} sx={{ display: 'flex', fontSize: 11 }}>
            <Typography sx={{ flex: 1, fontSize: 11, color: tokens.muted }}>{label}</Typography>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: tokens.ink }}>{value}</Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: '4px' }}>
        <StatusBadge tone={status.tone} label={status.label} />
      </Box>
    </Paper>
  );
}
