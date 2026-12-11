import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { UserManagementApp } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UserManagementApp />
  </StrictMode>,
);
