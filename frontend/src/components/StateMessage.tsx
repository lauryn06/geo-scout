export function LoadingState({ text = 'Loading…' }: { text?: string }) {
  return (
    <p role="status" className="border-2 border-ink bg-white p-4 text-sm font-semibold">
      {text}
    </p>
  )
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="border-2 border-ink bg-white p-4">
      <p className="mb-3 text-sm font-bold">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark">
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ text }: { text: string }) {
  return <p className="border-2 border-ink bg-white p-4 text-sm">{text}</p>
}