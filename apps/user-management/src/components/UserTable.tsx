import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { formatDate, getRoleChipColor } from '@mf-poc/shared-utils';
import type { UserRecord } from '../types';

interface UserTableProps {
  users: UserRecord[];
  isLoading: boolean;
  searchQuery: string;
  onEdit: (user: UserRecord) => void;
  onDelete: (user: UserRecord) => void;
  onClearSearch: () => void;
  onAddUser: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function UserTable({
  users,
  isLoading,
  searchQuery,
  onEdit,
  onDelete,
  onClearSearch,
  onAddUser,
}: UserTableProps) {
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{ borderRadius: 2, overflow: 'hidden' }}
    >
      {isLoading && <LinearProgress />}

      {!isLoading && users.length === 0 ? (
        <Box sx={{ py: 7, px: 3, textAlign: 'center' }}>
          <PeopleOutlineIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={600} gutterBottom>
            {hasSearch ? 'No matching users found' : 'No users available'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            {hasSearch
              ? `No records matched "${searchQuery.trim()}". Try a different term or clear the filter.`
              : 'Get started by adding your first user record.'}
          </Typography>
          {hasSearch ? (
            <Button variant="outlined" onClick={onClearSearch}>
              Clear Search
            </Button>
          ) : (
            <Button variant="contained" onClick={onAddUser}>
              Add User
            </Button>
          )}
        </Box>
      ) : (
        <Table aria-label="Users table">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700, width: 70 }}>ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Created</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, width: 120 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    #{user.id}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText',
                      }}
                    >
                      {getInitials(user.name)}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>
                      {user.name}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {user.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.role}
                    size="small"
                    color={getRoleChipColor(user.role)}
                    variant={user.role === 'User' ? 'outlined' : 'filled'}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(user.createdAt)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Tooltip title={`Edit ${user.name}`}>
                    <IconButton
                      size="small"
                      color="primary"
                      aria-label={`Edit ${user.name}`}
                      onClick={() => onEdit(user)}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={`Delete ${user.name}`}>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label={`Delete ${user.name}`}
                      onClick={() => onDelete(user)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </TableContainer>
  );
}
