#!/bin/bash
# The preview stays in front so closing this window stops the game.
cd "$(dirname "$0")"

if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js 22 is needed once before this game can start."
  osascript -e 'display dialog "Node.js 22 is needed once before this game can start." buttons {"OK"} default button "OK"' >/dev/null 2>&1 || true
  exit 1
fi

if [[ ! -d node_modules ]]; then
  npm install || exit 1
fi

need_build=0
# The official club badges are not kept in the project, so the first start
# downloads them from Wikipedia. Without them the game draws its own.
if [[ ! -d club-badges ]]; then
  if npm run badges; then
    need_build=1
  else
    echo "The club badges could not be downloaded. The game draws its own badges until the next start."
  fi
fi
if [[ ! -f dist/index.html ]]; then
  need_build=1
elif find src index.html package.json vite.config.ts tsconfig.json -newer dist/index.html -print -quit | grep -q .; then
  need_build=1
fi
if [[ "$need_build" -eq 1 ]]; then
  npm run build || exit 1
fi

(
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30; do
    if curl -fsS -o /dev/null "http://127.0.0.1:4173/"; then
      open "http://127.0.0.1:4173/"
      exit 0
    fi
    sleep 0.4
  done
) &

exec npx vite preview --host 127.0.0.1 --port 4173 --strictPort
