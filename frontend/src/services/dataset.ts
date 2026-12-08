// PROVISIONAL: confirm supported formats and size limit with the backend.
export const SUPPORTED_FORMATS = ['.geojson', '.json', '.zip', '.gpkg']
export const MAX_SIZE_MB = 50

export function getExtension(name: string): string {
  const i = name.lastIndexOf('.')
  return i === -1 ? '' : name.slice(i).toLowerCase()
}

/** Client-side checks only. Real validation (CRS, geometry) happens on the backend. */
export function checkFile(file: File): string[] {
  const errors: string[] = []
  if (!SUPPORTED_FORMATS.includes(getExtension(file.name))) {
    errors.push(`Unsupported format. Allowed: ${SUPPORTED_FORMATS.join(', ')}.`)
  }
  if (file.size === 0) errors.push('File is empty.')
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    errors.push(`File is larger than ${MAX_SIZE_MB} MB.`)
  }
  return errors
}

// MOCK upload: simulates progress. Replace with a real request in Week 6.
export function uploadDataset(_file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve) => {
    let pct = 0
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 20)
      onProgress(pct)
      if (pct === 100) {
        clearInterval(timer)
        resolve()
      }
    }, 250)
  })
}