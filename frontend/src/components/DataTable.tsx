import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { Alert, Box, Button, CircularProgress, InputBase, Paper, Typography } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { tokens } from '../theme';
import { RowMenu, type RowAction } from './RowMenu';

export type Tab = { value: string; label: string; count?: number };

export type Column<Item> = {
  label: string;
  /** Fixed width in px; leave out for the main (flexible) column */
  width?: number;
  render: (item: Item) => ReactNode;
  /** Keep this column on phones (others are hidden to save space) */
  keepOnMobile?: boolean;
};

type DataTableProps<Item> = {
  tabs: Tab[];
  tab: string;
  onTabChange: (value: string) => void;
  items: Item[];
  getKey: (item: Item) => string;
  columns: Column<Item>[];
  /** The text the search box looks in, e.g. task => task.title */
  searchText: (item: Item) => string;
  searchPlaceholder: string;
  /** The date the "Sort by date" button sorts on (null = no date, always last) */
  sortDate: (item: Item) => string | null;
  sortLabel?: string;
  /** Extra filter buttons shown before the sort button */
  filters?: ReactNode;
  rowActions: (item: Item) => RowAction[];
  /** Done / paid rows are shown faded */
  isFaded?: (item: Item) => boolean;
  loading: boolean;
  error: Error | null;
  onRetry: () => void;
  emptyText: string;
  /** e.g. "items" or "medicines" in "Showing 1–6 of 8 items" */
  noun?: string;
};

const PAGE_SIZE = 6;
const cellText = { fontSize: 12, color: tokens.muted, lineHeight: 1.45 } as const;

/**
 * The "Tracked items" card from the design: view tabs, search, filters,
 * column headings, rows with a "···" menu, and pagination (6 per page).
 */
