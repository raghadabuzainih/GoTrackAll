import CloseIcon from '@mui/icons-material/Close';
import { Alert, Box, Button, Dialog, IconButton, Typography } from '@mui/material';
import type { FormEvent, ReactNode } from 'react';
import { tokens } from '../theme';

type FormDialogProps = {
  title: string;
  /** One friendly line under the title, e.g. "A small step toward a lighter day." */
  subtitle?: string;
  /** Text of the save button, e.g. "Create task" or "Save changes" */
  submitLabel?: string;
  /** Message at the top of the form (e.g. the API's error) */
  error?: string;
  submitting: boolean;
  onSubmit: (event?: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  children: ReactNode;
};

/**
 * The "Add a task" form card from the design, shown as a pop-up.
 * The page only renders it while it is open:
 *
 *   {page.editing && <TaskForm ... />}
 */
export function FormDialog({ title, subtitle, submitLabel = 'Save', error, submitting, onSubmit, onClose, children }: FormDialogProps) {
  return (
    <Dialog open onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={onSubmit} noValidate sx={{ p: { xs: '20px', sm: '26px' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography component="h2" sx={{ flex: 1, fontSize: 22, fontWeight: 600, color: tokens.ink, lineHeight: 1.45 }}>
            {title}
          </Typography>
          <IconButton aria-label="Close" onClick={onClose} disabled={submitting} sx={{ color: tokens.muted, mr: -1 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        {subtitle && <Typography sx={{ fontSize: 12, color: tokens.muted, mt: '14px' }}>{subtitle}</Typography>}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', mt: '20px' }}>
          {error && <Alert severity="error">{error}</Alert>}
          {children}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', mt: '20px' }}>
          <Button variant="outlined" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={submitting}>
            {submitLabel}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}

/** Two fields side by side (stacked on phones), like "Due date" + "Priority" in the design. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '16px' }}>{children}</Box>;
}
