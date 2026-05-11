import path from 'path'
import fs from 'fs'

export interface TemplateField {
  key: string
  label: string
  type: 'text' | 'textarea' | 'color'
  default: string
  maxLength?: number
}

export interface Template {
  id: string
  name: string
  description: string
  aspectRatio: '1:1' | '9:16' | '16:9'
  width: number
  height: number
  fields: TemplateField[]
  previewColor: string
}

const TEMPLATES_DIR = path.resolve('./templates')

export function getTemplates(): Template[] {
  return [
    {
      id: 'social-square',
      name: 'Social Square',
      description: 'Bold 1:1 square post with headline, subtext, and logo',
      aspectRatio: '1:1',
      width: 1080,
      height: 1080,
      previewColor: '#6366f1',
      fields: [
        { key: 'headline', label: 'Headline', type: 'text', default: 'Your Headline Here', maxLength: 60 },
        { key: 'subtext', label: 'Subtext', type: 'text', default: 'A short supporting line', maxLength: 100 },
        { key: 'bgColor', label: 'Background Color', type: 'color', default: '#1e1b4b' },
        { key: 'accentColor', label: 'Accent Color', type: 'color', default: '#6366f1' },
        { key: 'textColor', label: 'Text Color', type: 'color', default: '#ffffff' },
        { key: 'ctaText', label: 'CTA Text', type: 'text', default: 'Learn More', maxLength: 30 },
      ],
    },
    {
      id: 'social-story',
      name: 'Social Story',
      description: 'Vertical 9:16 story with animated title and brand bar',
      aspectRatio: '9:16',
      width: 1080,
      height: 1920,
      previewColor: '#ec4899',
      fields: [
        { key: 'headline', label: 'Headline', type: 'text', default: 'Big News', maxLength: 40 },
        { key: 'body', label: 'Body Text', type: 'textarea', default: 'Tap to find out more about what we have been building.', maxLength: 200 },
        { key: 'bgColor', label: 'Background Color', type: 'color', default: '#0f0f23' },
        { key: 'accentColor', label: 'Accent Color', type: 'color', default: '#ec4899' },
        { key: 'textColor', label: 'Text Color', type: 'color', default: '#ffffff' },
      ],
    },
    {
      id: 'social-landscape',
      name: 'Social Landscape',
      description: 'Wide 16:9 banner for YouTube thumbnails and LinkedIn',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      previewColor: '#10b981',
      fields: [
        { key: 'headline', label: 'Headline', type: 'text', default: 'Powerful Headline', maxLength: 70 },
        { key: 'subtext', label: 'Subtext', type: 'text', default: 'Supporting copy goes here', maxLength: 120 },
        { key: 'bgColor', label: 'Background Color', type: 'color', default: '#022c22' },
        { key: 'accentColor', label: 'Accent Color', type: 'color', default: '#10b981' },
        { key: 'textColor', label: 'Text Color', type: 'color', default: '#ffffff' },
        { key: 'tagline', label: 'Tagline / Badge', type: 'text', default: 'NEW', maxLength: 20 },
      ],
    },
  ]
}

export function getTemplate(id: string): Template | undefined {
  return getTemplates().find((t) => t.id === id)
}

export function getCompositionPath(templateId: string): string {
  return path.join(TEMPLATES_DIR, templateId, 'index.html')
}

export function readCompositionHtml(templateId: string): string {
  const p = getCompositionPath(templateId)
  if (!fs.existsSync(p)) {
    throw new Error(`Template composition not found: ${p}`)
  }
  return fs.readFileSync(p, 'utf-8')
}
