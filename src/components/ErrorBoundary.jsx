// If a screen crashes, show a friendly message instead of a blank page.
// Saved data is untouched, so going home usually fixes it.

import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Forge crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="mx-auto max-w-xl p-6 pt-16 text-center">
        <p className="text-2xl font-bold">Something went wrong</p>
        <p className="mt-2 text-sm text-zinc-400">Your data is safe. Try going back to the dashboard.</p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-zinc-900 p-3 text-left text-xs text-red-300">{String(this.state.error?.message ?? this.state.error)}</pre>
        <button
          type="button"
          className="mt-6 h-12 rounded-xl bg-orange-500 px-6 font-semibold text-zinc-950"
          onClick={() => {
            window.location.hash = '#/'
            window.location.reload()
          }}
        >
          Back to dashboard
        </button>
      </div>
    )
  }
}
