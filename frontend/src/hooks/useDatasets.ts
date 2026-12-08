import { useCallback, useState } from 'react'
import type { Dataset } from '../types/dataset'
import { checkFile, getExtension, uploadDataset } from '../services/datasets'

export function useDatasets() {
  const [datasets, setDatasets] = useState<Dataset[]>([])

  const update = (id: string, patch: Partial<Dataset>) =>
    setDatasets((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))

  const addFiles = useCallback(async (files: File[]) => {
    await Promise.all(
      files.map(async (file) => {
        const id = crypto.randomUUID()
        const errors = checkFile(file)
        const base: Dataset = {
          id,
          name: file.name,
          format: getExtension(file.name) || 'unknown',
          sizeBytes: file.size,
          status: 'Uploading',
          progress: 0,
          uploadedAt: new Date().toISOString(),
          crs: null,
          warnings: [],
          errors: [],
        }
        if (errors.length) {
          setDatasets((prev) => [{ ...base, status: 'Failed', errors }, ...prev])
          return
        }
        setDatasets((prev) => [base, ...prev])
        try {
          await uploadDataset(file, (pct) => update(id, { progress: pct }))
          update(id, { status: 'Pending validation', progress: 100 })
        } catch {
          update(id, { status: 'Failed', errors: ['Upload failed. Try again.'] })
        }
      })
    )
  }, [])

  const remove = useCallback((id: string) => {
    setDatasets((prev) => prev.filter((d) => d.id !== id))
  }, [])

  return { datasets, addFiles, remove }
}