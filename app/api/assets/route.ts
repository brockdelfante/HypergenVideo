import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { saveUpload } from '@/lib/storage'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
const MAX_SIZE_MB = 10

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const projectId = formData.get('projectId') as string | null
  const type = (formData.get('type') as string | null) ?? 'image'

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }
  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Only PNG, JPEG, WebP, and SVG are allowed' }, { status: 400 })
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return NextResponse.json({ error: `File must be under ${MAX_SIZE_MB}MB` }, { status: 400 })
  }

  const ext = path.extname(file.name) || '.png'
  const filename = `${uuidv4()}${ext}`
  const buffer = Buffer.from(await file.arrayBuffer())
  const savedPath = await saveUpload(buffer, filename, `${projectId}/${type}`)

  return NextResponse.json({ path: savedPath, filename })
}
