import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import { Box, Drawer, IconButton, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import accountIcon from '../assets/icons/account.svg';
import dashboardIcon from '../assets/icons/dashboard.svg';
import settingsIcon from '../assets/icons/settings.svg';
import { CATEGORIES } from '../constants/categories';
import { useAuth } from '../context/auth-context';
import { tokens } from '../theme';
import { GlobalSearch } from './GlobalSearch';
import { Logo } from './Logo';
import { MaskIcon } from './MaskIcon';
import { NotificationsMenu } from './NotificationsMenu';

const SIDEBAR_WIDTH = 236;

// Every page in the side menu, in order
const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: dashboardIcon },
  ...CATEGORIES.map(({ path, label, icon }) => ({ path, label, icon })),
  { path: '/settings', label: 'Settings', icon: settingsIcon },
];

/**
 * The page shell for logged-in pages: sidebar + top bar + the current page (<Outlet />).
 * On phones and tablets the sidebar is hidden and opens with the ☰ button.
 */
export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const currentPage = NAV_ITEMS.find((item) => item.path === pathname)?.label ?? '';

  const sidebar = <Sidebar onNavigate={() => setMobileMenuOpen(false)} />;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: tokens.white }}>
      {/* Sidebar: always visible on desktop, slide-in on smaller screens */}
      <Box component="nav" sx={{ width: { lg: SIDEBAR_WIDTH }, flexShrink: 0 }}>
        <Drawer
          variant="temporary"
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          sx={{ display: { xs: 'block', lg: 'none' }, '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, border: 'none' } }}
        >
          {sidebar}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{ display: { xs: 'none', lg: 'block' }, '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, border: 'none' } }}
        >
          {sidebar}
        </Drawer>
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top bar: breadcrumb, search, notifications */}
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            height: { xs: 64, md: 78 },
            bgcolor: tokens.surface,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            px: { xs: 2, md: '36px' },
          }}
        >
          <IconButton
            aria-label="Open menu"
            onClick={() => setMobileMenuOpen(true)}
            sx={{ display: { lg: 'none' }, ml: -1, color: tokens.ink }}
          >
            <MenuIcon />
          </IconButton>
          <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 12, color: tokens.muted }}>My workspace</Typography>
          <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 12, color: tokens.faint }}>/</Typography>
          <Typography sx={{ flex: '1 0 0', minWidth: 0, fontSize: 12, fontWeight: 500, color: tokens.ink }} noWrap>
            {currentPage}
          </Typography>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <GlobalSearch />
          </Box>
          <NotificationsMenu />
        </Box>

        {/* The current page */}
        <Box
          component="main"
          sx={{ flexGrow: 1, p: { xs: 2, md: '36px' }, display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: 1440, width: '100%' }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

/** The sidebar from the design: brand, workspace box, menu, a quiet note and the account. */
function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Box
      sx={{
        minHeight: '100%',
        bgcolor: tokens.surface,
        borderRight: `1px solid ${tokens.line}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '30px',
        pt: '32px',
        pb: '24px',
        px: '18px',
      }}
    >
      <Box component={Link} to="/" onClick={onNavigate} sx={{ p: '8px', textDecoration: 'none' }} aria-label="GoTrackAll home">
        <Logo />
      </Box>

      <Box sx={{ bgcolor: tokens.bg, borderRadius: '8px', p: '12px', display: 'flex', gap: '12px' }}>
        <MaskIcon src={dashboardIcon} color={tokens.teal} />
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink, lineHeight: 1.45 }}>Personal workspace</Typography>
          <Typography sx={{ fontSize: 10, color: tokens.muted, lineHeight: 1.45 }}>Your life, organized</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {NAV_ITEMS.map((item) => (
          <Box
            key={item.path}
            component={NavLink}
            to={item.path}
            // "end": the Dashboard link ("/") is only active on "/" itself
            end={item.path === '/'}
            onClick={onNavigate}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '11px',
              p: '11px',
              borderRadius: '7px',
              fontSize: 12,
              lineHeight: 1.45,
              color: tokens.ink,
              textDecoration: 'none',
              '& .nav-icon': { color: tokens.muted },
              '&:hover': { bgcolor: tokens.bg },
              '&.active': { bgcolor: tokens.sage, color: tokens.teal, fontWeight: 600 },
              '&.active .nav-icon': { color: tokens.teal },
              '&:focus-visible': { outline: `2px solid ${tokens.teal}` },
            }}
          >
            <Box className="nav-icon" sx={{ display: 'flex' }}>
              <MaskIcon src={item.icon} />
            </Box>
            {item.label}
          </Box>
        ))}
      </Box>

      <Box sx={{ flex: '1 0 0', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: '12px' }}>
        <Box sx={{ bgcolor: tokens.bg, borderRadius: '9px', p: '14px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <Typography sx={{ fontSize: 10, color: tokens.muted, lineHeight: 1.45 }}>One place. Less on your mind.</Typography>
        </Box>
        <AccountButton onNavigate={onNavigate} />
      </Box>
    </Box>
  );
}

/** "Your account" at the bottom of the sidebar: opens Settings / Log out. */
function AccountButton({ onNavigate }: { onNavigate: () => void }) {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const close = () => setAnchorEl(null);

  return (
    <>
      <Box
        component="button"
        type="button"
        aria-label="Account menu"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          all: 'unset',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          p: '4px',
          borderRadius: '7px',
          '&:hover': { bgcolor: tokens.bg },
          '&:focus-visible': { outline: `2px solid ${tokens.teal}` },
        }}
      >
        <MaskIcon src={accountIcon} size={20} color={tokens.teal} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: tokens.ink, lineHeight: 1.45 }} noWrap>
            {user?.name}
          </Typography>
          <Typography sx={{ fontSize: 10, color: tokens.muted, lineHeight: 1.45 }}>Personal account</Typography>
        </Box>
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={anchorEl !== null}
        onClose={close}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{user?.name}</Typography>
          <Typography sx={{ fontSize: 11, color: tokens.muted }}>{user?.email}</Typography>
        </Box>
        <MenuItem
          component={Link}
          to="/settings"
          onClick={() => {
            close();
            onNavigate();
          }}
        >
          <ListItemIcon>
            <MaskIcon src={settingsIcon} />
          </ListItemIcon>
          Settings
        </MenuItem>
        <MenuItem
          onClick={() => {
            close();
            void logout(); // ProtectedRoute then sends the user to /login
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}
