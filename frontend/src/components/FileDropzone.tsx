import { useRef, useState, type DragEvent } from 'react'

interface Props {
  onFiles: (files: File[]) => void
  accept?: string
  hint?: string
}

export default function FileDropzone({ onFiles, accept, hint }: Props) {
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const drop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    onFiles(Array.from(e.dataTransfer.files))
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
      className={`border-2 border-dashed border-ink p-6 text-center ${
        dragging ? 'bg-brand text-white' : 'bg-white'
      }`}
    >
      <p className="mb-3 text-sm font-semibold">Drag files here or</p>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="bg-brand px-4 py-2 text-sm font-bold text-white active:bg-brand-dark"
      >
        Choose files
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      {hint && <p className="mt-3 text-xs">{hint}</p>}
    </div>
  )
}