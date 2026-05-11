'use client'

import { Template } from '@/lib/hyperframes/templates'

interface TemplatePickerProps {
  templates: Template[]
  selected: string
  onChange: (id: string) => void
}

export default function TemplatePicker({ templates, selected, onChange }: TemplatePickerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {templates.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`text-left rounded-xl border-2 p-4 transition-all ${
            selected === t.id
              ? 'border-indigo-500 bg-indigo-50 shadow-sm'
              : 'border-gray-200 hover:border-gray-300 bg-white'
          }`}
        >
          <div
            className="w-full mb-3 rounded-lg flex items-center justify-center text-white text-xs font-bold"
            style={{
              backgroundColor: t.previewColor,
              aspectRatio:
                t.aspectRatio === '1:1' ? '1/1' : t.aspectRatio === '9:16' ? '9/16' : '16/9',
              maxHeight: '80px',
            }}
          >
            {t.aspectRatio}
          </div>
          <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">{t.description}</p>
        </button>
      ))}
    </div>
  )
}
