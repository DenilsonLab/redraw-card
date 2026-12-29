"""Makes the same card with the three programs and prints time and memory of each.

Usage: ./build.sh && (cd bench && npm install && npx playwright install chromium) && python3 bench/compare.py
Linux only: memory is read from /proc. It adds up the whole family of processes, counting shared memory once.
"""
import statistics
import subprocess
import time
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / "build"
card = [str(root / "build/redraw-card"), "-t", "Cómo pinté 4.000 sprites sin usar la tarjeta gráfica",
        "-s", "Lo que aprendí al escribir una librería de dibujo 2D en Blood, un lenguaje nuevo.",
        "--site", "Redraw", "--logo", str(root / "docs/examples/logo.png"), "-o", str(out / "redraw.png")]
programs = {
    "redraw-card": card,
    "satori": ["node", str(root / "bench/satori.js"), str(out / "satori.png")],
    "chromium": ["node", str(root / "bench/chromium.js"), str(out / "chromium.png")],
}


def family(pid):
    found = [pid]
    for p in found:
        try:
            for task in Path(f"/proc/{p}/task").iterdir():
                found += [int(c) for c in (task / "children").read_text().split()]
        except OSError:
            pass
    return found


def memory(pid):
    total = 0
    for p in family(pid):
        try:
            total += next(int(x.split()[1]) for x in Path(f"/proc/{p}/smaps_rollup").read_text().splitlines() if x.startswith("Pss:"))
        except (OSError, StopIteration):
            pass
    return total / 1024


for name, command in programs.items():
    times = []
    for _ in range(21):
        start = time.perf_counter()
        subprocess.run(command, check=True)
        times.append((time.perf_counter() - start) * 1000)
    peak = 0
    for _ in range(20 if name == "redraw-card" else 3):
        process = subprocess.Popen(command)
        while process.poll() is None:
            peak = max(peak, memory(process.pid))
    size = (out / f"{'redraw' if name == 'redraw-card' else name}.png").stat().st_size / 1000
    print(f"{name:12} {statistics.median(times[1:]):7.1f} ms   {peak:6.1f} MB   PNG {size:.0f} kB")
