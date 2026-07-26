#!/usr/bin/env bash
# Preflight check for beautiful-tldraw-whiteboard harness
set -euo pipefail

PASS=0
FAIL=0

check() {
  local label="$1"
  local cmd="$2"
  if eval "$cmd" &>/dev/null; then
    echo "  ✓ $label"
    PASS=$((PASS + 1))
  else
    echo "  ✗ $label"
    FAIL=$((FAIL + 1))
  fi
}

echo ""
echo "=== beautiful-tldraw-whiteboard preflight ==="
echo ""

echo "── Node & npm"
NODE_VER=$(node --version 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ "${NODE_VER:-0}" -ge 20 ]; then
  echo "  ✓ Node $(node --version)"
  PASS=$((PASS + 1))
else
  echo "  ✗ Node 20+ required (got: $(node --version 2>/dev/null || echo 'not found'))"
  FAIL=$((FAIL + 1))
fi
check "npm" "npm --version"

echo ""
echo "── Dependencies"
if [ -d "node_modules/tldraw" ]; then
  TLDRAW_VER=$(node -e "console.log(require('./node_modules/tldraw/package.json').version)" 2>/dev/null || echo "?")
  echo "  ✓ tldraw $TLDRAW_VER"
  PASS=$((PASS + 1))
else
  echo "  ✗ tldraw not installed (run: npm install)"
  FAIL=$((FAIL + 1))
fi
if [ -d "node_modules/playwright" ]; then
  PW_VER=$(node -e "console.log(require('./node_modules/playwright/package.json').version)" 2>/dev/null || echo "?")
  echo "  ✓ playwright $PW_VER"
  PASS=$((PASS + 1))
else
  echo "  ✗ playwright not installed (run: npm install)"
  FAIL=$((FAIL + 1))
fi

echo ""
echo "── Playwright browser"
if npx playwright install --dry-run chromium &>/dev/null || \
   [ -d "$HOME/.cache/ms-playwright" ] || \
   [ -d "$HOME/Library/Caches/ms-playwright" ]; then
  echo "  ✓ Chromium (or install will proceed)"
  PASS=$((PASS + 1))
else
  echo "  ✗ Chromium not cached (run: npx playwright install chromium)"
  FAIL=$((FAIL + 1))
fi

echo ""
echo "── tldraw API docs (optional)"
if curl -sf --max-time 5 https://tldraw.dev/llms.txt -o /dev/null; then
  echo "  ✓ tldraw.dev reachable — fetch llms-full.txt before making API calls"
  PASS=$((PASS + 1))
else
  echo "  ⚠ tldraw.dev unreachable (offline?) — verify API calls manually"
fi

echo ""
echo "── tldraw license"
echo "  ℹ  Dev/non-commercial: no license key needed"
echo "  ℹ  Production: get a key at tldraw.com/pricing and set TLDRAW_LICENSE_KEY"
if [ -n "${TLDRAW_LICENSE_KEY:-}" ]; then
  echo "  ✓ TLDRAW_LICENSE_KEY is set"
else
  echo "  ⚠ TLDRAW_LICENSE_KEY not set (fine for dev)"
fi

echo ""
echo "─────────────────────────────────────────────"
echo "  $PASS passed  ·  $FAIL failed"
echo ""

if [ "$FAIL" -gt 0 ]; then
  echo "Fix the failures above, then run:"
  echo "  npm install && npx playwright install chromium"
  echo ""
  exit 1
fi

echo "Ready. Run:"
echo "  node render.mjs ../example-spec.json ../out"
echo ""
