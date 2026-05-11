import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { composeHtml } from '@/lib/hyperframes/compose'
import { OUTPUTS_DIR } from '@/lib/storage'
import path from 'path'
import fs from 'fs/promises'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthenticated(req)) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const project = await prisma.project.findUnique({ where: { id: params.id } })
  if (!project) return new NextResponse('Not found', { status: 404 })

  const fields = JSON.parse(project.fields) as Record<string, string>
  const imagePaths = JSON.parse(project.imagePaths) as string[]

  const composedDir = path.join(OUTPUTS_DIR, 'composed', params.id)

  let composedPath: string
  try {
    composedPath = await composeHtml({
      templateId: project.templateId,
      fields,
      logoPath: project.logoPath,
      imagePaths,
      outputDir: composedDir,
      projectId: params.id,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return new NextResponse(`Composition error: ${msg}`, { status: 500 })
  }

  const html = await fs.readFile(composedPath, 'utf-8')
  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
