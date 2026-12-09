import type { Feature, FeatureCollection, Geometry } from 'geojson'
import type { LayerGeometry } from '../types/layer'

export type BBox = [number, number, number, number]

export interface ParsedGeoJSON {
  data: FeatureCollection
  geometry: LayerGeometry
  featureCount: number
  bounds: BBox | null
  warnings: string[]
}

export type ParseResult = { ok: true; value: ParsedGeoJSON } | { ok: false; error: string }

function family(g: Geometry): LayerGeometry {
  switch (g.type) {
    case 'Point':
    case 'MultiPoint':
      return 'Point'
    case 'LineString':
    case 'MultiLineString':
      return 'Line'
    case 'Polygon':
    case 'MultiPolygon':
      return 'Polygon'
    default:
      return 'Mixed'
  }
}

function visit(coords: unknown, fn: (x: number, y: number) => void) {
  if (!Array.isArray(coords)) return
  if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
    fn(coords[0], coords[1])
    return
  }
  for (const c of coords) visit(c, fn)
}

function visitGeometry(g: Geometry, fn: (x: number, y: number) => void) {
  if (g.type === 'GeometryCollection') g.geometries.forEach((x) => visitGeometry(x, fn))
  else visit(g.coordinates, fn)
}

export function parseGeoJSON(text: string): ParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Not valid JSON.' }
  }

  const obj = raw as { type?: string; features?: unknown; crs?: unknown } | null
  let features: Feature[]
  if (obj?.type === 'FeatureCollection' && Array.isArray(obj.features)) {
    features = obj.features as Feature[]
  } else if (obj?.type === 'Feature') {
    features = [raw as Feature]
  } else {
    return { ok: false, error: 'Expected a GeoJSON FeatureCollection or Feature.' }
  }
  if (features.length === 0) return { ok: false, error: 'Contains no features.' }

  const families = new Set<LayerGeometry>()
  let noGeometry = 0
  let outOfRange = false
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

  try {
    for (const f of features) {
      if (!f?.geometry) {
        noGeometry++
        continue
      }
      families.add(family(f.geometry))
      visitGeometry(f.geometry, (x, y) => {
        if (Math.abs(x) > 180 || Math.abs(y) > 90) outOfRange = true
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
      })
    }
  } catch {
    return { ok: false, error: 'Could not read the geometries in this file.' }
  }

  if (families.size === 0) return { ok: false, error: 'No features have geometry.' }

  const warnings: string[] = []
  if (noGeometry > 0) warnings.push(`${noGeometry} feature(s) have no geometry and are not shown.`)
  if (outOfRange) {
    warnings.push(
      'Some coordinates are outside the longitude/latitude range. The file may use a projected CRS. Confirm the CRS before relying on this layer.'
    )
  }
  if (obj && 'crs' in obj) {
    warnings.push('File declares a "crs" member. The backend must confirm the CRS.')
  }

  const shown = features.filter((f) => f?.geometry)
  const geometry: LayerGeometry = families.size === 1 ? [...families][0] : 'Mixed'
  const bounds: BBox | null =
    Number.isFinite(minX) && !outOfRange ? [minX, minY, maxX, maxY] : null

  return {
    ok: true,
    value: {
      data: { type: 'FeatureCollection', features: shown },
      geometry,
      featureCount: shown.length,
      bounds,
      warnings,
    },
  }
}