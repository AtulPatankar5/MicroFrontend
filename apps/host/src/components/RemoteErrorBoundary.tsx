import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RemoteFallback } from './RemoteFallback';

interface RemoteErrorBoundaryProps {
  remoteName: string;
  remoteUrl: string;
  onRetry?: () => void;
  children: ReactNode;
}

interface RemoteErrorBoundaryState {
  hasError: boolean;
  errorMessage?: string;
}

export class RemoteErrorBoundary extends Component<
  RemoteErrorBoundaryProps,
  RemoteErrorBoundaryState
> {
  public state: RemoteErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): RemoteErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error(`[Host] Failed to load remote "${this.props.remoteName}":`, error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, errorMessage: undefined });
    if (this.props.onRetry) {
      this.props.onRetry();
    } else {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <RemoteFallback
          remoteName={this.props.remoteName}
          remoteUrl={this.props.remoteUrl}
          errorMessage={this.state.errorMessage}
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}
