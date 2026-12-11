import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Alert, Typography } from '@mui/material';

export function PocDisclaimerBanner() {
  return (
    <Alert
      severity="info"
      icon={<InfoOutlinedIcon fontSize="small" />}
      sx={{ mb: 3, borderRadius: 2 }}
    >
      <Typography variant="body2">
        <strong>Architecture POC Notice:</strong> Authentication state and open user APIs are
        intentionally simplified for Microfrontend demonstration only (no JWT, bcrypt, or production
        security).
      </Typography>
    </Alert>
  );
}
