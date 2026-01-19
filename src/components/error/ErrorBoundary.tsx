import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, Home, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <GlassCard className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1 }}
                className="w-16 h-16 mx-auto rounded-full bg-destructive/15 flex items-center justify-center mb-6"
              >
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </motion.div>

              <h1 className="font-display text-xl font-bold mb-2">
                Что-то пошло не так
              </h1>
              <p className="text-muted-foreground mb-6">
                Произошла непредвиденная ошибка. Пожалуйста, попробуйте обновить страницу
                или вернуться на главную.
              </p>

              <div className="flex flex-col gap-3">
                <Button onClick={this.handleRetry} className="w-full gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Обновить страницу
                </Button>
                <Button variant="outline" onClick={this.handleGoHome} className="w-full gap-2">
                  <Home className="w-4 h-4" />
                  На главную
                </Button>
              </div>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mt-6 p-4 bg-destructive/10 rounded-lg text-left overflow-auto">
                  <p className="text-xs font-mono text-destructive">
                    {this.state.error.toString()}
                  </p>
                </div>
              )}
            </GlassCard>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Inline error component for sections
export const InlineError: React.FC<{
  message?: string;
  onRetry?: () => void;
}> = ({ message = 'Не удалось загрузить данные', onRetry }) => (
  <GlassCard className="p-6 text-center">
    <AlertTriangle className="w-10 h-10 mx-auto text-accent-yellow mb-3" />
    <p className="text-muted-foreground mb-4">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry} className="gap-2">
        <RefreshCw className="w-4 h-4" />
        Повторить
      </Button>
    )}
  </GlassCard>
);

// Network error component
export const NetworkError: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => (
  <div className="min-h-screen bg-background flex items-center justify-center p-4">
    <GlassCard className="p-8 text-center max-w-md">
      <div className="w-16 h-16 mx-auto rounded-full bg-accent-yellow/15 flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8 text-accent-yellow" />
      </div>
      <h1 className="font-display text-xl font-bold mb-2">Нет подключения</h1>
      <p className="text-muted-foreground mb-6">
        Проверьте подключение к интернету и попробуйте снова
      </p>
      {onRetry && (
        <Button onClick={onRetry} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Повторить
        </Button>
      )}
    </GlassCard>
  </div>
);

export default ErrorBoundary;
