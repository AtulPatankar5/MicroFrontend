import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from '@mui/material';
import type { UserRecord } from '../types';

interface DeleteConfirmDialogProps {
  user: UserRecord | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: (user: UserRecord) => Promise<void>;
}

export function DeleteConfirmDialog({
  user,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) {
  return (
    <Dialog
      open={Boolean(user)}
      onClose={isDeleting ? undefined : onCancel}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>
        <Stack direction="row" spacing={1} alignItems="center">
          <WarningAmberOutlinedIcon color="error" />
          <span>Confirm Deletion</span>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete <strong>{user?.name}</strong> ({user?.email})? This action
          removes the record from the SQLite database.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onCancel} disabled={isDeleting} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={isDeleting || !user}
          startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : undefined}
          onClick={() => {
            if (user) {
              void onConfirm(user);
            }
          }}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
