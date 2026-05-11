import path from 'path'
import fs from 'fs/promises'

export const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR ?? './uploads')
export const OUTPUTS_DIR = path.resolve(process.env.OUTPUTS_DIR ?? './outputs')

export async function ensureDirs() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true })
  await fs.mkdir(OUTPUTS_DIR, { recursive: true })
}

export async function saveUpload(
  buffer: Buffer,
  filename: string,
  subfolder: string,
): Promise<string> {
  await ensureDirs()
  const dir = path.join(UPLOADS_DIR, subfolder)
  await fs.mkdir(dir, { recursive: true })
  const dest = path.join(dir, filename)
  await fs.writeFile(dest, buffer)
  return dest
}

export async function deleteFile(filePath: string) {
  try {
    await fs.unlink(filePath)
  } catch {
    // ignore missing files
  }
}
