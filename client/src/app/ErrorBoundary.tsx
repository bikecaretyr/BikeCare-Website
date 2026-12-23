import { Component, type ErrorInfo, type ReactNode } from 'react'

/** Also catches a page that fails to load after a new release replaced its file */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="flex flex-col items-center justify-center gap-4 p-8 py-24 text-center">
        <p className="font-heading text-2xl font-bold uppercase">Something went wrong</p>
        <p className="text-sm text-muted">Reload the page to carry on.</p>
        <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    )
  }
}
