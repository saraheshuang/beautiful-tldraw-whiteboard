# beautiful-tldraw-whiteboard

An agent skill for generating beautiful, **editable** tldraw whiteboards from natural language.

Adapted from Zara Zhang's [beautiful-feishu-whiteboard](https://github.com/zarazhangrui/beautiful-feishu-whiteboard). The catalogue, conversation flow, and compose-then-self-correct discipline follow that project; the rendering pipeline is rewritten for tldraw.

## What it does

- 35 curated colour palettes across Restrained / Balanced / Bold tiers
- Outputs a real `.tldr` file (editable in tldraw) and a PNG preview
- The agent composes the layout; templates supply colour + mood + hard rendering rules

## Requirements

- Node 20+
- Playwright (Chromium): `npx playwright install chromium`
- tldraw license key for production use (free hobby license for non-commercial dev)

## Quick start

```bash
cd scripts
bash preflight.sh                        # env/deps/license check
npm install
npx playwright install chromium
node render.mjs ../example-spec.json out # → out/board.png, out/board.tldr
```

## Using the skill (agents)

Read `SKILL.md` first. The skill follows a five-step flow:

1. Understand content
2. Determine visual style  
3. Select from the catalogue (`CATALOG.md`)
4. Build the spec → render → self-correct
5. Deliver `.tldr` + PNG

## Catalogue

35 styles in three tiers — see `CATALOG.md`.

## License

Own code: MIT. Adapted from Zara Zhang's work (MIT). See `LICENSE`.  
tldraw SDK: source-available; production use needs a tldraw license key.
