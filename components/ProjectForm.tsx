'use client'

import { Template, TemplateField } from '@/lib/hyperframes/templates'

interface ProjectFormProps {
  template: Template
  fields: Record<string, string>
  onChange: (key: string, value: string) => void
}

export default function ProjectForm({ template, fields, onChange }: ProjectFormProps) {
  return (
    <div className="space-y-4">
      {template.fields.map((field: TemplateField) => (
        <div key={field.key}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {field.label}
            {field.maxLength && (
              <span className="ml-1 text-xs text-gray-400 font-normal">
                ({(fields[field.key] ?? '').length}/{field.maxLength})
              </span>
            )}
          </label>
          {field.type === 'textarea' ? (
            <textarea
              value={fields[field.key] ?? field.default}
              onChange={(e) => onChange(field.key, e.target.value)}
              maxLength={field.maxLength}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          ) : field.type === 'color' ? (
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={fields[field.key] ?? field.default}
                onChange={(e) => onChange(field.key, e.target.value)}
                className="h-9 w-14 rounded border border-gray-300 cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={fields[field.key] ?? field.default}
                onChange={(e) => onChange(field.key, e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono w-28 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                pattern="^#[0-9A-Fa-f]{6}$"
                maxLength={7}
              />
            </div>
          ) : (
            <input
              type="text"
              value={fields[field.key] ?? field.default}
              onChange={(e) => onChange(field.key, e.target.value)}
              maxLength={field.maxLength}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          )}
        </div>
      ))}
    </div>
  )
}
