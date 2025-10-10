import React, { Component } from 'react';
import type { ReactNode } from 'react';
import { Button, Card, CardBody } from '@heroui/react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // update   state so the next render can display the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // record error information
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });

    // call optional error handling callback
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      // if there is a custom fallback UI, use it
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // default error UI
      return (
        <div className="w-full h-full flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardBody className="text-center py-8">
              <div className="flex justify-center mb-4">
                <AlertTriangle size={48} className="text-danger-500" />
              </div>
              
              <h2 className="text-lg font-semibold text-danger-600 mb-2">
                An error occurred
              </h2>
              
              <p className="text-sm text-default-600 mb-4">
                Sorry, the application encountered an unexpected error. Please try refreshing the page or contact technical support.
              </p>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="text-left mb-4">
                  <summary className="text-xs text-default-500 cursor-pointer mb-2">
                    Error details (development mode)
                  </summary>
                  <div className="bg-danger-50 border border-danger-200 rounded p-3">
                    <pre className="text-xs text-danger-700 whitespace-pre-wrap overflow-auto max-h-32">
                      {this.state.error.toString()}
                      {this.state.errorInfo?.componentStack}
                    </pre>
                  </div>
                </details>
              )}

              <div className="flex gap-2 justify-center">
                <Button
                  color="primary"
                  variant="flat"
                  size="sm"
                  onPress={this.handleReset}
                  startContent={<RefreshCw size={16} />}
                >
                  Retry
                </Button>
                
                <Button
                  color="default"
                  variant="light"
                  size="sm"
                  onPress={() => window.location.reload()}
                >
                  Refresh page
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
