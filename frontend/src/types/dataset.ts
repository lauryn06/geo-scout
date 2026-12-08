export type DatasetStatus =
  | 'Uploading'
  | 'Pending validation'
  | 'Valid'
  | 'Warnings'
  | 'Failed'

export interface Dataset {
  id: string
  name: string
  format: string
  sizeBytes: number
  status: DatasetStatus
  progress: number
  uploadedAt: string
  crs: string | null
  warnings: string[]
  errors: string[]
}