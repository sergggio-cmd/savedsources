#!/bin/bash
# Lanza el Chrome del participante de Teseo (visible, con cámara/micro falsos) sobre la URL de un estudio de Maze.
# Uso: ./launch-participant.sh <id-de-estudio|url>      (puerto de depuración 9380, perfil temporal /tmp/maze-qa/participant)
set -e
REF="$1"; [ -z "$REF" ] && { echo "Uso: $0 <id-de-estudio|url>"; exit 1; }
if [[ "$REF" =~ ^[0-9]+$ ]]; then URL="https://t.maze.co/$REF?guerilla=true"; else URL="$REF"; fi
if lsof -iTCP:9380 -sTCP:LISTEN >/dev/null 2>&1; then echo "El puerto 9380 ya está en uso: cierra ese Chrome primero (solo si lo lanzaste tú)."; exit 2; fi
nohup "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --user-data-dir=/tmp/maze-qa/participant --remote-debugging-port=9380 --no-first-run --no-default-browser-check \
  --use-fake-device-for-media-stream --use-fake-ui-for-media-stream \
  --auto-select-desktop-capture-source="Entire screen" --auto-accept-this-tab-capture \
  --lang=en-US --window-size=1280,800 "$URL" >/dev/null 2>&1 &
sleep 6; echo "Chrome del participante lanzado en $URL (puerto 9380)"
