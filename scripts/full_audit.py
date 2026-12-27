import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "data", "units-data.json"), encoding="utf-8") as f:
    data = json.load(f)

units = data["units"]
issues = []
warnings = []
rows = []

ABBREV_POS = {"v", "n", "adj", "adv", "n phr", "v phr", "prep", "conj", "pron"}

for u in units:
    uid = u["id"]
    utype = u["type"]
    title = u["title"]
    pages = u.get("pdfPages", [])
    exs = u.get("exercises", [])
    letters = [e.get("letter", "?") for e in exs]

    # Check page images exist
    missing_pages = []
    for p in pages:
        fp = os.path.join(ROOT, "assets", "pages", f"page-{p:03d}.jpg")
        if not os.path.exists(fp):
            missing_pages.append(p)
    if missing_pages:
        issues.append(f"{uid}: missing page images {missing_pages}")

    # Check contiguous letters A..N
    expected_letters = [chr(ord("A") + i) for i in range(len(letters))]
    if letters != expected_letters:
        warnings.append(f"{uid}: non-contiguous exercise letters {letters}")

    # Check lessons / vocabulary completeness
    detail = ""
    if utype == "grammar":
        lessons = u.get("lessons", [])
        if not lessons:
            issues.append(f"{uid}: 0 grammar lessons")
        detail = f"{len(lessons)} lesson(s)"
    elif utype == "vocabulary":
        v = u.get("vocabulary") or {}
        tv = v.get("topicVocabulary", [])
        pv = v.get("phrasalVerbs", [])
        pp = v.get("prepositionalPhrases", [])
        wf = v.get("wordFormation", [])
        wp = v.get("wordPatterns", [])
        missing_ipa = [w["word"] for w in tv if not w.get("ipa")]
        bad_pos = [f"{w['word']}({w.get('pos')})" for w in tv if any(p.strip() in ABBREV_POS for p in (w.get("pos") or "").split(","))]
        missing_def = [w["word"] for w in tv if not (w.get("definition") or "").strip()]
        if missing_ipa:
            warnings.append(f"{uid}: {len(missing_ipa)} vocab missing IPA ({missing_ipa[:3]})")
        if bad_pos:
            warnings.append(f"{uid}: abbreviated POS {bad_pos[:3]}")
        if missing_def:
            issues.append(f"{uid}: {len(missing_def)} vocab missing definition")
        detail = f"TV:{len(tv)} PV:{len(pv)} PP:{len(pp)} WF:{len(wf)} WP:{len(wp)}"
    else:
        detail = f"Marks:{u.get('totalMarks', '?')}"

    # Check exercises & items
    q_count = 0
    ex_count_examples = 0
    for ex in exs:
        t = ex.get("type")
        letter = ex.get("letter", "?")
        if not ex.get("instruction"):
            warnings.append(f"{uid} Ex {letter}: missing instruction")
        if t == "fill-blank":
            for it in ex.get("items", []):
                if it.get("example"):
                    ex_count_examples += 1
                else:
                    q_count += 1
                blanks = it.get("prompt", "").count("___")
                ans = it.get("answers", [])
                if blanks != len(ans):
                    issues.append(f"{uid} Ex {letter} #{it.get('num')}: {blanks} blanks != {len(ans)} answers")
                if any(not a or not a[0].strip() for a in ans):
                    issues.append(f"{uid} Ex {letter} #{it.get('num')}: empty answer")
        elif t == "choice":
            for it in ex.get("items", []):
                q_count += 1
                if it.get("answer") not in it.get("options", []):
                    issues.append(f"{uid} Ex {letter} #{it.get('num')}: answer {it.get('answer')!r} not in options")
        elif t == "rewrite":
            for it in ex.get("items", []):
                if it.get("example"):
                    ex_count_examples += 1
                else:
                    q_count += 1
                if not ex.get("openEnded") and not it.get("answers"):
                    issues.append(f"{uid} Ex {letter} #{it.get('num')}: missing answers")
        elif t == "passage-fill":
            nums = [int(m) for m in re.findall(r"\((\d+)\)\s*___", ex.get("passage", ""))]
            blanks = ex.get("blanks", [])
            bnums = [b.get("num") for b in blanks]
            if nums != bnums:
                issues.append(f"{uid} Ex {letter}: passage blanks {nums} != {bnums}")
            q_count += len(blanks)
            for b in blanks:
                if not b.get("answers"):
                    issues.append(f"{uid} Ex {letter} blank {b.get('num')}: missing answers")
        elif t == "match":
            left = ex.get("left", [])
            right_keys = {r["key"] for r in ex.get("right", [])}
            ans = ex.get("answers", {})
            q_count += len(left)
            for litem in left:
                k = str(litem["num"])
                if k not in ans or ans[k] not in right_keys:
                    issues.append(f"{uid} Ex {letter} #{k}: invalid match answer {ans.get(k)!r}")
        elif t == "passage-error":
            for it in ex.get("items", []):
                if it.get("example"):
                    ex_count_examples += 1
                else:
                    q_count += 1
                if not it.get("answers"):
                    issues.append(f"{uid} Ex {letter} #{it.get('num')}: missing answers")
        else:
            issues.append(f"{uid} Ex {letter}: unknown type {t!r}")

    rows.append((uid, utype, title, f"p.{u.get('bookPages','?')} (PDF {pages[0]}-{pages[-1]})" if pages else "?", f"{len(exs)} ({''.join(letters)})", q_count, detail))

print(f"TOTAL UNITS/REVIEWS: {len(rows)}")
print(f"CRITICAL ISSUES: {len(issues)}")
for x in issues:
    print("  [ISSUE]", x)
print(f"WARNINGS: {len(warnings)}")
for x in warnings:
    print("  [WARN]", x)
print("\nPER-UNIT BREAKDOWN:")
for r in rows:
    print(f"{r[0]:10s} | {r[1]:10s} | {r[4]:14s} | {r[5]:3d} Qs | {r[6]:26s} | {r[3]:22s} | {r[2]}")

