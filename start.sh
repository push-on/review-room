#!/bin/sh
# Starts Review Room and opens it in the browser. Add --share to let clients review.
cd "$(dirname "$0")" && exec python3 reviewroom.py serve --open "$@"
