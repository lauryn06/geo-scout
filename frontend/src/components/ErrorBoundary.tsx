import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State { failed: boolean }

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI error:', error, info)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="m-6 border-2 border-ink bg-white p-6">
        <h1 className="mb-2 text-xl font-bold">Something went wrong</h1>
        <p className="mb-4 text-sm">The page hit an unexpected error. Reload to continue.</p>
        <button
          onClick={() => window.location.assign('/')}
          className="bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark"
        >
          Reload app
        </button>
      </div>
    )
  }
}