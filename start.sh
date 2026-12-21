#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v npm >/dev/null || ! node -e 'process.exit(parseInt(process.versions.node) > 22 || (parseInt(process.versions.node) === 22 && Number(process.versions.node.split(".")[1]) >= 13) ? 0 : 1)' 2>/dev/null; then
  echo "Install Node.js 24 from https://nodejs.org/en/download then reopen Terminal and run the same command."
  exit 1
fi
export NEXT_TELEMETRY_DISABLED=1
if [ ! -x node_modules/.bin/next ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci --include=dev --no-fund --no-audit
fi
if command -v git >/dev/null && git --version >/dev/null 2>&1 && ! git rev-parse --git-dir >/dev/null 2>&1; then
  git init
fi
echo "Open http://127.0.0.1:3000 once Next.js is ready. Stop with Control+C."
exec npm run dev
