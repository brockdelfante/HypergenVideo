import { describe, it, expect, vi, beforeEach } from 'vitest'
import { composeHtml } from './compose'
import fs from 'fs/promises'
import path from 'path'
import * as templates from './templates'

vi.mock('fs/promises')
vi.mock('./templates', async () => {
  const actual = await vi.importActual('./templates') as any
  return {
    ...actual,
    readCompositionHtml: vi.fn(),
    getTemplate: vi.fn()
  }
})

describe('composeHtml', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should substitute variables and write file', async () => {
    const mockHtml = '<div>{{headline}}</div><div>{{logoUrl}}</div><div>{{hasLogo}}</div>'
    vi.mocked(templates.getTemplate).mockReturnValue({ id: 'test-template' } as any)
    vi.mocked(templates.readCompositionHtml).mockReturnValue(mockHtml)

    const opts = {
      templateId: 'test-template',
      fields: { headline: 'Test Headline' },
      logoPath: 'path/to/logo.png',
      outputDir: 'out',
      projectId: 'proj-1'
    }

    const result = await composeHtml(opts)

    expect(result).toBe(path.join('out', 'proj-1-composed.html'))
    expect(fs.mkdir).toHaveBeenCalledWith('out', { recursive: true })

    const writtenHtml = vi.mocked(fs.writeFile).mock.calls[0][1] as string
    expect(writtenHtml).toContain('<div>Test Headline</div>')
    expect(writtenHtml).toContain('file://')
    expect(writtenHtml).toContain('logo.png')
    expect(writtenHtml).toContain('<div>true</div>')
  })

  it('should escape HTML in field values', async () => {
    const mockHtml = '<div>{{headline}}</div>'
    vi.mocked(templates.getTemplate).mockReturnValue({ id: 'test-template' } as any)
    vi.mocked(templates.readCompositionHtml).mockReturnValue(mockHtml)

    const opts = {
      templateId: 'test-template',
      fields: { headline: '<script>alert("xss")</script>' },
      outputDir: 'out',
      projectId: 'proj-1'
    }

    await composeHtml(opts)

    const writtenHtml = vi.mocked(fs.writeFile).mock.calls[0][1] as string
    expect(writtenHtml).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;')
  })

  it('should handle missing logo', async () => {
    const mockHtml = '<div>{{logoUrl}}</div><div>{{hasLogo}}</div>'
    vi.mocked(templates.getTemplate).mockReturnValue({ id: 'test-template' } as any)
    vi.mocked(templates.readCompositionHtml).mockReturnValue(mockHtml)

    const opts = {
      templateId: 'test-template',
      fields: {},
      outputDir: 'out',
      projectId: 'proj-1'
    }

    await composeHtml(opts)

    const writtenHtml = vi.mocked(fs.writeFile).mock.calls[0][1] as string
    expect(writtenHtml).toContain('<div></div>')
    expect(writtenHtml).toContain('<div>false</div>')
  })
})
