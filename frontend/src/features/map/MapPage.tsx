import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import FileDropzone from '../../components/FileDropzone'
import LayerList from '../../components/LayerList'
import StatusBadge from '../../components/StatusBadge'
import { useLayers } from '../../hooks/useLayers'
import { getExtension } from '../../services/datasets'
import { parseGeoJSON, type BBox } from '../../utils/geojson'
import type { MapLayer } from '../../types/layer'
import MapView, { type IdentifyResult } from './MapView'

const PALETTE = ['#0f766e', '#b45309', '#1d4ed8', '#9333ea', '#be123c']
const MAX_DISPLAY_MB = 10

export default function MapPage() {
  const { layers, add, patch, remove } = useLayers()
  const [focus, setFocus] = useState<BBox | null>(null)
  const [identified, setIdentified] = useState<IdentifyResult | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  const addFiles = async (files: File[]) => {
    const found: string[] = []
    let count = layers.length

    for (const file of files) {
      if (!['.geojson', '.json'].includes(getExtension(file.name))) {
        found.push(`${file.name}: only .geojson or .json files can be previewed.`)
        continue
      }
      if (file.size > MAX_DISPLAY_MB * 1024 * 1024) {
        found.push(`${file.name}: too large for browser display (limit ${MAX_DISPLAY_MB} MB). Large data should come from the backend as clipped or tiled output.`)
        continue
      }
      try {
        const result = parseGeoJSON(await file.text())
        if ('error' in result) {
          found.push(`${file.name}: ${result.error}`)
          continue
        }
        const v = result.value
        const layer: MapLayer = {
          id: crypto.randomUUID(),
          name: file.name.replace(/\.(geo)?json$/i, ''),
          kind: 'Raw',
          geometry: v.geometry,
          visible: true,
          opacity: 0.8,
          color: PALETTE[count % PALETTE.length],
          source: `Local file: ${file.name}`,
          validation: v.warnings.length ? 'Warnings' : 'Client check only',
          warnings: v.warnings,
          featureCount: v.featureCount,
          data: v.data,
        }
        count++
        add(layer)
        if (v.bounds) setFocus(v.bounds)
      } catch {
        found.push(`${file.name}: could not be read.`)
      }
    }
    setErrors(found)
  }

  const zoomTo = (id: string) => {
    const l = layers.find((x) => x.id === id)
    if (!l) return
    const parsed = parseGeoJSON(JSON.stringify(l.data))
    if (parsed.ok && parsed.value.bounds) setFocus([...parsed.value.bounds] as BBox)
  }

  const handleRemove = (id: string) => {
    remove(id)
    if (identified?.layerId === id) setIdentified(null)
  }

  const entries = identified ? Object.entries(identified.properties) : []

  return (
    <>
      <PageHeader title="Map viewer" note="Inspect layers on the basemap." />
      <p className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        LOCAL PREVIEW: layers load from your computer only and are not saved. No core boundary has been supplied yet.
      </p>

      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <aside className="order-2 lg:order-1">
          <h2 className="mb-2 font-bold">Add layer</h2>
          <div className="mb-4">
            <FileDropzone
              onFiles={addFiles}
              accept=".geojson,.json"
              hint={`GeoJSON only, up to ${MAX_DISPLAY_MB} MB.`}
            />
          </div>

          {errors.length > 0 && (
            <ul role="alert" className="mb-4 list-disc border-2 border-ink bg-white py-2 pl-7 pr-3 text-sm font-semibold">
              {errors.map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}

          <h2 className="mb-2 font-bold">Layers</h2>
          <LayerList layers={layers} onPatch={patch} onRemove={handleRemove} onZoom={zoomTo} />

          <h2 className="mb-2 mt-4 font-bold">Identify</h2>
          <div className="border-2 border-ink bg-white p-3 text-sm">
            {!identified ? (
              <p>Click a feature on the map to see its attributes.</p>
            ) : (
              <>
                <p className="font-bold">{identified.layerName}</p>
                <p className="mb-2 text-xs">Source: {identified.source}</p>
                {entries.length === 0 ? (
                  <p className="mb-2">This feature has no attributes.</p>
                ) : (
                  <dl className="mb-2 grid grid-cols-[7rem_1fr] gap-y-1 break-words">
                    {entries.map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="font-semibold">{k}</dt>
                        <dd>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <StatusBadge label="Raw attributes" />
                <p className="mt-2 text-xs">
                  Shown exactly as in the source file. Missing fields are not filled in. Not a score, confidence or probability.
                </p>
              </>
            )}
          </div>
        </aside>

        <div className="order-1 lg:order-2">
          <MapView layers={layers} focus={focus} onIdentify={setIdentified} />
        </div>
      </div>
    </>
  )
}