export function DataTable<Item>(props: DataTableProps<Item>) {
  const { tabs, tab, onTabChange, items, columns, rowActions, loading, error } = props;
  const [search, setSearch] = useState('');
  const [newestFirst, setNewestFirst] = useState(false);
  const [page, setPage] = useState(1);

  // Search, then sort by date (items without a date go last)
  const query = search.trim().toLowerCase();
  const visible = items
    .filter((item) => !query || props.searchText(item).toLowerCase().includes(query))
    .sort((a, b) => {
      const dateA = props.sortDate(a);
      const dateB = props.sortDate(b);
      if (dateA === dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return (dateA < dateB ? -1 : 1) * (newestFirst ? -1 : 1);
    });

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount); // e.g. after deleting the last item of a page
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(start, start + PAGE_SIZE);

  const [mainColumn, ...otherColumns] = columns;
  const hideOnMobile = (column: Column<Item>) => (column.keepOnMobile ? 'flex' : { xs: 'none', md: 'flex' });

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      {/* Views */}
      <Box sx={{ display: 'flex', gap: '26px', p: '22px', flexWrap: 'wrap' }}>
        {tabs.map((option) => {
          const active = option.value === tab;
          return (
            <Box
              key={option.value}
              component="button"
              type="button"
              onClick={() => {
                onTabChange(option.value);
                setPage(1);
              }}
              aria-pressed={active}
              sx={{
                all: 'unset',
                cursor: 'pointer',
                fontSize: 12,
                lineHeight: 1.45,
                fontWeight: active ? 600 : 400,
                color: active ? tokens.teal : tokens.muted,
                whiteSpace: 'pre',
                '&:focus-visible': { outline: `2px solid ${tokens.teal}`, outlineOffset: 2 },
              }}
            >
              {option.label}
              {option.count !== undefined && `  ${option.count}`}
            </Box>
          );
        })}
      </Box>

      {/* Search and filters */}
      <Box sx={{ display: 'flex', gap: '12px', px: '22px', pt: '2px', pb: '22px', flexWrap: 'wrap' }}>
        <InputBase
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder={props.searchPlaceholder}
          inputProps={{ 'aria-label': props.searchPlaceholder }}
          sx={{
            width: { xs: '100%', sm: 300 },
            height: 44,
            px: 2,
            border: `1px solid ${tokens.line}`,
            borderRadius: '8px',
            fontSize: 13,
            color: tokens.ink,
            bgcolor: tokens.white,
            '& input::placeholder': { color: tokens.muted, opacity: 1 },
          }}
        />
        <Box sx={{ flex: '1 0 0', display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {props.filters}
          <Button
            variant="outlined"
            startIcon={newestFirst ? <ArrowUpwardIcon sx={{ fontSize: 16 }} /> : <ArrowDownwardIcon sx={{ fontSize: 16 }} />}
            onClick={() => setNewestFirst((value) => !value)}
          >
            {props.sortLabel ?? 'Sort by date'}
          </Button>
        </Box>
      </Box>

      {/* Column headings (hidden on phones) */}
      <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: '18px', bgcolor: tokens.tableHead, px: '22px', py: '12px' }}>
        <Typography sx={{ flex: '1 0 0', fontSize: 10, fontWeight: 600, color: tokens.muted, lineHeight: 1.45 }}>
          {mainColumn.label}
        </Typography>
        {otherColumns.map((column) => (
          <Typography key={column.label} sx={{ width: column.width, flexShrink: 0, fontSize: 10, fontWeight: 600, color: tokens.muted, lineHeight: 1.45 }}>
            {column.label}
          </Typography>
        ))}
        <Box sx={{ width: 28, flexShrink: 0 }} />
      </Box>

      {/* Rows, or loading / error / empty */}
      {error ? (
        <Alert
          severity="error"
          sx={{ m: '22px' }}
          action={
            <Button color="inherit" size="small" onClick={props.onRetry}>
              Try again
            </Button>
          }
        >
          {error.message}
        </Alert>
      ) : loading && items.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : pageItems.length === 0 ? (
        <Typography sx={{ ...cellText, fontSize: 13, textAlign: 'center', py: 6, px: 3 }}>
          {query ? `Nothing matches “${search.trim()}”.` : props.emptyText}
        </Typography>
      ) : (
        pageItems.map((item) => (
          <Box
            key={props.getKey(item)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '18px',
              minHeight: 76,
              px: '22px',
              py: 1,
              position: 'relative',
              opacity: props.isFaded?.(item) ? 0.7 : 1,
              // Row divider, inset like the design
              '&:not(:last-of-type)::after': {
                content: '""',
                position: 'absolute',
                left: 22,
                right: 22,
                bottom: 0,
                height: '1px',
                bgcolor: tokens.rowLine,
              },
            }}
          >
            <Box sx={{ flex: '1 0 0', minWidth: 0 }}>{mainColumn.render(item)}</Box>
            {otherColumns.map((column) => (
              <Box
                key={column.label}
                sx={{ width: { md: column.width }, flexShrink: 0, display: hideOnMobile(column), alignItems: 'center', ...cellText }}
              >
                {column.render(item)}
              </Box>
            ))}
            <RowMenu label={`Actions for this item`} actions={rowActions(item)} />
          </Box>
        ))
      )}

      {/* Pagination */}
      {visible.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', p: '20px', borderTop: `1px solid ${tokens.rowLine}` }}>
          <Typography sx={{ flex: '1 0 0', fontSize: 11, color: tokens.muted }}>
            Showing {start + 1}–{start + pageItems.length} of {visible.length} {props.noun ?? 'items'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <PageButton label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              ←
            </PageButton>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <PageButton key={number} label={`Page ${number}`} active={number === currentPage} onClick={() => setPage(number)}>
                {number}
              </PageButton>
            ))}
            <PageButton label="Next page" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
              →
            </PageButton>
          </Box>
        </Box>
      )}
    </Paper>
  );
}

type PageButtonProps = {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function PageButton({ label, active = false, disabled = false, onClick, children }: PageButtonProps) {
  return (
    <Box
      component="button"
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      sx={{
        all: 'unset',
        cursor: disabled ? 'default' : 'pointer',
        minWidth: 24,
        textAlign: 'center',
        fontSize: 12,
        lineHeight: '24px',
        borderRadius: '5px',
        color: active ? tokens.teal : tokens.muted,
        fontWeight: active ? 600 : 400,
        opacity: disabled ? 0.4 : 1,
        '&:hover:not(:disabled)': { bgcolor: tokens.bg },
        '&:focus-visible': { outline: `2px solid ${tokens.teal}` },
      }}
    >
      {children}
    </Box>
  );
}

/** The main cell of a row: title and a small detail line. */
export function ItemTitle({ title, detail, struck = false }: { title: string; detail?: ReactNode; struck?: boolean }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: 500,
          color: tokens.ink,
          lineHeight: 1.45,
          overflowWrap: 'anywhere',
          textDecoration: struck ? 'line-through' : 'none',
        }}
      >
        {title}
      </Typography>
      {detail && <Typography sx={{ fontSize: 11, color: tokens.muted, lineHeight: 1.45, overflowWrap: 'anywhere' }}>{detail}</Typography>}
    </Box>
  );
}
