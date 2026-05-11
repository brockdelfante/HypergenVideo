import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { startRender } from '@/lib/render'

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { projectId } = await req.json()
  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Check for already-running render
  const running = await prisma.render.findFirst({
    where: { projectId, status: { in: ['pending', 'running'] } },
  })
  if (running) {
    return NextResponse.json({ error: 'A render is already in progress' }, { status: 409 })
  }

  const render = await prisma.render.create({
    data: { projectId, status: 'pending' },
  })

  // Fire-and-forget background render (no edge runtime — Node.js only)
  startRender(render.id, projectId).catch((err) => {
    console.error('Render error:', err)
  })

  return NextResponse.json(render, { status: 202 })
}
