import { Fragment, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import FileDropzone from '../../components/FileDropzone'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EmptyState } from '../../components/StateMessage'
import { useDatasets } from '../../hooks/useDatasets'
import { MAX_SIZE_MB, SUPPORTED_FORMATS } from '../../services/datasets'
import { formatBytes, formatDateTime } from '../../utils/format'

const btn = 'border-2 border-ink px-3 py-1 text-xs font-bold active:bg-brand active:text-white'

export default function DatasetsPage() {
  const { datasets, addFiles, remove } = useDatasets()
  const [openId, setOpenId] = useState<string | null>(null)
  const [removeId, setRemoveId] = useState<string | null>(null)
  const toRemove = datasets.find((d) => d.id === removeId)

  return (
    <>
      <PageHeader title="Data manager" note="Upload datasets and check their validation status." />
      <p className="mb-4 border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
        MOCK UPLOAD: files are not sent to a server yet. Formats and size limit are provisional.
      </p>

      <div className="mb-6">
        <FileDropzone
          onFiles={addFiles}
          accept={SUPPORTED_FORMATS.join(',')}
          hint={`Provisional: ${SUPPORTED_FORMATS.join(', ')} up to ${MAX_SIZE_MB} MB each.`}
        />
      </div>

      {datasets.length === 0 ? (
        <EmptyState text="No datasets yet. Upload a file to begin." />
      ) : (
        <div className="overflow-x-auto border-2 border-ink bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-ink bg-brand text-white">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Format</th>
                <th className="p-3">Size</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {datasets.map((d) => (
                <Fragment key={d.id}>
                  <tr className="border-b border-ink align-top">
                    <td className="p-3 font-semibold">{d.name}</td>
                    <td className="p-3">{d.format}</td>
                    <td className="p-3">{formatBytes(d.sizeBytes)}</td>
                    <td className="p-3">
                      <StatusBadge label={d.status} />
                      {d.status === 'Uploading' && (
                        <div
                          role="progressbar"
                          aria-valuenow={d.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Uploading ${d.name}`}
                          className="mt-2 h-3 w-32 border-2 border-ink bg-white"
                        >
                          <div className="h-full bg-brand" style={{ width: `${d.progress}%` }} />
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button className={btn} onClick={() => setOpenId(openId === d.id ? null : d.id)}>
                          {openId === d.id ? 'Hide details' : 'Details'}
                        </button>
                        <button className={btn} onClick={() => setRemoveId(d.id)}>Remove</button>
                      </div>
                    </td>
                  </tr>
                  {openId === d.id && (
                    <tr className="border-b border-ink bg-surface">
                      <td colSpan={5} className="p-4">
                        <dl className="mb-3 grid grid-cols-[10rem_1fr] gap-y-1 text-sm">
                          <dt className="font-semibold">Uploaded</dt><dd>{formatDateTime(d.uploadedAt)}</dd>
                          <dt className="font-semibold">CRS</dt><dd>{d.crs ?? 'Not reported (backend validation pending)'}</dd>
                          <dt className="font-semibold">Layer type</dt><dd>Not reported</dd>
                          <dt className="font-semibold">Source</dt><dd>Not reported</dd>
                        </dl>
                        {d.errors.length > 0 && (
                          <>
                            <h3 className="text-sm font-bold">Errors</h3>
                            <ul className="mb-2 list-disc pl-5 text-sm">
                              {d.errors.map((e) => <li key={e}>{e}</li>)}
                            </ul>
                          </>
                        )}
                        {d.warnings.length > 0 && (
                          <>
                            <h3 className="text-sm font-bold">Warnings</h3>
                            <ul className="list-disc pl-5 text-sm">
                              {d.warnings.map((w) => <li key={w}>{w}</li>)}
                            </ul>
                          </>
                        )}
                        {d.errors.length === 0 && d.warnings.length === 0 && (
                          <p className="text-sm">No errors or warnings reported yet.</p>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toRemove && (
        <ConfirmDialog
          title="Remove dataset?"
          message={`"${toRemove.name}" will be removed from this list.`}
          confirmLabel="Remove"
          onConfirm={() => { remove(toRemove.id); setRemoveId(null) }}
          onCancel={() => setRemoveId(null)}
        />
      )}
    </>
  )
}