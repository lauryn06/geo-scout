import type { FeatureCollection } from 'geojson'

export type LayerGeometry = 'Point' | 'Line' | 'Polygon' | 'Mixed'

export interface MapLayer {
  id: string
  name: string
  kind: 'Raw' | 'Derived'
  geometry: LayerGeometry
  visible: boolean
  opacity: number
  color: string
  source: string
  validation: 'Client check only' | 'Warnings'
  warnings: string[]
  featureCount: number
  data: FeatureCollection
}