import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'حدث خطأ غير متوقع أثناء عرض الصفحة.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('React ErrorBoundary caught error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          dir="rtl"
          lang="ar"
          className="flex min-h-[100dvh] items-center justify-center bg-canvas-desk p-6 text-ink-dark"
        >
          <section
            role="alert"
            className="w-full max-w-md rounded-[16px] border border-border-neutral bg-surface-card p-6 text-center shadow-sm"
          >
            <h1 className="font-heading text-xl font-bold text-ink-dark">
              تعذّر عرض هذه الشاشة مؤقتاً
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              تقدمك ونقاطك محفوظة بأمان. يمكنك إعادة تحميل الصفحة للعودة إلى مسار التعلم.
            </p>
            {this.state.errorMessage ? (
              <p className="mt-2 rounded-lg bg-surface-muted px-3 py-2 text-xs text-ink-slate" dir="ltr">
                {this.state.errorMessage}
              </p>
            ) : null}
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl bg-action-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-action-primary-hover focus-visible:outline-3 focus-visible:outline-brand-gold"
            >
              إعادة التحميل والعودة للمسار
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
