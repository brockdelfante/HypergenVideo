import { spawn } from 'child_process'
import path from 'path'
import fs from 'fs/promises'
import { prisma } from './db'
import { composeHtml } from './hyperframes/compose'
import { OUTPUTS_DIR } from './storage'

export async function startRender(renderId: string, projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) throw new Error('Project not found')

  await prisma.render.update({
    where: { id: renderId },
    data: { status: 'running', startedAt: new Date() },
  })

  const fields = JSON.parse(project.fields) as Record<string, string>
  const imagePaths = JSON.parse(project.imagePaths) as string[]

  // Compose the HTML with actual values
  const composedDir = path.join(OUTPUTS_DIR, 'composed', projectId)
  let composedPath: string
  try {
    composedPath = await composeHtml({
      templateId: project.templateId,
      fields,
      logoPath: project.logoPath,
      imagePaths,
      outputDir: composedDir,
      projectId,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    await prisma.render.update({
      where: { id: renderId },
      data: { status: 'failed', error: `Composition error: ${msg}`, completedAt: new Date() },
    })
    return
  }

  const outputPath = path.join(OUTPUTS_DIR, `${renderId}.mp4`)
  await fs.mkdir(OUTPUTS_DIR, { recursive: true })

  const args = [
    'hyperframes',
    'render',
    '--composition', composedPath,
    '--output', outputPath,
    '--format', 'mp4',
    '--quality', 'standard',
    '--quiet',
  ]

  return new Promise<void>((resolve) => {
    const proc = spawn('npx', args, {
      env: { ...process.env, FORCE_COLOR: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    })

    const stderr: string[] = []
    proc.stderr?.on('data', (d: Buffer) => stderr.push(d.toString()))

    proc.on('close', async (code) => {
      if (code === 0) {
        await prisma.render.update({
          where: { id: renderId },
          data: { status: 'completed', outputPath, completedAt: new Date() },
        })
        await prisma.project.update({
          where: { id: projectId },
          data: { status: 'rendered' },
        })
      } else {
        const errMsg = stderr.join('').slice(0, 2000) || `Process exited with code ${code}`
        await prisma.render.update({
          where: { id: renderId },
          data: { status: 'failed', error: errMsg, completedAt: new Date() },
        })
      }
      resolve()
    })

    proc.on('error', async (err) => {
      await prisma.render.update({
        where: { id: renderId },
        data: { status: 'failed', error: err.message, completedAt: new Date() },
      })
      resolve()
    })
  })
}
