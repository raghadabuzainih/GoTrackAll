import { Alert, Snackbar } from '@mui/material';

type ErrorSnackbarProps = {
  message: string | null;
  onClose: () => void;
};

/** A small error message at the bottom of the screen that disappears by itself. */
export function ErrorSnackbar({ message, onClose }: ErrorSnackbarProps) {
  return (
    <Snackbar open={message !== null} autoHideDuration={6000} onClose={onClose}>
      <Alert severity="error" variant="filled" onClose={onClose} sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
}
