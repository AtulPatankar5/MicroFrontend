import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { getApiErrorMessage } from '@mf-poc/shared-utils';
import { USER_ROLES, type UserFormValues, type UserRecord } from '../types';

const userFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  role: z.enum(USER_ROLES),
});

interface UserFormDialogProps {
  open: boolean;
  editingUser: UserRecord | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => Promise<void>;
}

export function UserFormDialog({
  open,
  editingUser,
  isSubmitting,
  onClose,
  onSubmit,
}: UserFormDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEditMode = Boolean(editingUser);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'User',
    },
  });

  useEffect(() => {
    if (open) {
      setSubmitError(null);
      reset(
        editingUser
          ? {
              name: editingUser.name,
              email: editingUser.email,
              role: editingUser.role,
            }
          : {
              name: '',
              email: '',
              role: 'User',
            },
      );
    }
  }, [open, editingUser, reset]);

  const handleFormSubmit = async (values: UserFormValues) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
      onClose();
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, `Failed to ${isEditMode ? 'update' : 'create'} user.`),
      );
    }
  };

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle fontWeight={700}>
        {isEditMode ? `Edit User — ${editingUser?.name}` : 'Add New User'}
      </DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 0.5 }}>
            {submitError && (
              <Alert severity="error" onClose={() => setSubmitError(null)}>
                {submitError}
              </Alert>
            )}

            <TextField
              label="Full Name"
              fullWidth
              autoFocus
              disabled={isSubmitting}
              placeholder="e.g. Ananya Rao"
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register('name')}
            />

            <TextField
              label="Email Address"
              type="email"
              fullWidth
              disabled={isSubmitting}
              placeholder="e.g. ananya@example.com"
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              {...register('email')}
            />

            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Role"
                  fullWidth
                  disabled={isSubmitting}
                  error={Boolean(errors.role)}
                  helperText={errors.role?.message}
                >
                  {USER_ROLES.map((role) => (
                    <MenuItem key={role} value={role}>
                      {role}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={isSubmitting} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create User'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
