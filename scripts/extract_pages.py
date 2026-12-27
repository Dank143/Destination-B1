import os
import glob
import fitz  # PyMuPDF
from PIL import Image
import io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_PATH = os.path.join(ROOT, "Destination B1 Grammar and Vocabulary with Answer key.pdf")
OUT_DIR = os.path.join(ROOT, "assets", "pages")


def render_all_pages(pdf_path: str, out_dir: str, max_width: int = 960, quality: int = 75):
    os.makedirs(out_dir, exist_ok=True)
    # Remove old page-*.jpg files first so we replace all resources cleanly
    for old in glob.glob(os.path.join(out_dir, "page-*.jpg")):
        os.remove(old)

    doc = fitz.open(pdf_path)
    total = len(doc)
    total_bytes = 0

    for idx in range(total):
        page = doc[idx]
        # Render at ~1.5x zoom then resize to max_width for crisp text
        zoom = max_width / page.rect.width
        mat = fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        out_path = os.path.join(out_dir, f"page-{idx + 1:03d}.jpg")
        img.save(out_path, "JPEG", quality=quality, optimize=True)
        total_bytes += os.path.getsize(out_path)

    doc.close()
    print(f"Rendered {total} pages to {out_dir} ({total_bytes / (1024 * 1024):.1f} MB total)")


if __name__ == "__main__":
    render_all_pages(PDF_PATH, OUT_DIR)
