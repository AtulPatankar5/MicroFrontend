import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import {
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material';
import { useState } from 'react';
import { callProducerApi } from '../services/producerApi';

interface SearchToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  onAddClick: () => void;
  isLoading: boolean;
}

export function SearchToolbar({
  searchQuery,
  onSearchChange,
  onRefresh,
  onAddClick,
  isLoading,
}: SearchToolbarProps) {
  const [isTestingPost, setIsTestingPost] = useState(false);

  const handleTestPost = async () => {
    setIsTestingPost(true);
    try {
      await callProducerApi('post', 'pd-dev');
    } catch {
      // Error already logged to console by callProducerApi
    } finally {
      setIsTestingPost(false);
    }
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent="space-between"
    >
      <TextField
        size="small"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by name, email, or role..."
        aria-label="Search users"
        sx={{ width: { xs: '100%', sm: 340 } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            endAdornment: searchQuery ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  edge="end"
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          },
        }}
      />

      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        <Tooltip title="Refresh users">
          <span>
            <IconButton
              aria-label="Refresh users"
              onClick={onRefresh}
              disabled={isLoading}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Button
          type="button"
          variant="outlined"
          color="secondary"
          disabled={isTestingPost}
          onClick={() => void handleTestPost()}
          startIcon={
            isTestingPost ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />
          }
          sx={{ fontWeight: 600 }}
        >
          {isTestingPost ? 'Calling PD-Dev...' : 'Call PD-Dev POST'}
        </Button>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onAddClick}
          sx={{ fontWeight: 600 }}
        >
          Add User
        </Button>
      </Stack>
    </Stack>
  );
}
