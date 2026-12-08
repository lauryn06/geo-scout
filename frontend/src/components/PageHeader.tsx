export default function PageHeader({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-6 border-b-2 border-ink pb-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {note && <p className="mt-1 text-sm">{note}</p>}
    </div>
  )
}