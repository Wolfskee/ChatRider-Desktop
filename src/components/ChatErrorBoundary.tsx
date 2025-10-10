import React, { Component } from 'react';
import type { ReactNode } from 'react';
import { Card, CardBody } from '@heroui/react';
import { MessageCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ChatErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ChatErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-4xl mx-auto p-4">
          <Card className="border border-danger-200">
            <CardBody className="text-center py-8">
              <div className="flex justify-center mb-4">
                <MessageCircle size={48} className="text-danger-500" />
              </div>
              
              <h3 className="text-lg font-semibold text-danger-600 mb-2">
                Chat feature temporarily unavailable
              </h3>
              
              <p className="text-sm text-default-600 mb-4">
                The chat interface encountered a problem. Please try reloading or try again later.
              </p>

              <div className="flex gap-2 justify-center">
                <button
                  onClick={this.handleRetry}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm"
                >
                  <RefreshCw size={16} />
                  Retry
                </button>
              </div>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-4 text-left">
                  <summary className="text-xs text-default-500 cursor-pointer mb-2">
                    Error Details (Development Mode)
                  </summary>
                  <div className="bg-danger-50 border border-danger-200 rounded p-3">
                    <pre className="text-xs text-danger-700 whitespace-pre-wrap overflow-auto max-h-32">
                      {this.state.error.toString()}
                    </pre>
                  </div>
                </details>
              )}
            </CardBody>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
