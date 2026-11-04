#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
printf 'CarFair: open http://127.0.0.1:8765/ in Chrome. Stop with Ctrl+C.
'
python3 -m http.server 8765 --bind 127.0.0.1 --directory app
