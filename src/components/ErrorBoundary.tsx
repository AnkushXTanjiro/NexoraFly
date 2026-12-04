import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9F9FB] text-[#111113] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E4E4E7] rounded-2xl p-8 space-y-5">
            <p className="text-xs font-mono text-[#5C5C66]">Application Recovery</p>
            <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
            <p className="text-sm text-[#5C5C66] leading-relaxed">
              The interface encountered an unexpected error while synchronizing data. You can reload
              safely to continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#27272A] rounded-lg transition-colors whitespace-nowrap"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
