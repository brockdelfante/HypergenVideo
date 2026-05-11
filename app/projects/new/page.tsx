'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import AuthGate from '@/components/AuthGate'
import TemplatePicker from '@/components/TemplatePicker'
import ProjectForm from '@/components/ProjectForm'
import type { Template } from '@/lib/hyperframes/templates'

export default function NewProjectPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [name, setName] = useState('')
  const [fields, setFields] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/templates')
      .then((r) => r.json())
      .then((data: Template[]) => {
        setTemplates(data)
        if (data.length > 0) {
          setSelectedTemplate(data[0].id)
          const defaults: Record<string, string> = {}
          data[0].fields.forEach((f) => { defaults[f.key] = f.default })
          setFields(defaults)
        }
      })
  }, [])

  function handleTemplateChange(id: string) {
    setSelectedTemplate(id)
    const t = templates.find((t) => t.id === id)
    if (t) {
      const defaults: Record<string, string> = {}
      t.fields.forEach((f) => { defaults[f.key] = f.default })
      setFields(defaults)
    }
  }

  function handleFieldChange(key: string, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Project name is required'); return }
    if (!selectedTemplate) { setError('Select a template'); return }
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, templateId: selectedTemplate, fields }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to create project')
      router.push(`/projects/${data.id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error')
      setSaving(false)
    }
  }

  const currentTemplate = templates.find((t) => t.id === selectedTemplate)

  return (
    <AuthGate>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/projects" className="hover:text-indigo-600">Projects</Link>
          <span>/</span>
          <span className="text-gray-800">New project</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">New project</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Q2 Launch Video"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Choose a template</p>
            {templates.length > 0 && (
              <TemplatePicker
                templates={templates}
                selected={selectedTemplate}
                onChange={handleTemplateChange}
              />
            )}
          </div>

          {currentTemplate && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Template fields</p>
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <ProjectForm
                  template={currentTemplate}
                  fields={fields}
                  onChange={handleFieldChange}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Creating…' : 'Create project'}
            </button>
            <Link href="/projects" className="text-sm text-gray-500 hover:text-gray-700">Cancel</Link>
          </div>
        </form>
      </div>
    </AuthGate>
  )
}
