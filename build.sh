#!/bin/sh
# Builds the command into build/redraw-card.
set -e
cd "$(dirname "$0")"
mkdir -p build
blood build card.main --release -o build/redraw-card
