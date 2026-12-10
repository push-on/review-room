#!/bin/sh
# Starts Review Room and opens it in the browser. Add --share to let clients review.
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install
exec node bin/reviewroom.js serve --open "$@"
