"""Compile data/<book>/units/*.json into data/<book>/units-data.js.

Usage:
    python scripts/merge_full_book.py          # defaults to b1
    python scripts/merge_full_book.py b2
    python scripts/merge_full_book.py c1c2
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BOOK_META = {
    "b1": {
        "book": "Destination B1: Grammar & Vocabulary",
        "authors": "Malcolm Mann & Steve Taylore-Knowles",
        "global": "DESTINATION_B1_DATA",
        "totalPdfPages": 256,
        "unitsPerModule": 3,
        "pt1After": 7,
        "pt2After": 14,
    },
    "b2": {
        "book": "Destination B2: Grammar & Vocabulary",
        "authors": "Malcolm Mann & Steve Taylore-Knowles",
        "global": "DESTINATION_B2_DATA",
        "totalPdfPages": 258,
        "unitsPerModule": 2,
        "pt1After": 7,
        "pt2After": 14,
    },
    "c1c2": {
        "book": "Destination C1 & C2: Grammar & Vocabulary",
        "authors": "Malcolm Mann & Steve Taylore-Knowles",
        "global": "DESTINATION_C1C2_DATA",
        "totalPdfPages": 313,
        "unitsPerModule": 2,
        "pt1After": 6,
        "pt2After": 13,
    },
}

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


def make_sort_key(meta: dict):
    upm = meta.get("unitsPerModule", 3)
    pt1 = meta.get("pt1After", 7)
    pt2 = meta.get("pt2After", 14)

    def sort_key(u: dict):
        uid = u.get("id", "")
        num = int(u.get("number") or 0)
        if uid.startswith("unit-"):
            mod = (num - 1) // upm + 1
            pos_in_mod = (num - 1) % upm
            return (0, mod, 0, pos_in_mod, uid)
        if uid.startswith("review-"):
            return (0, num, 1, 0, uid)
        if uid == "progress-test-1":
            return (0, pt1, 2, 0, uid)
        if uid == "progress-test-2":
            return (0, pt2, 2, 0, uid)
        if uid.startswith("progress-test-"):
            return (1, num, 0, 0, uid)
        if uid.startswith("revision-test-"):
            return (2, num, 0, 0, uid)
        return (3, num, 0, 0, uid)

    return sort_key


def main():
    book_id = sys.argv[1] if len(sys.argv) > 1 else "b1"
    meta = BOOK_META.get(book_id)
    if not meta:
        raise SystemExit(f"Unknown book id '{book_id}'. Expected one of: {', '.join(BOOK_META)}")

    book_dir = os.path.join(ROOT, "data", book_id)
    units_dir = os.path.join(book_dir, "units")
    js_path = os.path.join(book_dir, "units-data.js")

    if not os.path.isdir(units_dir):
        raise SystemExit(f"Missing directory: {units_dir}")

    all_units = []
    for fname in sorted(os.listdir(units_dir)):
        if not fname.endswith(".json"):
            continue
        with open(os.path.join(units_dir, fname), "r", encoding="utf-8") as f:
            u = json.load(f)
        if isinstance(u, dict) and u.get("id"):
            all_units.append(u)

    all_units.sort(key=make_sort_key(meta))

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
        "book": meta["book"],
        "authors": meta["authors"],
        "units": all_units,
    }
    if "totalPdfPages" in meta:
        dataset["totalPdfPages"] = meta["totalPdfPages"]

    with open(js_path, "w", encoding="utf-8") as f:
        f.write(f"window.{meta['global']} = ")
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

    print(
        f"COMPILED [{book_id}]: {len(all_units)} units/reviews/tests, "
        f"{total_ex} exercises, {total_items} interactive questions, {vocab_words} topic vocabulary words."
    )


if __name__ == "__main__":
    main()
