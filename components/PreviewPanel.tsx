'use client'

import { useState, useCallback } from 'react'

interface PreviewPanelProps {
  projectId: string
}

export default function PreviewPanel({ projectId }: PreviewPanelProps) {
  const [src, setSrc] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      // Bust cache by adding timestamp
      setSrc(`/api/preview/${projectId}?t=${Date.now()}`)
    } catch {
      setError('Failed to load preview')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Composition Preview</h3>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Loading…' : src ? 'Refresh Preview' : 'Load Preview'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {src ? (
        <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-900">
          <iframe
            key={src}
            src={src}
            className="w-full"
            style={{ height: '400px', border: 'none' }}
            title="Composition preview"
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center h-48 text-sm text-gray-400">
          Click &quot;Load Preview&quot; to see the composition
        </div>
      )}

      <p className="text-xs text-gray-400">
        Preview renders the HTML composition in an iframe. The final MP4 may differ slightly.
      </p>
    </div>
  )
}
