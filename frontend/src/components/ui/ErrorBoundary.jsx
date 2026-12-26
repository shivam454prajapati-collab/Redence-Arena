import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught UI error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-game-bg text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-game-card border border-game-border rounded-2xl p-8 space-y-4">
            <h1 className="text-2xl font-orbitron font-bold">Something went wrong</h1>
            <p className="text-gray-400 text-sm font-inter">
              An unexpected error occurred. Please reload the page or return home.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-primary py-2.5 px-6 text-sm"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
