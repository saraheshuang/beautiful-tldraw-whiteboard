#!/usr/bin/env node
/**
 * render.mjs — Playwright driver for beautiful-tldraw-whiteboard
 *
 * Usage:
 *   node render.mjs <spec.json> [output-dir]
 *
 * Starts a Vite dev server, opens the harness in Chromium, applies the
 * layout spec, then saves board.png and board.tldr to the output directory.
 *
 * Verify tldraw API calls against https://tldraw.dev/llms-full.txt before
 * making changes to the export/snapshot logic.
 */

import { chromium } from 'playwright'
import { spawn } from 'child_process'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ── CLI args ────────────────────────────────────────────────────────────────

const specPath = process.argv[2]
const outDir = path.resolve(process.argv[3] || 'out')

if (!specPath) {
  console.error('Usage: node render.mjs <spec.json> [output-dir]')
  process.exit(1)
}
if (!existsSync(specPath)) {
  console.error(`Spec file not found: ${specPath}`)
  process.exit(1)
}

const spec = JSON.parse(readFileSync(specPath, 'utf8'))
mkdirSync(outDir, { recursive: true })

// ── Start Vite dev server ───────────────────────────────────────────────────

console.log('Starting Vite dev server…')
const vite = spawn('npx', ['vite', '--port', '5173', '--strictPort'], {
  cwd: __dirname,
  stdio: ['ignore', 'pipe', 'pipe'],
})

let viteReady = false
const viteReadyPromise = new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Vite start timed out')), 30_000)

  vite.stdout.on('data', (data) => {
    const msg = data.toString()
    process.stdout.write('[vite] ' + msg)
    if (!viteReady && (msg.includes('Local:') || msg.includes('localhost:5173'))) {
      viteReady = true
      clearTimeout(timeout)
      resolve()
    }
  })
  vite.stderr.on('data', (data) => {
    const msg = data.toString()
    // Ignore routine vite warnings
    if (!msg.includes('ExperimentalWarning')) {
      process.stderr.write('[vite:err] ' + msg)
    }
  })
  vite.on('exit', (code) => {
    if (!viteReady) {
      clearTimeout(timeout)
      reject(new Error(`Vite exited early with code ${code}`))
    }
  })
})

await viteReadyPromise
console.log('Vite ready.')

// ── Launch Playwright ───────────────────────────────────────────────────────

console.log('Launching Chromium…')
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
})
const page = await context.newPage()

// Surface browser console errors to stdout for debugging
page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('[browser]', msg.text())
})
page.on('pageerror', (err) => console.error('[browser:error]', err.message))

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' })

// Wait for the harness to signal it is ready (window.applySpec defined)
console.log('Waiting for tldraw editor to initialise…')
await page.waitForFunction(() => typeof window.applySpec === 'function', {
  timeout: 30_000,
})
console.log('Editor ready.')

// ── Apply the layout spec ───────────────────────────────────────────────────

console.log(`Applying spec (${spec.shapes?.length ?? 0} shapes)…`)
await page.evaluate((s) => window.applySpec(s), spec)

// Brief settle — let React re-render and tldraw finish layout
await page.waitForTimeout(800)

// ── Export PNG ──────────────────────────────────────────────────────────────

console.log('Exporting PNG…')
const pngBase64 = await page.evaluate(async () => {
  const blob = await window.exportBoard()
  if (!blob) throw new Error('exportBoard() returned null')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result
      if (typeof result !== 'string') return reject(new Error('FileReader result is not a string'))
      resolve(result.split(',')[1])
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
})

const pngPath = path.join(outDir, 'board.png')
writeFileSync(pngPath, Buffer.from(pngBase64, 'base64'))
console.log(`✓ ${pngPath}`)

// ── Save .tldr snapshot ─────────────────────────────────────────────────────

console.log('Saving .tldr snapshot…')
const snapshot = await page.evaluate(() => window.getSnapshot())
const tldrPath = path.join(outDir, 'board.tldr')
writeFileSync(tldrPath, JSON.stringify(snapshot, null, 2))
console.log(`✓ ${tldrPath}`)

// ── Cleanup ─────────────────────────────────────────────────────────────────

await browser.close()
vite.kill()

console.log('\nDone. Open board.png to preview, or drag board.tldr into tldraw.com to edit.')
process.exit(0)
