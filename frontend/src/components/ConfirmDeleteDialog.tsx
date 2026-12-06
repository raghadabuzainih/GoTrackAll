import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, Dialog, IconButton, Typography } from '@mui/material';
import { useState } from 'react';
import { tokens } from '../theme';

type ConfirmDeleteDialogProps = {
  /** e.g. "task" -> "Delete this task?" */
  noun: string;
  /** The name of the thing being deleted, or null when the dialog is closed */
  itemTitle: string | null;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

/** "Delete this reminder?" from the design, with Keep / Delete buttons. */
export function ConfirmDeleteDialog({ noun, itemTitle, onConfirm, onClose }: ConfirmDeleteDialogProps) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    await onConfirm();
    setDeleting(false);
    onClose();
  }

  return (
    <Dialog open={itemTitle !== null} onClose={deleting ? undefined : onClose} fullWidth maxWidth="sm">
      <Box sx={{ p: { xs: '20px', sm: '26px' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography component="h2" sx={{ flex: 1, fontSize: 22, fontWeight: 600, color: tokens.ink, lineHeight: 1.45 }}>
            Delete this {noun}?
          </Typography>
          <IconButton aria-label="Close" onClick={onClose} disabled={deleting} sx={{ color: tokens.muted, mr: -1 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Typography sx={{ fontSize: 13, color: tokens.muted, mt: '14px', overflowWrap: 'anywhere' }}>
          “{itemTitle}” will be permanently deleted. This won’t affect anything else.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', mt: '24px', flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={onClose} disabled={deleting}>
            Keep {noun}
          </Button>
          <Button
            loading={deleting}
            onClick={handleDelete}
            sx={{ bgcolor: tokens.dangerBg, color: tokens.rose, border: `1px solid ${tokens.dangerBg}`, '&:hover': { bgcolor: tokens.roseBg } }}
          >
            Delete {noun}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}
