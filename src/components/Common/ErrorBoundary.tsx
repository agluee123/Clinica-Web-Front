import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary capturó un error de renderizado:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5">
          <div className="card border p-4 mx-auto" style={{ maxWidth: 520 }}>
            <div className="d-flex align-items-center gap-2 text-danger mb-2">
              <i className="bi bi-exclamation-octagon-fill fs-4"></i>
              <h5 className="fw-bold mb-0">Error inesperado en la vista</h5>
            </div>
            <p className="text-secondary small mb-3">
              Ocurrió un problema al renderizar esta sección. Podés recargar la página o volver al panel principal.
            </p>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => window.location.assign('/')}
              >
                Volver al inicio
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => window.location.reload()}
              >
                Recargar página
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
