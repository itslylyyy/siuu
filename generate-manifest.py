#!/usr/bin/env python3
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
MEDIA = ROOT / "media"
OUT = ROOT / "media.json"

IMAGE = {".jpg",".jpeg",".png",".webp",".gif",".avif"}
VIDEO = {".mp4",".webm",".mov",".m4v",".ogv"}

items = []

for p in sorted(MEDIA.rglob("*")):
    if not p.is_file():
        continue
    ext = p.suffix.lower()
    if ext not in IMAGE and ext not in VIDEO:
        continue

    rel = p.relative_to(ROOT).as_posix()
    typ = "photo" if ext in IMAGE else "video"

    # YYYY-MM folder is the preferred archive date.
    date = "9999-12-31"
    for part in p.relative_to(MEDIA).parts:
        if len(part) == 7 and part[4] == "-" and part[:4].isdigit() and part[5:].isdigit():
            if 1 <= int(part[5:]) <= 12:
                date = f"{part}-01"
                break

    if date == "9999-12-31":
        import re
        m = re.search(r"(20\d{2})[-_](0[1-9]|1[0-2])", p.name)
        if m:
            date = f"{m.group(1)}-{m.group(2)}-01"

    items.append({
        "path": rel,
        "url": rel,
        "type": typ,
        "date": date
    })

OUT.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Created {OUT} with {len(items)} media files.")
