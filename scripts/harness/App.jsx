import { useState, useEffect } from 'react'
import { Tldraw, createShapeId, getSnapshot } from 'tldraw'
import 'tldraw/tldraw.css'
import { ColorBlockShapeUtil } from '../shapes/ColorBlockShapeUtil.jsx'

const CUSTOM_SHAPE_UTILS = [ColorBlockShapeUtil]

/**
 * applySpec — create shapes from a layout spec.
 *
 * Clears the current page first, then creates each shape in the spec.
 * Shape IDs from the spec are used directly (via createShapeId) so the
 * same spec always produces the same set of stable IDs.
 */
function buildApplySpec(editor) {
  return async (spec) => {
    // Clear existing shapes
    editor.run(() => {
      const existing = editor.getCurrentPageShapes()
      if (existing.length > 0) {
        editor.deleteShapes(existing.map((s) => s.id))
      }
    })

    // Create all shapes in a single batch
    editor.run(() => {
      for (const shape of spec.shapes ?? []) {
        const { id, type, x = 0, y = 0, props = {} } = shape

        if (type === 'color-block') {
          editor.createShape({
            id: createShapeId(id),
            type: 'color-block',
            x,
            y,
            props,
          })
        } else if (type === 'geo') {
          editor.createShape({
            id: createShapeId(id),
            type: 'geo',
            x,
            y,
            props,
          })
        } else if (type === 'text') {
          editor.createShape({
            id: createShapeId(id),
            type: 'text',
            x,
            y,
            props,
          })
        } else if (type === 'line' || type === 'arrow') {
          editor.createShape({
            id: createShapeId(id),
            type,
            x,
            y,
            props,
          })
        } else {
          console.warn(`Unknown shape type: ${type} — skipping`)
        }
      }
    })

    // Zoom to fit all shapes
    editor.zoomToFit({ animation: { duration: 0 } })
  }
}

/**
 * buildExportBoard — export all shapes on the current page as a PNG blob.
 *
 * API: editor.toImage([...ids], { format, scale })  → { blob }
 * Verify against https://tldraw.dev/llms-full.txt if this fails.
 */
function buildExportBoard(editor) {
  return async () => {
    const ids = [...editor.getCurrentPageShapeIds()]
    if (ids.length === 0) return null

    // Select all shapes so toImage includes them
    editor.selectAll()

    try {
      // Current tldraw API (2026): editor.toImage returns { blob }
      const result = await editor.toImage(ids, { format: 'png', scale: 2 })
      return result?.blob ?? result
    } catch (err) {
      console.warn('editor.toImage failed, trying exportAs:', err.message)
      // Fallback: exportAs signature from some tldraw builds
      const result = await editor.exportAs({
        shapeIds: ids,
        format: 'png',
        opts: { scale: 2 },
      })
      return result?.blob ?? result
    }
  }
}

/**
 * buildGetSnapshot — return the store snapshot as a plain JSON-serialisable object.
 *
 * API: getSnapshot(editor.store)  imported from 'tldraw'
 * A .tldr file is the JSON of a StoreSnapshot.
 */
function buildGetSnapshot(editor) {
  return () => getSnapshot(editor.store)
}

export function App() {
  const [editor, setEditor] = useState(null)

  // Once the editor is ready, attach the window helpers that render.mjs calls
  useEffect(() => {
    if (!editor) return

    window.applySpec = buildApplySpec(editor)
    window.exportBoard = buildExportBoard(editor)
    window.getSnapshot = buildGetSnapshot(editor)

    // Signal to Playwright that the harness is ready
    window.__harnessReady = true
  }, [editor])

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Tldraw
        shapeUtils={CUSTOM_SHAPE_UTILS}
        onMount={setEditor}
        hideUi={true}
        colorScheme="light"
      />
    </div>
  )
}
