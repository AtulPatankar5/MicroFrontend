import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';

interface RemoteLoadingFallbackProps {
  remoteName: string;
}

export function RemoteLoadingFallback({ remoteName }: RemoteLoadingFallbackProps) {
  return (
    <Box
      sx={{
        minHeight: 320,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      <CircularProgress />
      <Typography variant="body2" color="text.secondary">
        Loading {remoteName} via Module Federation...
      </Typography>
    </Box>
  );
}

interface RemoteErrorFallbackProps {
  remoteName: string;
  remoteUrl: string;
  errorMessage?: string;
  onRetry?: () => void;
}

export function RemoteFallback({
  remoteName,
  remoteUrl,
  errorMessage,
  onRetry,
}: RemoteErrorFallbackProps) {
  return (
    <Card
      variant="outlined"
      sx={{
        maxWidth: 620,
        mx: 'auto',
        my: 4,
        borderRadius: 3,
        borderColor: 'error.light',
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <CloudOffOutlinedIcon color="error" fontSize="large" />
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Unable to Load {remoteName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Module Federation remote fallback triggered
              </Typography>
            </Box>
          </Stack>

          <Alert severity="error">
            The Host shell could not load the remote module from <strong>{remoteUrl}</strong>.
            {errorMessage ? ` Details: ${errorMessage}` : ''}
          </Alert>

          <Typography variant="body2" color="text.secondary">
            Make sure the {remoteName} dev or preview server is running and accessible at the
            configured remote entry URL.
          </Typography>

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={onRetry ?? (() => window.location.reload())}
            >
              Retry Remote Load
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
