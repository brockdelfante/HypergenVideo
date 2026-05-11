# HypergenVideo — Internal Social Video Generator

An internal web tool for generating short social videos from [HyperFrames](https://github.com/heygen-com/hyperframes) templates.

## What it does

- Choose from 3 templates (1:1 square, 9:16 story, 16:9 landscape)
- Edit text fields and colors in the browser
- Upload a logo and optional image
- Preview the HyperFrames composition in an iframe
- Render to MP4 and download
- Projects and render history stored in SQLite

---

## Setup

### Requirements

- Node.js ≥ 22
- FFmpeg installed and on `PATH`
- Chrome/Chromium (HyperFrames uses headless Chrome for rendering)

Run `npx hyperframes doctor` after setup to verify all dependencies.

### Install

```bash
git clone <this-repo>
cd HypergenVideo
npm install
```

### Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
# SQLite database file
DATABASE_URL="file:./dev.db"

# Set a strong random string — this is the login password for the tool
INTERNAL_SECRET="your-secret-here"

NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

### Initialize the database

```bash
npx prisma db push
```

### Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Enter the `INTERNAL_SECRET` to log in.

### Run in production

```bash
npm run build
npm start
```

---

## Render flow

1. Click **Render MP4** on a project page.
2. The app spawns `npx hyperframes render` as a background process.
3. Poll status auto-refreshes every 3 seconds.
4. Once complete, click **Download MP4**.

Renders run in-process as a fire-and-forget child process. For heavy production use, consider moving `lib/render.ts` into a proper job queue (BullMQ, pg-boss, etc.).

---

## Folder structure

```
app/               Next.js App Router pages and API routes
components/        React UI components
lib/               Server-side logic (db, auth, storage, render)
lib/hyperframes/   Template registry, compose, and validate
templates/         HyperFrames composition HTML + metadata
  social-square/   1:1 square template
  social-story/    9:16 vertical story template
  social-landscape/ 16:9 landscape template
prisma/            Prisma schema + SQLite database
uploads/           Uploaded assets (gitignored)
outputs/           Rendered MP4s and composed HTML (gitignored)
```

---

## Adding a new template

1. Create a folder under `templates/your-template-id/`.
2. Add `template.json` with metadata (see existing templates for structure).
3. Add `index.html` — a valid HyperFrames composition using `{{variableName}}` placeholders.
4. Register the template in `lib/hyperframes/templates.ts` by adding an entry to `getTemplates()`.

The compose step in `lib/hyperframes/compose.ts` handles variable substitution automatically. No other app changes needed.

### HyperFrames composition rules

- The root element must have `id="stage"` and `data-composition-id`, `data-start`, `data-width`, `data-height`.
- Every clip element needs `data-start`, `data-duration`, and `data-track-index`.
- Use CSS animations for motion — they are seekable and deterministic.
- Assets must use absolute `file://` paths at render time (handled by `compose.ts`).
- Run `npx hyperframes lint templates/your-template-id/index.html` to validate.

---

## Auth

The tool uses a single shared secret (`INTERNAL_SECRET`). It is set as an `httpOnly` cookie on login. This is intentionally simple — do not expose this tool publicly.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `hyperframes: command not found` | `npm install -g hyperframes` or use `npx hyperframes` |
| Render fails immediately | Run `npx hyperframes doctor` to check Chrome + FFmpeg |
| Preview shows blank | Check browser console for asset path errors |
| Database errors | Delete `prisma/dev.db` and re-run `npx prisma db push` |
