---
name: beautiful-tldraw-whiteboard
description: >-
  Build beautiful, editable tldraw whiteboards from natural language. 35
  curated colour palettes (Restrained / Balanced / Bold). Outputs board.png +
  board.tldr. Use when the user asks for a whiteboard, diagram, or visual board
  in tldraw.
---

# beautiful-tldraw-whiteboard — Agent Skill

You are using this skill to build a beautiful, editable tldraw whiteboard.

## Prerequisites check (do this first)

Before anything else, verify the environment:

```bash
cd scripts && bash preflight.sh
```

If preflight fails, stop and fix before proceeding. The harness needs Node 20+,
`npm i` completed, and Playwright Chromium installed.

## Five-step conversation flow

### Step 1 — Understand the content

Ask what goes on the board: topic, purpose, audience. Ask one focused question
if unclear. Do not ask multiple questions at once.

### Step 2 — Determine visual style

Ask about aesthetic: formal or playful? Brand colours? Moody or bright? If the
user says "you choose," use the content type to pick (see catalogue guidance).

### Step 3 — Select a style from the catalogue

Open `CATALOG.md` and pick exactly one style. Choose from it alone — do not
open several `design.md` files to compare. Explain the selection in one line.

Matching heuristics:
- Executive / board / VC → Restrained tier (grove, jade-lens, macchiato)
- Workshop / team alignment → Balanced tier (coral, linen-cut, riptide-cobalt)
- Brand launch / celebration → Bold tier (riso-brut, grove-block, burst-panel)
- Minimal text-first → monochrome or long-table
- Fun / playful → mint-brut, crayon-stack, block-frame

### Step 4 — Build the board

1. Open the chosen `templates/<slug>/design.md` and read the full palette.
2. Read `RULES.md` §1–§5 before writing any shapes.
3. Compose a layout spec (JSON) following the spec format below.
4. Write it to `example-spec.json` (or a named file) then run:

   ```bash
   cd scripts
   node render.mjs ../example-spec.json ../out
   ```

5. Inspect `out/board.png`. Fix any issues (overlaps, text clipping, bad
   margins, colour mismatches). Re-run. Do not regenerate from scratch to fix
   local problems — edit the spec and re-render.
6. Iterate until the board looks right.

### Step 5 — Deliver

Hand the user:
- `out/board.png` — the rendered preview
- `out/board.tldr` — the editable tldraw document
- Optionally, a tldraw.com share link (open tldraw.com, File → Open → select
  `board.tldr`)

Tell the user they can switch styles by choosing a different template and
re-running render.

---

## Spec format

The spec is a JSON file that describes every shape on the canvas.

```json
{
  "style": "avocado-press",
  "shapes": [
    {
      "id": "bg",
      "type": "color-block",
      "x": 0,
      "y": 0,
      "props": {
        "w": 1600,
        "h": 900,
        "fill": "#FFFFFF",
        "stroke": "none",
        "cornerRadius": 0
      }
    },
    {
      "id": "header",
      "type": "color-block",
      "x": 80,
      "y": 60,
      "props": {
        "w": 600,
        "h": 72,
        "fill": "#0055A4",
        "cornerRadius": 6,
        "text": "Product Roadmap Q1",
        "textColor": "#FFFFFF",
        "fontSize": 28,
        "fontWeight": "bold",
        "textAlign": "left",
        "padding": 16
      }
    },
    {
      "id": "label-1",
      "type": "color-block",
      "x": 80,
      "y": 170,
      "props": {
        "w": 280,
        "h": 40,
        "fill": "#DCF4A2",
        "cornerRadius": 4,
        "text": "Discovery",
        "textColor": "#0055A4",
        "fontSize": 14,
        "fontWeight": "bold",
        "textAlign": "center",
        "padding": 8
      }
    }
  ]
}
```

### Shape types

| type | description |
|------|-------------|
| `color-block` | Custom shape — arbitrary hex fill, optional text label |
| `geo` | Native tldraw geo shape (rectangle, ellipse, diamond, etc.) with tldraw named colours only |
| `text` | Native tldraw text shape with tldraw named colours only |
| `line` | Native tldraw line/arrow |

Use `color-block` for any shape that needs an exact hex colour (backgrounds,
accent panels, labels). Use native `geo` and `text` only for shapes where the
tldraw named-colour set happens to match the palette exactly.

### color-block props

| prop | type | default | description |
|------|------|---------|-------------|
| `w` | number | — | width px |
| `h` | number | — | height px |
| `fill` | string | `#ffffff` | hex background colour |
| `stroke` | string | `none` | hex border colour or `"none"` |
| `strokeWidth` | number | `1` | border width px |
| `cornerRadius` | number | `0` | border radius px |
| `text` | string | `""` | label text (leave empty for pure background) |
| `textColor` | string | `#000000` | hex text colour |
| `fontSize` | number | `16` | font size px |
| `fontWeight` | string | `"normal"` | `"normal"` or `"bold"` |
| `textAlign` | string | `"left"` | `"left"`, `"center"`, or `"right"` |
| `padding` | number | `12` | internal padding px |

### geo props (native tldraw)

```json
{
  "type": "geo",
  "x": 100,
  "y": 200,
  "props": {
    "geo": "rectangle",
    "w": 200,
    "h": 100,
    "color": "blue",
    "fill": "solid",
    "size": "m"
  }
}
```

Named colors: `black`, `grey`, `light-violet`, `violet`, `blue`, `light-blue`,
`yellow`, `orange`, `green`, `light-green`, `light-red`, `red`, `white`.

### line props (native tldraw)

```json
{
  "type": "line",
  "x": 0,
  "y": 0,
  "props": {
    "points": { "a1": {"id":"a1","index":"a1","x":0,"y":0}, "a2": {"id":"a2","index":"a2","x":200,"y":0} },
    "color": "black",
    "size": "m",
    "dash": "solid"
  }
}
```

---

## Layout guidance

- Canvas: design at ~1600 wide. Height follows content.
- Margins: ≥ 60 px from canvas edge.
- Gutter between cards/sections: ≥ 24 px.
- Never let text overflow its container. Add height if needed.
- No meta-information on the board (no template names, dates, citations).
- Omit the skill name, version, or "generated by" text.
- Background shapes should be `z`-ordered first (lowest ID → back).

## Stale-API traps (do not use)

| Wrong | Right |
|-------|-------|
| `type: 'rectangle'` | `type: 'geo', props.geo: 'rectangle'` |
| `props.text` on geo | `props.richText = toRichText('...')` |
| `editor.batch(fn)` | `editor.run(fn)` |
| `exportToBlob(...)` | `editor.toImage([...ids], { format:'png', scale:2 })` → `{ blob, width, height }` |
| `editor.getSvg()` | `editor.getSvgString()` |
| `@tldraw/tldraw` package | `tldraw` package |
| `indicator()` returning JSX | `getIndicatorPath()` returning `Path2D` (v5 change) |
| Extend `ShapeUtil` for box shapes | Extend `BaseBoxShapeUtil` (auto-handles geometry + resize) |
