import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "data", "units-data.json"), encoding="utf-8") as f:
    d = json.load(f)

issues = []
for u in d["units"]:
    uid = u["id"]
    for p in u.get("pdfPages", []):
        fp = os.path.join(ROOT, "assets", "pages", f"page-{p:03d}.jpg")
        if not os.path.exists(fp):
            issues.append(f"Missing {fp}")
    for ex in u.get("exercises", []):
        letter = ex["letter"]
        ref = ex.get("imageRef")
        if ref:
            num = int(re.sub(r"\D", "", str(ref)))
            fp = os.path.join(ROOT, "assets", "pages", f"page-{num:03d}.jpg")
            if not os.path.exists(fp):
                issues.append(f"Missing imageRef {fp}")
        t = ex.get("type")
        if t == "fill-blank":
            for it in ex.get("items", []):
                blanks_in_prompt = it["prompt"].count("___")
                ans_len = len(it.get("answers", []))
                if blanks_in_prompt != ans_len:
                    issues.append(f"{uid} Ex {letter} #{it['num']}: {blanks_in_prompt} blanks vs {ans_len} answer arrays")
        elif t == "passage-fill":
            nums = [int(m) for m in re.findall(r"\((\d+)\)\s*___", ex.get("passage", ""))]
            bnums = [b["num"] for b in ex.get("blanks", [])]
            if nums != bnums:
                issues.append(f"{uid} Ex {letter}: passage blanks {nums} != blanks {bnums}")
        elif t == "choice":
            for it in ex.get("items", []):
                if it.get("answer") not in it.get("options", []):
                    issues.append(f"{uid} Ex {letter} #{it['num']}: answer {it.get('answer')!r} not in options {it.get('options')!r}")

print("Issues found:", len(issues))
for x in issues:
    print("  -", x)

