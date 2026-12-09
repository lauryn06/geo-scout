import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type { MapLayer } from '../../types/layer'
import type { BBox } from '../../utils/geojson'
import MapLegend from '../../components/MapLegend'
maplibregl.setWorkerUrl(workerUrl)
export interface IdentifyResult {
  layerId: string
  layerName: string
  source: string
  properties: Record<string, unknown>
}

interface Props {
  layers: MapLayer[]
  focus: BBox | null
  onIdentify: (r: IdentifyResult | null) => void
}

const STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
}

const POLYGON = ['==', ['geometry-type'], 'Polygon'] as maplibregl.FilterSpecification
const LINEISH = ['!=', ['geometry-type'], 'Point'] as maplibregl.FilterSpecification
const POINT = ['==', ['geometry-type'], 'Point'] as maplibregl.FilterSpecification

export default function MapView({ layers, focus, onIdentify }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const added = useRef<Set<string>>(new Set())
  const layersRef = useRef<MapLayer[]>(layers)
  const identifyRef = useRef(onIdentify)
  const [ready, setReady] = useState(false)
  const [coords, setCoords] = useState<{ lng: number; lat: number } | null>(null)
  const [mapError, setMapError] = useState('')

  useEffect(() => {
    layersRef.current = layers
    identifyRef.current = onIdentify
  })

  // Create the map once
  useEffect(() => {
    if (!box.current) return
    let cancelled = false

    const map = new maplibregl.Map({
      container: box.current,
      style: STYLE,
      center: [34.3, -13.3],
      zoom: 5.5,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    map.addControl(new maplibregl.ScaleControl(), 'bottom-right')

    map.on('load', () => {
      if (!cancelled) setReady(true)
    })
    map.on('mousemove', (e) => setCoords({ lng: e.lngLat.lng, lat: e.lngLat.lat }))
    map.on('error', (e) => {
      if (cancelled) return
      console.error('MapLibre error:', e.error)
      setMapError(e.error?.message ?? 'Unknown map error')
    })

    map.on('click', (e) => {
      const ids = (map.getStyle().layers ?? [])
        .map((l) => l.id)
        .filter((id) => /^(fill|line|circle)-/.test(id))
      if (ids.length === 0) {
        identifyRef.current(null)
        return
      }
      const hit = map.queryRenderedFeatures(e.point, { layers: ids })[0]
      if (!hit) {
        identifyRef.current(null)
        return
      }
      const id = String(hit.source).replace('src-', '')
      const layer = layersRef.current.find((l) => l.id === id)
      identifyRef.current({
        layerId: id,
        layerName: layer?.name ?? id,
        source: layer?.source ?? 'Unknown',
        properties: hit.properties ?? {},
      })
    })

    mapRef.current = map
    const addedSet = added.current
    return () => {
      cancelled = true
      map.remove()
      mapRef.current = null
      addedSet.clear()
      setReady(false)
    }
  }, [])

  // Sync layers to the map
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return

    try {
      const wanted = new Set(layers.map((l) => l.id))
      for (const id of [...added.current]) {
        if (wanted.has(id)) continue
        for (const p of ['fill', 'line', 'circle']) {
          if (map.getLayer(`${p}-${id}`)) map.removeLayer(`${p}-${id}`)
        }
        if (map.getSource(`src-${id}`)) map.removeSource(`src-${id}`)
        added.current.delete(id)
      }

      for (const l of layers) {
        const src = `src-${l.id}`
        if (!added.current.has(l.id)) {
          map.addSource(src, { type: 'geojson', data: l.data })
          map.addLayer({ id: `fill-${l.id}`, type: 'fill', source: src, filter: POLYGON,
            paint: { 'fill-color': l.color } })
          map.addLayer({ id: `line-${l.id}`, type: 'line', source: src, filter: LINEISH,
            paint: { 'line-color': l.color, 'line-width': 2 } })
          map.addLayer({ id: `circle-${l.id}`, type: 'circle', source: src, filter: POINT,
            paint: { 'circle-color': l.color, 'circle-radius': 5, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1 } })
          added.current.add(l.id)
        }
        const vis = l.visible ? 'visible' : 'none'
        for (const p of ['fill', 'line', 'circle']) map.setLayoutProperty(`${p}-${l.id}`, 'visibility', vis)
        map.setPaintProperty(`fill-${l.id}`, 'fill-opacity', l.opacity * 0.4)
        map.setPaintProperty(`line-${l.id}`, 'line-opacity', l.opacity)
        map.setPaintProperty(`circle-${l.id}`, 'circle-opacity', l.opacity)
        map.setPaintProperty(`circle-${l.id}`, 'circle-stroke-opacity', l.opacity)
      }
    } catch (err) {
      console.error('Layer sync failed:', err)
      setMapError(err instanceof Error ? err.message : 'Layer sync failed')
    }
  }, [layers, ready])

  // Fit to bounds when asked
  useEffect(() => {
    if (!focus || !mapRef.current) return
    mapRef.current.fitBounds(
      [[focus[0], focus[1]], [focus[2], focus[3]]],
      { padding: 40, maxZoom: 15, duration: 0 }
    )
  }, [focus])

  return (
    <div className="relative h-[55vh] min-h-80 border-2 border-ink bg-white lg:h-[calc(100vh-14rem)]">
      <div ref={box} className="h-full w-full" />

      <div className="absolute left-3 top-3 z-10 border-2 border-ink bg-white px-2 py-1 text-xs font-semibold">
        {coords
          ? `Lon ${coords.lng.toFixed(5)}, Lat ${coords.lat.toFixed(5)}`
          : 'Move the cursor over the map'}
      </div>

      {mapError && (
        <div role="alert" className="absolute left-3 top-12 z-10 max-w-sm border-2 border-ink bg-white px-2 py-1 text-xs font-bold">
          Map error: {mapError}
        </div>
      )}

      <MapLegend layers={layers} />
    </div>
  )
}