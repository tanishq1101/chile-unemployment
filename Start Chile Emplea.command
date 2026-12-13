#!/bin/zsh
set -eu
unsetopt BG_NICE
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PORT=4317
url="http://127.0.0.1:$PORT/"
if [[ "${1:-}" == "--check" ]]; then
  node --check server.mjs
  for file in index.html app.js app.css santiago.jpg mark.svg santiago.webp icons.webp; do [[ -s dist/$file ]] || exit 1; done
  if [[ -x .local/coach ]]; then .local/coach --check; fi
  echo "Local app files verified."
  exit 0
fi
if curl -fsS --max-time 2 "${url}status" 2>/dev/null | grep -q '"enabled"'; then
  open "$url"
  exit 0
fi
if ! command -v node >/dev/null; then
  echo "Node.js is required for AI. Opening the guided version."
  open "$PWD/dist/index.html"
  exit 0
fi
if [[ ! -x .local/coach || Coach.swift -nt .local/coach ]]; then
  mkdir -p .local
  if xcode-select -p >/dev/null 2>&1 && command -v swiftc >/dev/null; then
    echo "Compiling the local AI helper…"
    swiftc Coach.swift -o .local/coach || echo "Starting without local AI."
  fi
fi
echo "Keep this window open while using the app. Press Control-C to stop."
(
  for i in {1..30}; do
    if curl -fsS --max-time 1 "${url}status" 2>/dev/null | grep -q '"enabled"'; then
      open "$url"
      exit 0
    fi
    sleep 0.5
  done
) &
exec node server.mjs
