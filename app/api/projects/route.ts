import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { getTemplate } from '@/lib/hyperframes/templates'

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: { renders: { orderBy: { createdAt: 'desc' }, take: 1 } },
  })
  return NextResponse.json(projects)
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { name, templateId, fields, aspectRatio } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }

  const template = getTemplate(templateId)
  if (!template) {
    return NextResponse.json({ error: 'Invalid template' }, { status: 400 })
  }

  const project = await prisma.project.create({
    data: {
      name: name.trim(),
      templateId,
      aspectRatio: aspectRatio ?? template.aspectRatio,
      fields: JSON.stringify(fields ?? {}),
    },
  })

  return NextResponse.json(project, { status: 201 })
}
