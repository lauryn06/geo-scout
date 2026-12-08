export default function StatusBadge({ label }: { label: string }) {
  return (
    <span className="inline-block border-2 border-ink bg-white px-2 py-0.5 text-xs font-bold">
      {label}
    </span>
  )
}