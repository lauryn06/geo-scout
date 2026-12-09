import type { MapLayer } from '../types/layer'

export default function MapLegend({ layers }: { layers: MapLayer[] }) {
  const visible = layers.filter((l) => l.visible)
  return (
    <div className="absolute bottom-3 left-3 z-10 max-w-56 border-2 border-ink bg-white p-3 text-xs">
      <h2 className="mb-2 font-bold">Legend</h2>
      <p className="mb-2">Basemap: OpenStreetMap</p>
      {visible.length === 0 ? (
        <p>No layers shown.</p>
      ) : (
        <ul className="space-y-1">
          {visible.map((l) => (
            <li key={l.id} className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 shrink-0 border border-ink"
                style={{ background: l.color }}
                aria-hidden="true"
              />
              <span>
                {l.name} ({l.geometry}, {l.kind.toLowerCase()})
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}