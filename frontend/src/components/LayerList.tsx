import type { MapLayer } from '../types/layer'
import StatusBadge from './StatusBadge'
import { EmptyState } from './StateMessage'

interface Props {
  layers: MapLayer[]
  onPatch: (id: string, changes: Partial<MapLayer>) => void
  onRemove: (id: string) => void
  onZoom: (id: string) => void
}

const btn = 'border-2 border-ink px-3 py-1 text-xs font-bold active:bg-brand active:text-white'

export default function LayerList({ layers, onPatch, onRemove, onZoom }: Props) {
  if (layers.length === 0) return <EmptyState text="No layers yet. Add a GeoJSON file." />

  return (
    <ul>
      {layers.map((l) => (
        <li key={l.id} className="mb-3 border-2 border-ink bg-white p-3">
          <div className="mb-2 flex items-center gap-2">
            <input
              id={`vis-${l.id}`}
              type="checkbox"
              checked={l.visible}
              onChange={(e) => onPatch(l.id, { visible: e.target.checked })}
              className="h-4 w-4 accent-brand"
            />
            <span
              className="inline-block h-3 w-3 border border-ink"
              style={{ background: l.color }}
              aria-hidden="true"
            />
            <label htmlFor={`vis-${l.id}`} className="text-sm font-bold">
              {l.name}
            </label>
          </div>

          <div className="mb-2 flex flex-wrap gap-2">
            <StatusBadge label={l.kind} />
            <StatusBadge label={l.validation} />
          </div>

          <p className="text-xs">
            {l.geometry} · {l.featureCount} feature{l.featureCount === 1 ? '' : 's'}
          </p>
          <p className="text-xs">Source: {l.source}</p>
          <p className="mb-2 text-xs">CRS: not verified (assumed WGS84 lon/lat)</p>

          <label htmlFor={`op-${l.id}`} className="block text-xs font-semibold">
            Opacity {Math.round(l.opacity * 100)}%
          </label>
          <input
            id={`op-${l.id}`}
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={l.opacity}
            onChange={(e) => onPatch(l.id, { opacity: Number(e.target.value) })}
            className="mb-3 w-full accent-brand"
          />

          {l.warnings.length > 0 && (
            <ul className="mb-3 list-disc pl-5 text-xs font-semibold">
              {l.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}

          <div className="flex gap-2">
            <button className={btn} onClick={() => onZoom(l.id)}>Zoom to</button>
            <button className={btn} onClick={() => onRemove(l.id)}>Remove</button>
          </div>
        </li>
      ))}
    </ul>
  )
}