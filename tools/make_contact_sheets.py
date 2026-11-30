from pathlib import Path
import sys

from PIL import Image, ImageDraw


root = Path(sys.argv[1]).resolve()
pages = sorted(root.glob("page-*.png"), key=lambda p: int(p.stem.split("-")[-1]))
cols, rows = 4, 4
cell_w, cell_h, label_h = 280, 365, 25

for start in range(0, len(pages), cols * rows):
    batch = pages[start:start + cols * rows]
    sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + label_h)), "#d7d7d7")
    draw = ImageDraw.Draw(sheet)
    for i, path in enumerate(batch):
        page = Image.open(path).convert("RGB")
        page.thumbnail((cell_w - 12, cell_h - 12))
        x = (i % cols) * cell_w + (cell_w - page.width) // 2
        y = (i // cols) * (cell_h + label_h) + 6
        sheet.paste(page, (x, y))
        draw.text((x, (i // cols) * (cell_h + label_h) + cell_h + 3), path.stem, fill="black")
    out = root / f"contact-{start + 1:02d}-{start + len(batch):02d}.png"
    sheet.save(out)
    print(out)
