#!/bin/sh
# Run pxl from the user-level skill install. Usage: ./pxl.sh build styles/chunky-ink.px.js --out out/chunky-ink
# Set PXL_NODE to a Node >= 22.18 binary if your default node is older.
exec "${PXL_NODE:-node}" "${PXL_HOME:-$HOME/.claude/skills/pxl-pixel-art}/bin/pxl.js" "$@"
