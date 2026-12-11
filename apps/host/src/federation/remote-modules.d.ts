declare module 'loginRemote/LoginApp' {
  import type { ComponentType } from 'react';
  import type { LoginRemoteProps } from '@mf-poc/shared-types';
  const LoginApp: ComponentType<LoginRemoteProps>;
  export default LoginApp;
}

declare module 'userManagementRemote/UserManagementApp' {
  import type { ComponentType } from 'react';
  import type { UserManagementRemoteProps } from '@mf-poc/shared-types';
  const UserManagementApp: ComponentType<UserManagementRemoteProps>;
  export default UserManagementApp;
}
