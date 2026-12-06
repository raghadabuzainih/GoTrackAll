import { CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards';
import { AuthProvider } from './context/AuthProvider';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { DebtsPage } from './features/debts/DebtsPage';
import { DocumentsPage } from './features/documents/DocumentsPage';
import { ExpiryItemsPage } from './features/expiry-items/ExpiryItemsPage';
import { FOOD_CONFIG, MEDICINES_CONFIG } from './features/expiry-items/expiry-configs';
import { PersonalCarePage } from './features/personal-care/PersonalCarePage';
import { RemindersPage } from './features/reminders/RemindersPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { TasksPage } from './features/tasks/TasksPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { theme } from './theme';

export const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Logged-out only */}
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Logged-in only, inside the sidebar layout */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route index element={<DashboardPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/documents" element={<DocumentsPage />} />
                <Route path="/debts" element={<DebtsPage />} />
                <Route path="/personal-care" element={<PersonalCarePage />} />
                <Route path="/medicines" element={<ExpiryItemsPage config={MEDICINES_CONFIG} />} />
                <Route path="/food" element={<ExpiryItemsPage config={FOOD_CONFIG} />} />
                <Route path="/reminders" element={<RemindersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};
