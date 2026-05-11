'use client'

import { useEffect, useState, useCallback } from 'react'

interface Render {
  id: string
  status: string
  error?: string | null
  outputPath?: string | null
  createdAt: string
  completedAt?: string | null
}

interface RenderStatusProps {
  projectId: string
  onRenderStarted?: () => void
}

export default function RenderStatus({ projectId, onRenderStarted }: RenderStatusProps) {
  const [renders, setRenders] = useState<Render[]>([])
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState('')

  const fetchRenders = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}`)
    if (res.ok) {
      const data = await res.json()
      setRenders(data.renders ?? [])
    }
  }, [projectId])

  useEffect(() => {
    fetchRenders()
  }, [fetchRenders])

  // Poll while a render is running
  useEffect(() => {
    const running = renders.some((r) => r.status === 'pending' || r.status === 'running')
    if (!running) return
    const interval = setInterval(fetchRenders, 3000)
    return () => clearInterval(interval)
  }, [renders, fetchRenders])

  async function startRender() {
    setStarting(true)
    setStartError('')
    try {
      const res = await fetch('/api/renders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to start render')
      setRenders((prev) => [data, ...prev])
      onRenderStarted?.()
    } catch (err: unknown) {
      setStartError(err instanceof Error ? err.message : 'Failed to start render')
    } finally {
      setStarting(false)
    }
  }

  async function downloadRender(renderId: string) {
    const res = await fetch(`/api/renders/${renderId}`, { method: 'POST' })
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `render-${renderId}.mp4`
    a.click()
    URL.revokeObjectURL(url)
  }

  const latestRender = renders[0]
  const isRunning = latestRender?.status === 'pending' || latestRender?.status === 'running'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Render & Download</h3>
        <button
          type="button"
          onClick={startRender}
          disabled={starting || isRunning}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {starting ? 'Starting…' : isRunning ? 'Rendering…' : 'Render MP4'}
        </button>
      </div>

      {startError && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {startError}
        </div>
      )}

      {renders.length === 0 && (
        <p className="text-sm text-gray-400">No renders yet. Click &quot;Render MP4&quot; to start.</p>
      )}

      {renders.map((r) => (
        <div
          key={r.id}
          className={`rounded-xl border p-4 ${
            r.status === 'completed'
              ? 'border-green-200 bg-green-50'
              : r.status === 'failed'
              ? 'border-red-200 bg-red-50'
              : 'border-yellow-200 bg-yellow-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {r.status === 'pending' || r.status === 'running' ? (
                <div className="w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
              ) : r.status === 'completed' ? (
                <span className="text-green-600 text-lg">✓</span>
              ) : (
                <span className="text-red-600 text-lg">✕</span>
              )}
              <span className="text-sm font-medium capitalize text-gray-800">{r.status}</span>
            </div>
            {r.status === 'completed' && (
              <button
                type="button"
                onClick={() => downloadRender(r.id)}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Download MP4
              </button>
            )}
          </div>
          {r.status === 'running' && (
            <p className="text-xs text-yellow-700 mt-2">
              Rendering in progress — this may take a minute…
            </p>
          )}
          {r.error && (
            <details className="mt-2">
              <summary className="text-xs text-red-700 cursor-pointer font-medium">Show error</summary>
              <pre className="mt-1 text-xs text-red-600 whitespace-pre-wrap bg-red-100 rounded p-2 overflow-auto max-h-32">
                {r.error}
              </pre>
            </details>
          )}
          <p className="text-xs text-gray-400 mt-2">
            {new Date(r.createdAt).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  )
}
