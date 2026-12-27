import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "units-data.json")
JS_PATH = os.path.join(ROOT, "data", "units-data.js")
MODULES_DIR = os.path.join(ROOT, "data", "modules")
UNITS_DIR = os.path.join(ROOT, "data", "units")

POS_MAP = {
    "v": "verb",
    "n": "noun",
    "adj": "adjective",
    "adv": "adverb",
    "n phr": "noun phrase",
    "v phr": "verb phrase",
    "adj phr": "adjective phrase",
    "prep": "preposition",
    "conj": "conjunction",
    "pron": "pronoun",
    "v, n": "verb, noun",
    "n, v": "noun, verb",
    "n, adj": "noun, adjective",
    "adj, n": "adjective, noun",
    "adj, adv": "adjective, adverb",
    "v, adj": "verb, adjective",
}


def normalize_pos(pos: str) -> str:
    if not pos:
        return ""
    p = pos.strip()
    if p in POS_MAP:
        return POS_MAP[p]
    parts = [POS_MAP.get(tok.strip(), tok.strip()) for tok in p.split(",")]
    return ", ".join(parts)


def shift_unit_pages(unit: dict, delta: int):
    if "pdfPages" in unit and isinstance(unit["pdfPages"], list):
        unit["pdfPages"] = [p + delta for p in unit["pdfPages"]]
    for ex in unit.get("exercises", []):
        ref = ex.get("imageRef")
        if ref:
            m = re.search(r"(\d+)", str(ref))
            if m:
                new_p = int(m.group(1)) + delta
                ex["imageRef"] = f"page-{new_p:03d}"


def load_json_safe(path):
    if not os.path.exists(path):
        return None
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print(f"Skipping invalid JSON {path}: {e}")
        return None


def main():
    existing = load_json_safe(JSON_PATH)
    by_id = {}

    # 1. Start with existing Units 1-12 + Reviews 1-4
    base_ids = [
        "unit-1", "unit-2", "unit-3", "review-1",
        "unit-4", "unit-5", "unit-6", "review-2",
        "unit-7", "unit-8", "unit-9", "review-3",
        "unit-10", "unit-11", "unit-12", "review-4",
    ]
    for u in existing["units"]:
        if u["id"] in base_ids:
            by_id[u["id"]] = u

    # Shift old truncated PDF page numbers (-2) ONLY if unit-1 still starts at page 7
    if by_id["unit-1"].get("pdfPages", [0])[0] == 7:
        for uid in base_ids:
            shift_unit_pages(by_id[uid], -2)
        print("Shifted Units 1-12 & Reviews 1-4 pdfPages by -2 to match full 256-page PDF.")

    # 2. Merge Review 4 Part 2 (Exercises D & E)
    r4p2 = load_json_safe(os.path.join(MODULES_DIR, "review-4-part2.json"))
    if r4p2:
        r4 = by_id["review-4"]
        existing_letters = {e["letter"] for e in r4["exercises"]}
        new_exs = r4p2.get("exercises") or (r4p2.get("units", [{}])[0].get("exercises", []))
        for ex in new_exs:
            if ex["letter"] not in existing_letters:
                r4["exercises"].append(ex)
        r4["title"] = "Review 4"
        r4["bookPages"] = "52-53"
        r4["pdfPages"] = [51, 52]
        r4["totalMarks"] = 50

    # 3. Load completed module files (module-05 .. module-14)
    for mod_num in range(5, 15):
        mod_data = load_json_safe(os.path.join(MODULES_DIR, f"module-{mod_num:02d}.json"))
        if mod_data and isinstance(mod_data.get("units"), list):
            for u in mod_data["units"]:
                if isinstance(u, dict) and u.get("id"):
                    by_id[u["id"]] = u

    # 4. Also load any individual unit files in data/units/ (covers partial modules like module-07, 11, 12, 14)
    if os.path.isdir(UNITS_DIR):
        for fname in sorted(os.listdir(UNITS_DIR)):
            if not fname.endswith(".json"):
                continue
            u = load_json_safe(os.path.join(UNITS_DIR, fname))
            if isinstance(u, dict) and u.get("id") and u.get("exercises"):
                by_id[u["id"]] = u

    # Canonical book order (Modules 1-14 + Progress Tests 1 & 2)
    canonical_order = []
    for m in range(1, 15):
        start_u = (m - 1) * 3 + 1
        canonical_order.extend([f"unit-{start_u}", f"unit-{start_u+1}", f"unit-{start_u+2}", f"review-{m}"])
        if m == 7:
            canonical_order.append("progress-test-1")
        elif m == 14:
            canonical_order.append("progress-test-2")

    all_units = []
    missing = []
    for uid in canonical_order:
        if uid in by_id:
            all_units.append(by_id[uid])
        else:
            missing.append(uid)

    # Normalize POS & imageRef formatting across all units
    for u in all_units:
        if u.get("vocabulary"):
            for item in u["vocabulary"].get("topicVocabulary", []):
                item["pos"] = normalize_pos(item.get("pos", ""))
        for ex in u.get("exercises", []):
            ref = ex.get("imageRef")
            if ref:
                m = re.search(r"(\d+)", str(ref))
                if m:
                    ex["imageRef"] = f"page-{int(m.group(1)):03d}"

    dataset = {
        "book": "Destination B1: Grammar & Vocabulary",
        "authors": "Malcolm Mann & Steve Taylore-Knowles",
        "sourcePdf": "Destination B1 Grammar and Vocabulary with Answer key.pdf",
        "totalPdfPages": 256,
        "units": all_units,
    }

    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)

    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write("window.DESTINATION_B1_DATA = ")
        json.dump(dataset, f, ensure_ascii=False)
        f.write(";\n")

    total_ex = sum(len(u.get("exercises", [])) for u in all_units)
    total_items = 0
    vocab_words = 0
    for u in all_units:
        if u.get("vocabulary"):
            vocab_words += len(u["vocabulary"].get("topicVocabulary", []))
        for ex in u.get("exercises", []):
            if ex.get("type") == "passage-fill":
                total_items += len(ex.get("blanks", []))
            elif ex.get("type") == "match":
                total_items += len(ex.get("left", []))
            else:
                total_items += len([it for it in ex.get("items", []) if not it.get("example")])

    print(f"MERGED: {len(all_units)} / 56 units+reviews, {total_ex} exercises, {total_items} interactive questions, {vocab_words} topic vocabulary words.")
    print(f"MISSING ({len(missing)}): {missing}")


if __name__ == "__main__":
    main()
