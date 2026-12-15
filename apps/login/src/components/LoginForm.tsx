import { zodResolver } from '@hookform/resolvers/zod';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { callProducerApi } from '../services/producerApi';
import type { LoginFormValues } from '../types';
import { loadSDK } from '../sdk/loadSdk';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => Promise<void>;
  isLoading: boolean;
  errorMessage: string | null;
  onClearError?: () => void;
}

export function LoginForm({ onSubmit, isLoading, errorMessage, onClearError }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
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

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

useEffect(() => {
  loadSDK()
    .then(() => {
      // Initialize SDK here if required.
      // Execute SDK calls only after initialization.
    })
    .catch(console.error);
}, []);

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={2.5}>
        {errorMessage && (
          <Alert severity="error" onClose={onClearError}>
            {errorMessage}
          </Alert>
        )}

        <TextField
          label="Username"
          fullWidth
          autoComplete="username"
          autoFocus
          disabled={isLoading}
          placeholder="admin"
          error={Boolean(errors.username)}
          helperText={errors.username?.message}
          {...register('username')}
        />

        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          fullWidth
          autoComplete="current-password"
          disabled={isLoading}
          placeholder="Enter password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          {...register('password')}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                    disabled={isLoading}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isLoading}
          startIcon={
            isLoading ? <CircularProgress size={18} color="inherit" /> : <LockOutlinedIcon />
          }
          sx={{ py: 1.25, fontWeight: 600 }}
        >
          {isLoading ? 'Signing in...' : 'Sign In'}
        </Button>

        <Button
          type="button"
          variant="outlined"
          color="secondary"
          fullWidth
          disabled={isLoading || isTestingPost}
          onClick={() => void handleTestPost()}
          startIcon={
            isTestingPost ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />
          }
        >
          {isTestingPost ? 'Calling PD-Dev POST...' : 'Call PD-Dev POST'}
        </Button>
      </Stack>
    </Box>
  );
}
