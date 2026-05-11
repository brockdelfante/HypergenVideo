import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import fs from 'fs'
import path from 'path'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const render = await prisma.render.findUnique({ where: { id: params.id } })
  if (!render) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(render)
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  // Download the rendered file
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const render = await prisma.render.findUnique({ where: { id: params.id } })
  if (!render || render.status !== 'completed' || !render.outputPath) {
    return NextResponse.json({ error: 'Render not available' }, { status: 404 })
  }

  const abs = path.resolve(render.outputPath)
  if (!fs.existsSync(abs)) {
    return NextResponse.json({ error: 'Output file missing' }, { status: 404 })
  }

  const buffer = fs.readFileSync(abs)
  const filename = path.basename(abs)

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
