import os
import re
import io
from PIL import Image

PDF_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "destination-b1.pdf")
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "pages")


def extract_jpegs(pdf_path: str, out_dir: str) -> int:
    os.makedirs(out_dir, exist_ok=True)
    with open(pdf_path, "rb") as f:
        data = f.read()

    # Locate PDF stream objects containing JPEG data (FF D8 FF ... FF D9)
    # Using stream/endstream boundaries ensures complete valid JPEGs
    pattern = re.compile(rb"stream\r?\n(\xff\xd8\xff.*?\xff\xd9)\r?\n?endstream", re.DOTALL)
    matches = pattern.findall(data)

    saved = 0
    for idx, raw_jpg in enumerate(matches, start=1):
        try:
            img = Image.open(io.BytesIO(raw_jpg))
            img.verify()
            # Re-open and save as reasonably sized web-optimized JPEG
            img = Image.open(io.BytesIO(raw_jpg))
            # Resize if very huge (>1200px wide) to keep web app fast while crisp
            max_w = 1100
            if img.width > max_w:
                ratio = max_w / img.width
                img = img.resize((max_w, int(img.height * ratio)), Image.LANCZOS)
            out_path = os.path.join(out_dir, f"page-{idx:02d}.jpg")
            img.save(out_path, "JPEG", quality=82, optimize=True)
            saved += 1
        except Exception as e:
            print(f"Skipping stream {idx}: {e}")

    print(f"Extracted {saved} page images to {out_dir}")
    return saved


if __name__ == "__main__":
    extract_jpegs(PDF_PATH, OUT_DIR)

