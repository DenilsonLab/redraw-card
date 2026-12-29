#!/bin/sh
# Downloads what it needs and builds the command into build/redraw-card.
set -e
cd "$(dirname "$0")"
mkdir -p build
blood pkg fetch
blood build card.main --release -o build/redraw-card
