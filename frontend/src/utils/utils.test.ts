import { describe, expect, it } from 'vitest'
import { formatBytes } from './format'
import { targetsToCsv } from './csv'
import { parseGeoJSON } from './geojson'
import type { Target } from '../types/analysis'

describe('formatBytes', () => {
  it('formats sizes', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.0 MB')
  })
})

describe('targetsToCsv', () => {
  it('marks rows as MOCK and escapes commas', () => {
    const t: Target = {
      id: '1', runId: 'RUN-001', rank: 1, name: 'MOCK, one', score: 0.5,
      class: 'High', areaHa: 2, evidence: [], missingInputs: ['A', 'B'],
    }
    const csv = targetsToCsv([t])
    expect(csv).toContain('"MOCK, one"')
    expect(csv).toContain('A; B')
    expect(csv.trim().endsWith('MOCK')).toBe(true)
  })
})

describe('parseGeoJSON', () => {
  it('rejects invalid JSON', () => {
    expect('error' in parseGeoJSON('not json')).toBe(true)
  })

  it('reads a point and its bounds', () => {
    const text = JSON.stringify({
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [34, -13] } }],
    })
    const r = parseGeoJSON(text)
    expect('value' in r).toBe(true)
    if ('value' in r) {
      expect(r.value.featureCount).toBe(1)
      expect(r.value.geometry).toBe('Point')
      expect(r.value.bounds).toEqual([34, -13, 34, -13])
    }
  })

  it('warns when coordinates look projected', () => {
    const text = JSON.stringify({
      type: 'Feature', properties: {},
      geometry: { type: 'Point', coordinates: [500000, 8500000] },
    })
    const r = parseGeoJSON(text)
    expect('value' in r).toBe(true)
    if ('value' in r) expect(r.value.warnings.length).toBeGreaterThan(0)
  })
})