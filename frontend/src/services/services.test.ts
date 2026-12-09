import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkFile } from './datasets'
import { api } from './api'

afterEach(() => vi.unstubAllGlobals())

describe('checkFile', () => {
  it('rejects unsupported formats', () => {
    expect(checkFile(new File(['x'], 'a.png')).length).toBeGreaterThan(0)
  })
  it('rejects empty files', () => {
    expect(checkFile(new File([], 'a.geojson'))).toContain('File is empty.')
  })
  it('accepts a valid file', () => {
    expect(checkFile(new File(['{}'], 'a.geojson'))).toEqual([])
  })
})

describe('api client', () => {
  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ a: 1 }) }))
    await expect(api.get('/x')).resolves.toEqual({ a: 1 })
  })

  it('throws ApiError with status and server message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ message: 'Bad' }) }))
    await expect(api.get('/x')).rejects.toMatchObject({ status: 500, message: 'Bad' })
  })

  it('throws ApiError status 0 when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fail')))
    await expect(api.get('/x')).rejects.toMatchObject({ status: 0 })
  })
})