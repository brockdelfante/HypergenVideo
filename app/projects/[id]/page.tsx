'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import AuthGate from '@/components/AuthGate'
import ProjectForm from '@/components/ProjectForm'
import AssetUploader from '@/components/AssetUploader'
import PreviewPanel from '@/components/PreviewPanel'
import RenderStatus from '@/components/RenderStatus'
import type { Template } from '@/lib/hyperframes/templates'

interface Project {
  id: string
  name: string
  templateId: string
  fields: string
  logoPath: string | null
  imagePaths: string
  status: string
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [template, setTemplate] = useState<Template | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [logoPath, setLogoPath] = useState<string | null>(null)
  const [imagePaths, setImagePaths] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [loading, setLoading] = useState(true)
  const [previewKey, setPreviewKey] = useState(0)

  const load = useCallback(async () => {
    const [projRes, templatesRes] = await Promise.all([
      fetch(`/api/projects/${id}`),
      fetch('/api/templates'),
    ])
    const proj: Project = await projRes.json()
    const templates: Template[] = await templatesRes.json()
    setProject(proj)
    const tmpl = templates.find((t) => t.id === proj.templateId) ?? null
    setTemplate(tmpl)
    setFields(JSON.parse(proj.fields))
    setLogoPath(proj.logoPath)
    setImagePaths(JSON.parse(proj.imagePaths))
    setLoading(false)
  }, [id])

  useEffect(() => { load() }, [load])

  function handleFieldChange(key: string, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  async function save() {
    setSaving(true)
    setSaved(false)
    setSaveError('')
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields, logoPath, imagePaths }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error ?? 'Save failed')
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <AuthGate>
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AuthGate>
    )
  }

  if (!project || !template) {
    return (
      <AuthGate>
        <div className="max-w-2xl mx-auto px-4 py-8 text-center text-gray-500">
          Project not found. <Link href="/projects" className="text-indigo-600 hover:underline">Back to projects</Link>
        </div>
      </AuthGate>
    )
  }

  return (
    <AuthGate>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/projects" className="hover:text-indigo-600">Projects</Link>
          <span>/</span>
          <span className="text-gray-800">{project.name}</span>
        </div>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {template.name} · {template.aspectRatio} · {template.width}×{template.height}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {saved && <span className="text-sm text-green-600 font-medium">Saved</span>}
            {saveError && <span className="text-sm text-red-600">{saveError}</span>}
            <button
              onClick={save}
              disabled={saving}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Content</h2>
              <ProjectForm template={template} fields={fields} onChange={handleFieldChange} />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700">Assets</h2>
              <AssetUploader
                projectId={project.id}
                type="logo"
                label="Logo (PNG/SVG recommended)"
                currentPath={logoPath}
                onUploaded={(p) => { setLogoPath(p); setSaved(false) }}
              />
              <AssetUploader
                projectId={project.id}
                type="image"
                label="Optional image"
                currentPath={imagePaths[0] ?? null}
                onUploaded={(p) => { setImagePaths([p]); setSaved(false) }}
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <PreviewPanel key={previewKey} projectId={project.id} />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <RenderStatus
                projectId={project.id}
                onRenderStarted={() => setPreviewKey((k) => k + 1)}
              />
            </div>
          </div>
        </div>
      </div>
    </AuthGate>
  )
}
