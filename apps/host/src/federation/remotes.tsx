import { lazy, Suspense } from 'react';
import type { LoginRemoteProps, UserManagementRemoteProps } from '@mf-poc/shared-types';
import { RemoteErrorBoundary } from '../components/RemoteErrorBoundary';
import { RemoteLoadingFallback } from '../components/RemoteFallback';
import { LOGIN_REMOTE_URL, USER_MANAGEMENT_REMOTE_URL } from './remoteConfig';

const LazyLoginApp = lazy(() => import('loginRemote/LoginApp'));
const LazyUserManagementApp = lazy(() => import('userManagementRemote/UserManagementApp'));

export function FederatedLoginRemote(props: LoginRemoteProps) {
  return (
    <RemoteErrorBoundary remoteName="Login Remote" remoteUrl={LOGIN_REMOTE_URL}>
      <Suspense fallback={<RemoteLoadingFallback remoteName="Login Remote" />}>
        <LazyLoginApp {...props} />
      </Suspense>
    </RemoteErrorBoundary>
  );
}

export function FederatedUserManagementRemote(props: UserManagementRemoteProps) {
  return (
    <RemoteErrorBoundary remoteName="User Management Remote" remoteUrl={USER_MANAGEMENT_REMOTE_URL}>
      <Suspense fallback={<RemoteLoadingFallback remoteName="User Management Remote" />}>
        <LazyUserManagementApp {...props} />
      </Suspense>
    </RemoteErrorBoundary>
  );
}
