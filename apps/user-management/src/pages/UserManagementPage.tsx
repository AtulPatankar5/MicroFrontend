import GroupIcon from '@mui/icons-material/Group';
import { Alert, Box, Card, CardContent, Chip, Snackbar, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { DeleteConfirmDialog } from '../components/DeleteConfirmDialog';
import { SearchToolbar } from '../components/SearchToolbar';
import { UserFormDialog } from '../components/UserFormDialog';
import { UserTable } from '../components/UserTable';
import { useUsers } from '../hooks/useUsers';
import type { UserFormValues, UserManagementRemoteProps, UserRecord } from '../types';

export function UserManagementPage({
  currentUser,
  onNotify,
  apiBaseUrl,
}: Partial<UserManagementRemoteProps>) {
  const {
    users,
    searchQuery,
    setSearchQuery,
    isLoading,
    isMutating,
    errorMessage,
    clearError,
    refresh,
    addUser,
    editUser,
    removeUser,
    localNotification,
    clearLocalNotification,
  } = useUsers({ apiBaseUrl, onNotify });

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserRecord | null>(null);

  const isStandalone = !currentUser;

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (user: UserRecord) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleSubmitForm = async (values: UserFormValues) => {
    if (editingUser) {
      await editUser(editingUser.id, values);
    } else {
      await addUser(values);
    }
  };

  const handleConfirmDelete = async (user: UserRecord) => {
    try {
      await removeUser(user);
      setDeletingUser(null);
    } catch {
      // Error notification already dispatched by useUsers
    }
  };

  return (
    <Box sx={{ p: isStandalone ? { xs: 2, sm: 4 } : 0 }}>
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={1.5}
        >
          <Stack spacing={0.5}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <GroupIcon color="primary" />
              <Typography variant="h5" fontWeight={700}>
                User Management
              </Typography>
              <Chip label="Remote MFE" size="small" color="secondary" variant="outlined" />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Manage workspace directory records persisted in SQLite via the shared Express API.
              {currentUser ? ` Signed in as ${currentUser.displayName}.` : ''}
            </Typography>
          </Stack>

          <Chip
            label={`${users.length} ${users.length === 1 ? 'user' : 'users'} shown`}
            color="primary"
            variant="outlined"
          />
        </Stack>

        {errorMessage && (
          <Alert severity="error" onClose={clearError}>
            {errorMessage}
          </Alert>
        )}

        <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack spacing={2.5}>
              <SearchToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onRefresh={() => void refresh()}
                onAddClick={handleOpenAdd}
                isLoading={isLoading}
              />

              <UserTable
                users={users}
                isLoading={isLoading}
                searchQuery={searchQuery}
                onEdit={handleOpenEdit}
                onDelete={setDeletingUser}
                onClearSearch={() => setSearchQuery('')}
                onAddUser={handleOpenAdd}
              />
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      <UserFormDialog
        open={formOpen}
        editingUser={editingUser}
        isSubmitting={isMutating}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <DeleteConfirmDialog
        user={deletingUser}
        isDeleting={isMutating}
        onCancel={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
      />

      {localNotification && (
        <Snackbar
          open
          autoHideDuration={4000}
          onClose={clearLocalNotification}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            severity={localNotification.severity}
            variant="filled"
            onClose={clearLocalNotification}
          >
            {localNotification.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}
