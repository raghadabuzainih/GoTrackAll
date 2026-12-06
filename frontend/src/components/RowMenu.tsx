import { Box, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { tokens } from '../theme';

export type RowAction = {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  danger?: boolean;
};

/** The "···" button at the end of a row; opens a small menu of actions. */
export function RowMenu({ label, actions }: { label: string; actions: RowAction[] }) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const close = () => setAnchorEl(null);

  return (
    <>
      <Box
        component="button"
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          all: 'unset',
          cursor: 'pointer',
          width: 28,
          height: 28,
          flexShrink: 0,
          borderRadius: '6px',
          textAlign: 'center',
          fontSize: 18,
          fontWeight: 600,
          lineHeight: '24px',
          color: tokens.muted,
          '&:hover': { bgcolor: tokens.bg },
          '&:focus-visible': { outline: `2px solid ${tokens.teal}` },
        }}
      >
        ···
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={anchorEl !== null}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {actions.map((action) => (
          <MenuItem
            key={action.label}
            onClick={() => {
              close();
              action.onClick();
            }}
            sx={{ color: action.danger ? tokens.rose : tokens.ink, minWidth: 180 }}
          >
            {action.icon && <ListItemIcon sx={{ color: 'inherit', minWidth: '30px !important' }}>{action.icon}</ListItemIcon>}
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
