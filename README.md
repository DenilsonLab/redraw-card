# redraw-card

Makes the picture that appears when someone shares a link: title, subtitle, logo and background, saved as a PNG. It is one 2 MB program that opens no browser, needs no internet and takes about 13 ms.

[Español](README.es.md)

![Dark card with a logo, a title and a subtitle](docs/examples/dark.png)

```bash
redraw-card --title "My article" --out card.png
```

It is written in [Blood](https://blood-lang.org), and paints with [Redraw](https://github.com/DenilsonLab/redraw), my 2D drawing library. It is a first version (0.1.0) with a single design.

## Install

Download the file for your system and unzip it. There is nothing else to install: the fonts are inside the program.

| System | Download |
|---|---|
| Linux, Intel/AMD | [`linux-x64.tar.gz`](https://github.com/DenilsonLab/redraw-card/releases/latest/download/redraw-card-linux-x64.tar.gz) |
| Linux, ARM | [`linux-arm64.tar.gz`](https://github.com/DenilsonLab/redraw-card/releases/latest/download/redraw-card-linux-arm64.tar.gz) |
| Mac with Apple chip (M1 or later) | [`macos-arm64.tar.gz`](https://github.com/DenilsonLab/redraw-card/releases/latest/download/redraw-card-macos-arm64.tar.gz) |
| Windows | [`windows-x64.zip`](https://github.com/DenilsonLab/redraw-card/releases/latest/download/redraw-card-windows-x64.zip) |

On Linux or Mac you can do it from the terminal. This is for Linux with Intel or AMD; for the others, change `linux-x64`:

```bash
curl -L https://github.com/DenilsonLab/redraw-card/releases/latest/download/redraw-card-linux-x64.tar.gz | tar xz
```

```bash
./redraw-card/redraw-card --title "It works" --out card.png
```

On Windows, open a terminal in the unzipped folder:

```powershell
.\redraw-card.exe --title "It works" --out card.png
```

To call it just `redraw-card`, as in the examples below, move the program to a folder in your `PATH`.

**If your system blocks it:** the program isn't signed, so Windows or macOS may warn you when you download it with the browser. On Windows, choose "More info" and then "Run anyway". On a Mac, run `xattr -d com.apple.quarantine redraw-card/redraw-card`, or download it with `curl`. To check that a file is the original, compare it with `SHA256SUMS.txt` on the [release page](https://github.com/DenilsonLab/redraw-card/releases/latest).

Each download is [built and tested by GitHub](.github/workflows/release.yml) from this code. The Linux ones need glibc 2.34 or later, as in Ubuntu 22.04 or Debian 12; Alpine is not supported. The Mac one needs macOS 15 or later, and there is none for Macs with Intel.

### Build it yourself

You need [Blood](https://blood-lang.org) 0.0.26 and Clang 16 or later:

```bash
git clone https://github.com/DenilsonLab/redraw-card.git
```

```bash
cd redraw-card
```

```bash
./build.sh
```

The program is `build/redraw-card`. By default Blood uses AVX2, which most PCs of the last ten years have; for the rest, build with `BLOOD_CPU=generic ./build.sh`, as the downloads are.

## Use it

Only the title is required.

| Option | What it does | Without it |
|---|---|---|
| `-t`, `--title` | Title. It gets smaller if it is long | Required |
| `-s`, `--subtitle` | Text under the title, up to two lines | None |
| `--site` | Name or address of your site, at the top | None |
| `--logo` | Your logo: PNG, JPEG, WebP, GIF or BMP. Transparency works | None |
| `--photo` | A photo that fills the card, darkened under the text | None |
| `-b`, `--background` | Background color, `#rgb` or `#rrggbb` | `#14161f` |
| `-a`, `--accent` | Color of the bar at the bottom | `#e5484d` |
| `--text` | Text color | White or dark, whichever reads better |
| `--title-font` | A `.ttf` font for the title and the site | Inter Bold |
| `--body-font` | A `.ttf` font for the subtitle | Inter Regular |
| `--width`, `--height` | Size in pixels, from 200 to 4096 | 1200 × 630 |
| `-o`, `--out` | Where to save the PNG | `card.png` |

Put colors in quotes (`"#1d6f5c"`) or leave out the `#`: some terminals treat it as the start of a comment.

If something is wrong, it says so, saves nothing and exits with code 1 (2 if an option is wrong).

### Examples

```bash
redraw-card -t "What is WebAssembly?" -s "A short guide, with examples." --site Redraw --logo logo.png -b "#f4efe6" -a "#1d6f5c" -o light.png
```

![Light card with a green bar](docs/examples/light.png)

```bash
redraw-card -t "Crystal Cave" -s "A 2D platformer drawn by the processor, in the browser" --site Redraw --logo logo.png --photo cave.png -a "#45c4b0" -o photo.png
```

![Card with a darkened game screenshot behind the text](docs/examples/photo.png)

### On your site

Save the picture with your site and point to it from the page, with its full address:

```html
<meta property="og:image" content="https://example.com/card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

To make one per article, call the program once for each when you build your site.

## How it compares

The same card, with the same text, fonts and logo, made by three programs:

| | redraw-card | Satori + resvg | Chromium |
|---|---|---|---|
| One card, from start to finish | **13 ms** | 351 ms | 551 ms |
| Each card, if the program stays open | **9 ms** | 21 ms | 75 ms |
| Memory at its peak | **11 MB** | 163 MB | 327 MB |
| What you install | **2 MB** | 37 MB and Node.js | 282 MB and Node.js |
| Size of the PNG | 64 kB | **49 kB** | 57 kB |
| Designs | One | Almost any, in HTML and CSS | Any, in HTML and CSS |

Measured on a 4-core Linux server (Xeon at 2.3 GHz) with Satori 0.67.2, resvg-js 2.6.2 and Playwright 1.63.0. Times are the median of 20 runs. Much of the difference in the first row is Node.js starting, which is why the second row is there: it comes from `blood bench` for redraw-card, which today can't stay open, and it doesn't count reading the logo or saving the file.

So it is a good fit for making cards from scripts, builds or small servers. If you need your own design, use Satori: it is far more flexible. To repeat the measurement, see [`bench/compare.py`](bench/compare.py).

## How it works

1. **Reads the options and files.** Pictures are read and resized by Blood's `image` package.
2. **Reads the font** ([`font.blood`](card/font.blood)). A TrueType file says which shape each letter has, how wide it is and how close certain pairs sit, like "AV". The shapes are lines and curves, not pixels.
3. **Lays out the text** ([`text.blood`](card/text.blood)). It tries sizes from large to small until the title fits, and evens out the lines so no word is left alone. If even the smallest size doesn't fit, it ends in "…".
4. **Fills the letters** ([`path.blood`](card/path.blood)). For each pixel it works out exactly how much of it the letter covers. A half-covered pixel gets half the color, and that is what makes edges look smooth.
5. **Paints and saves** ([`card.blood`](card/card.blood)). Redraw paints the background, the bar, the logo and the blended pixels, and the `image` package makes the PNG.

The font, text and filling code is part of this project, because Blood has no package for it.

## Limits

- One design. There are no templates yet.
- The fonts included cover languages with Latin letters, like English, Spanish, French, German or Polish. Others, like Greek or Cyrillic, need `--title-font` and `--body-font`.
- No emoji, right-to-left text (Arabic, Hebrew) or scripts that join letters. A character the font lacks appears as a box.
- Only `.ttf` fonts: not `.otf`, `.woff` or variable weights.
- Photos from phones may appear sideways, because the rotation saved in the file is ignored.
- Blood is new and changes often: a later version may need changes here.

## Develop

```bash
blood test
```

```bash
blood lint
```

`blood bench` measures one card, and `docs/examples.sh` draws the pictures of this page again. [`card/fonts.blood`](card/fonts.blood) is generated by [`fonts/build.py`](fonts/build.py), which cuts the fonts down from 340 kB to 44 kB each.

The tests compare widths and spacing with those another program reads from the same font, check the exact share of color in each pixel, and open 320 fonts damaged on purpose to make sure none crashes it.

## License

[MIT](LICENSE): use it for anything, including paid products, and change it as you like. The one condition is credit: any copy of the code or the program, whole or in part, must keep the copyright notice and the license text.

The pictures you make are yours, and need no credit.

The included fonts are [Inter](https://github.com/rsms/inter), under the [SIL Open Font License](fonts/OFL.txt). If you share the program, include that file too.
