import { useCallback, useState } from 'react'
import type { MapLayer } from '../types/layer'

export function useLayers() {
  const [layers, setLayers] = useState<MapLayer[]>([])

  const add = useCallback((layer: MapLayer) => setLayers((p) => [...p, layer]), [])

  const patch = useCallback(
    (id: string, changes: Partial<MapLayer>) =>
      setLayers((p) => p.map((l) => (l.id === id ? { ...l, ...changes } : l))),
    []
  )

  const remove = useCallback((id: string) => setLayers((p) => p.filter((l) => l.id !== id)), [])

  return { layers, add, patch, remove }
}