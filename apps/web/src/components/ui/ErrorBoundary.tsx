import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-md rounded-2xl border border-rose-500/40 bg-rose-950/60 p-6 text-center text-rose-100"
        >
          <h2 className="text-lg font-bold">Something went wrong</h2>
          <p className="mt-2 text-sm text-rose-200">
            Please refresh the page or return to the events dashboard.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
