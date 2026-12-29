# redraw-card

Crea la imagen que aparece cuando alguien comparte un enlace: título, subtítulo, logo y fondo, guardada como PNG. Es un solo programa de 2 MB que no abre un navegador, no necesita internet y tarda unos 13 ms.

[English](README.md)

![Tarjeta oscura con un logo, un título y un subtítulo](docs/examples/dark.png)

```bash
redraw-card --title "Mi artículo" --out card.png
```

Está escrito en [Blood](https://blood-lang.org) y pinta con [Redraw](https://github.com/DenilsonLab/redraw), mi librería de dibujo 2D. Es una primera versión (0.1.0) con un solo diseño.

## Instalar

Todavía no hay descargas listas, así que hay que compilarlo. Necesitas [Blood](https://blood-lang.org) 0.0.26 y Clang:

```bash
git clone https://github.com/DenilsonLab/redraw-card.git
```

```bash
cd redraw-card
```

```bash
./build.sh
```

El programa queda en `build/redraw-card`. Puedes copiarlo a donde quieras: lleva las fuentes dentro. Solo lo he compilado en Linux x86-64. Blood usa AVX2 por defecto, que tiene la mayoría de los PC de los últimos diez años; para el resto, compila con `BLOOD_CPU=generic ./build.sh`.

## Usarlo

Solo el título es obligatorio.

| Opción | Qué hace | Si no la pones |
|---|---|---|
| `-t`, `--title` | Título. Se achica si es largo | Obligatorio |
| `-s`, `--subtitle` | Texto debajo del título, hasta dos líneas | Nada |
| `--site` | Nombre o dirección de tu sitio, arriba | Nada |
| `--logo` | Tu logo: PNG, JPEG, WebP, GIF o BMP. Respeta la transparencia | Nada |
| `--photo` | Una foto que llena la tarjeta, oscurecida debajo del texto | Nada |
| `-b`, `--background` | Color de fondo, `#rgb` o `#rrggbb` | `#14161f` |
| `-a`, `--accent` | Color de la barra de abajo | `#e5484d` |
| `--text` | Color del texto | Blanco u oscuro, el que se lea mejor |
| `--title-font` | Una fuente `.ttf` para el título y el sitio | Inter Bold |
| `--body-font` | Una fuente `.ttf` para el subtítulo | Inter Regular |
| `--width`, `--height` | Tamaño en píxeles, de 200 a 4096 | 1200 × 630 |
| `-o`, `--out` | Dónde guardar el PNG | `card.png` |

Escribe los colores entre comillas (`"#1d6f5c"`) o sin el `#`: algunas terminales lo toman como el inicio de un comentario.

Si algo está mal, lo dice, no guarda nada y termina con código 1 (2 si el error está en una opción). Los mensajes del programa están en inglés.

### Ejemplos

```bash
redraw-card -t "What is WebAssembly?" -s "A short guide, with examples." --site Redraw --logo logo.png -b "#f4efe6" -a "#1d6f5c" -o light.png
```

![Tarjeta clara con una barra verde](docs/examples/light.png)

```bash
redraw-card -t "Crystal Cave" -s "A 2D platformer drawn by the processor, in the browser" --site Redraw --logo logo.png --photo cave.png -a "#45c4b0" -o photo.png
```

![Tarjeta con una captura de un juego oscurecida detrás del texto](docs/examples/photo.png)

### En tu sitio

Guarda la imagen junto a tu sitio y enlázala desde la página, con su dirección completa:

```html
<meta property="og:image" content="https://example.com/card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

Para tener una por artículo, llama al programa una vez por cada uno al construir tu sitio.

## Comparación

La misma tarjeta, con el mismo texto, fuentes y logo, hecha por tres programas:

| | redraw-card | Satori + resvg | Chromium |
|---|---|---|---|
| Una tarjeta, de principio a fin | **13 ms** | 351 ms | 551 ms |
| Cada tarjeta, si el programa sigue abierto | **9 ms** | 21 ms | 75 ms |
| Memoria en su punto más alto | **11 MB** | 163 MB | 327 MB |
| Lo que instalas | **2 MB** | 37 MB y Node.js | 282 MB y Node.js |
| Tamaño del PNG | 64 kB | **49 kB** | 57 kB |
| Diseños | Uno | Casi cualquiera, en HTML y CSS | Cualquiera, en HTML y CSS |

Medido en un servidor Linux de 4 núcleos (Xeon a 2,3 GHz) con Satori 0.67.2, resvg-js 2.6.2 y Playwright 1.63.0. Los tiempos son la mediana de 20 ejecuciones. Gran parte de la diferencia de la primera fila es lo que tarda en arrancar Node.js, y por eso está la segunda: en redraw-card sale de `blood bench`, porque hoy el programa no puede quedarse abierto, y no cuenta leer el logo ni guardar el archivo.

Entonces sirve para crear tarjetas desde scripts, al construir un sitio o en servidores pequeños. Si necesitas tu propio diseño, usa Satori: es mucho más flexible. Para repetir la medición, mira [`bench/compare.py`](bench/compare.py).

## Cómo funciona

1. **Lee las opciones y los archivos.** El paquete `image` de Blood lee las imágenes y les cambia el tamaño.
2. **Lee la fuente** ([`font.blood`](card/font.blood)). Un archivo TrueType dice qué forma tiene cada letra, cuánto mide de ancho y cuánto se acercan ciertos pares, como "AV". Las formas son líneas y curvas, no píxeles.
3. **Acomoda el texto** ([`text.blood`](card/text.blood)). Prueba tamaños de mayor a menor hasta que el título cabe, y empareja las líneas para que no quede una palabra sola. Si no cabe ni con el más pequeño, termina en "…".
4. **Rellena las letras** ([`path.blood`](card/path.blood)). Para cada píxel calcula exactamente cuánto cubre la letra. Un píxel cubierto a la mitad recibe la mitad del color, y por eso los bordes se ven suaves.
5. **Pinta y guarda** ([`card.blood`](card/card.blood)). Redraw pinta el fondo, la barra, el logo y los píxeles mezclados, y el paquete `image` crea el PNG.

El código de la fuente, el texto y el relleno es parte de este proyecto, porque Blood no tiene un paquete para eso.

## Límites

- Un solo diseño. Todavía no hay plantillas.
- Las fuentes incluidas cubren idiomas con letras latinas, como español, inglés, francés, alemán o polaco. Otros, como griego o ruso, necesitan `--title-font` y `--body-font`.
- Sin emojis, texto de derecha a izquierda (árabe, hebreo) ni escrituras que unen las letras. Un carácter que la fuente no tiene sale como un recuadro.
- Solo fuentes `.ttf`: no `.otf`, `.woff` ni pesos variables.
- Las fotos de celular pueden salir de lado, porque ignora la rotación guardada en el archivo.
- Blood es nuevo y cambia seguido: una versión posterior puede pedir cambios aquí.

## Desarrollar

```bash
blood test
```

```bash
blood lint
```

`blood bench` mide una tarjeta, y `docs/examples.sh` vuelve a dibujar las imágenes de esta página. [`card/fonts.blood`](card/fonts.blood) lo genera [`fonts/build.py`](fonts/build.py), que recorta cada fuente de 340 kB a 44 kB.

Los tests comparan los anchos y espacios con los que otro programa lee de la misma fuente, revisan la parte exacta de color de cada píxel y abren 320 fuentes dañadas a propósito para comprobar que ninguna lo hace fallar de golpe.

## Licencia

[MIT](LICENSE): úsalo para lo que quieras, incluso en productos de pago, y cámbialo a tu gusto. La única condición es dar crédito: toda copia del código o del programa, completa o en parte, debe conservar el aviso de autor y el texto de la licencia.

Las imágenes que crees son tuyas y no necesitan crédito.

Las fuentes incluidas son [Inter](https://github.com/rsms/inter), con la [SIL Open Font License](fonts/OFL.txt). Si compartes el programa, incluye también ese archivo.
