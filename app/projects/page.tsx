'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import AuthGate from '@/components/AuthGate'

interface Project {
  id: string
  name: string
  templateId: string
  status: string
  createdAt: string
  renders: { status: string }[]
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProjects(data)
        } else {
          console.error('Failed to fetch projects:', data)
          setProjects([])
        }
      })
      .catch((err) => {
        console.error('Error fetching projects:', err)
        setProjects([])
      })
      .finally(() => setLoading(false))
  }, [])

  async function deleteProject(id: string) {
    if (!confirm('Delete this project?')) return
    await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <AuthGate>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">HypergenVideo</h1>
            <p className="text-sm text-gray-500 mt-0.5">Internal social video generator</p>
          </div>
          <Link
            href="/projects/new"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            New project
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg">No projects yet.</p>
            <Link href="/projects/new" className="mt-2 inline-block text-indigo-600 hover:underline text-sm">
              Create your first project
            </Link>
          </div>
        )}

        <div className="grid gap-4">
          {projects.map((p) => {
            const latestRender = p.renders?.[0]
            return (
              <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                <div>
                  <Link href={`/projects/${p.id}`} className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors">
                    {p.name}
                  </Link>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500">{p.templateId}</span>
                    {latestRender && (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        latestRender.status === 'completed' ? 'bg-green-100 text-green-700' :
                        latestRender.status === 'failed' ? 'bg-red-100 text-red-700' :
                        latestRender.status === 'running' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {latestRender.status}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/projects/${p.id}`}
                    className="text-sm text-gray-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Open
                  </Link>
                  <button
                    onClick={() => deleteProject(p.id)}
                    className="text-sm text-gray-400 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </AuthGate>
  )
}
