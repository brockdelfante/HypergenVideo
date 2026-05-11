'use client'

import { useRef, useState } from 'react'

interface AssetUploaderProps {
  projectId: string
  type: 'logo' | 'image'
  label: string
  currentPath?: string | null
  onUploaded: (path: string) => void
}

export default function AssetUploader({
  projectId,
  type,
  label,
  currentPath,
  onUploaded,
}: AssetUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('projectId', projectId)
      fd.append('type', type)
      const res = await fetch('/api/assets', { method: 'POST', body: fd })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error ?? 'Upload failed')
      }
      const data = await res.json()
      onUploaded(data.path)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          {uploading ? 'Uploading…' : currentPath ? 'Replace' : 'Upload'}
        </button>
        {currentPath && (
          <span className="text-xs text-green-600 font-medium">Uploaded</span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={handleChange}
        />
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}
