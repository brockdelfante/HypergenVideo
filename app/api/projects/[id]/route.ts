import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: { renders: { orderBy: { createdAt: 'desc' } } },
  })
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(project)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json()
  const { name, fields, logoPath, imagePaths, aspectRatio } = body

  const data: Record<string, unknown> = {}
  if (name !== undefined) data.name = name
  if (fields !== undefined) data.fields = JSON.stringify(fields)
  if (logoPath !== undefined) data.logoPath = logoPath
  if (imagePaths !== undefined) data.imagePaths = JSON.stringify(imagePaths)
  if (aspectRatio !== undefined) data.aspectRatio = aspectRatio

  const project = await prisma.project.update({
    where: { id: params.id },
    data,
  })
  return NextResponse.json(project)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  await prisma.project.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
