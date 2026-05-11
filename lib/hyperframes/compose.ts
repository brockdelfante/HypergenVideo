import path from 'path'
import fs from 'fs/promises'
import { readCompositionHtml, getTemplate } from './templates'

export interface ComposeOptions {
  templateId: string
  fields: Record<string, string>
  logoPath?: string | null
  imagePaths?: string[]
  outputDir: string
  projectId: string
}

export async function composeHtml(opts: ComposeOptions): Promise<string> {
  const template = getTemplate(opts.templateId)
  if (!template) throw new Error(`Unknown template: ${opts.templateId}`)

  let html = readCompositionHtml(opts.templateId)

  // Substitute field variables: {{key}}
  for (const [key, value] of Object.entries(opts.fields)) {
    html = html.replaceAll(`{{${key}}}`, escapeHtml(value))
  }

  // Inject logo if provided (absolute path → file:// URL for HyperFrames)
  const logoUrl = opts.logoPath ? pathToFileUrl(opts.logoPath) : ''
  html = html.replaceAll('{{logoUrl}}', logoUrl)
  html = html.replaceAll('{{hasLogo}}', logoUrl ? 'true' : 'false')

  // Inject optional image
  const imageUrl =
    opts.imagePaths && opts.imagePaths.length > 0
      ? pathToFileUrl(opts.imagePaths[0])
      : ''
  html = html.replaceAll('{{imageUrl}}', imageUrl)

  // Write the composed file
  const outPath = path.join(opts.outputDir, `${opts.projectId}-composed.html`)
  await fs.mkdir(opts.outputDir, { recursive: true })
  await fs.writeFile(outPath, html, 'utf-8')
  return outPath
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function pathToFileUrl(p: string): string {
  const abs = path.resolve(p)
  return `file://${abs}`
}
