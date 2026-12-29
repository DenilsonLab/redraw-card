#!/bin/sh
# Draws the example cards of the README again.
set -e
cd "$(dirname "$0")/examples"
card=../../build/redraw-card
$card -t "Cómo pinté 4.000 sprites sin usar la tarjeta gráfica" -s "Lo que aprendí al escribir una librería de dibujo 2D en Blood, un lenguaje nuevo." --site Redraw --logo logo.png -o dark.png
$card -t "What is WebAssembly?" -s "A short guide, with examples." --site Redraw --logo logo.png -b "#f4efe6" -a "#1d6f5c" -o light.png
$card -t "Crystal Cave" -s "A 2D platformer drawn by the processor, in the browser" --site Redraw --logo logo.png --photo cave.png -a "#45c4b0" -o photo.png
