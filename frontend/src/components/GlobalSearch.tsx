import { Box, ClickAwayListener, InputBase, Paper, Popper, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api/client';
import searchIcon from '../assets/icons/search.svg';
import { CATEGORIES, type CategoryInfo } from '../constants/categories';
import { tokens } from '../theme';
import { MaskIcon } from './MaskIcon';

type SearchEntry = { id: string; title: string; info: CategoryInfo };

/**
 * "Search anything…" in the top bar. The first time it is focused it loads the
 * items of every category, then filters them by name as you type.
 * Ctrl+K (⌘K on Mac) jumps to it from anywhere.
 */
export function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  // The search box element, kept in state (not a ref) so the results popup can be positioned under it
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);

  // Ctrl+K / ⌘K focuses the search box (an external event, so an effect is the right tool)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function loadEntries() {
    if (entries) return;
    const lists = await Promise.all(
      CATEGORIES.map((info) =>
        api.get<{ id: string; title: string }[]>(info.path).then(
          (items) => items.map((item) => ({ id: item.id, title: item.title, info })),
          () => [], // a failing category just has no results
        ),
      ),
    );
    setEntries(lists.flat());
  }

  const text = query.trim().toLowerCase();
  const results = text && entries ? entries.filter((entry) => entry.title.toLowerCase().includes(text)).slice(0, 8) : [];

  function choose(entry: SearchEntry) {
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    navigate(entry.info.path);
  }

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box ref={setAnchorEl} sx={{ position: 'relative' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            width: { sm: 220, md: 258 },
            height: 38,
            px: '10px',
            bgcolor: tokens.bg,
            borderRadius: '7px',
          }}
        >
          <MaskIcon src={searchIcon} size={16} color={tokens.muted} />
          <InputBase
            inputRef={inputRef}
            value={query}
            placeholder="Search anything…"
            inputProps={{ 'aria-label': 'Search anything' }}
            onFocus={() => {
              setOpen(true);
              void loadEntries();
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpen(false);
                inputRef.current?.blur();
              }
              if (event.key === 'Enter' && results[0]) choose(results[0]);
            }}
            sx={{ flex: 1, fontSize: 12, color: tokens.ink, '& input::placeholder': { color: tokens.muted, opacity: 1 } }}
          />
          <Typography sx={{ fontSize: 10, color: tokens.muted, whiteSpace: 'nowrap' }}>⌘ K</Typography>
        </Box>

        <Popper open={open && text.length > 0} anchorEl={anchorEl} placement="bottom-end" sx={{ zIndex: 1300 }}>
          <Paper variant="outlined" sx={{ mt: 1, width: 320, maxWidth: 'calc(100vw - 24px)', py: 1, boxShadow: '0 8px 24px rgba(35,53,50,0.08)' }}>
            {entries === null ? (
              <Typography sx={{ fontSize: 12, color: tokens.muted, px: 2, py: 1 }}>Loading…</Typography>
            ) : results.length === 0 ? (
              <Typography sx={{ fontSize: 12, color: tokens.muted, px: 2, py: 1 }}>No matches for “{query.trim()}”</Typography>
            ) : (
              results.map((entry) => (
                <Box
                  key={entry.id}
                  component="button"
                  type="button"
                  onClick={() => choose(entry)}
                  sx={{
                    all: 'unset',
                    boxSizing: 'border-box',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '11px',
                    px: 2,
                    py: 1,
                    cursor: 'pointer',
                    '&:hover, &:focus-visible': { bgcolor: tokens.bg },
                  }}
                >
                  <MaskIcon src={entry.info.icon} color={tokens.muted} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink, overflowWrap: 'anywhere' }}>{entry.title}</Typography>
                    <Typography sx={{ fontSize: 10, color: tokens.muted }}>{entry.info.label}</Typography>
                  </Box>
                </Box>
              ))
            )}
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
}
