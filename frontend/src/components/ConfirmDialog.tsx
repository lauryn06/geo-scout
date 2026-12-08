interface Props {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: Props) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="confirm-title"
        className="w-full max-w-sm border-2 border-ink bg-white p-5">
        <h2 id="confirm-title" className="mb-2 text-lg font-bold">{title}</h2>
        <p className="mb-5 text-sm">{message}</p>
        <div className="flex gap-3">
          <button onClick={onConfirm}
            className="bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark">
            {confirmLabel}
          </button>
          <button onClick={onCancel}
            className="border-2 border-ink px-4 py-2 text-sm font-bold active:bg-brand active:text-white">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}