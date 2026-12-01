#!/bin/sh
# Exports slides/meetings/<number>/index.html to a PDF next to it (not committed).
#   slides/meetings/export-pdf.sh 173
set -eu

number="${1:?Usage: slides/meetings/export-pdf.sh <meeting-number>}"
directory="$(cd "$(dirname "$0")" && pwd)/$number"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
output="$directory/wrocnet-$number.pdf"

"$chrome" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=10000 \
  --print-to-pdf="$output" "file://$directory/index.html?print-pdf" 2>/dev/null
echo "Wrote $output"
