import json
import os
import re

TRANSCRIPT_PATH = r"C:\Users\hongh\.gemini\antigravity\brain\ce8ac47d-8ec2-4800-a2eb-5bdc090374e7\.system_generated\logs\transcript_full.jsonl"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def parse_complete_json(text: str):
    idx = text.find("```json")
    start = text.find("{", idx if idx != -1 else 0)
    if start == -1:
        return None
    end_fence = text.find("```", start)
    if end_fence != -1:
        try:
            return json.loads(text[start:end_fence].strip())
        except Exception:
            pass
    decoder = json.JSONDecoder()
    obj, _ = decoder.raw_decode(text, start)
    return obj


def parse_truncated_block(text: str, stop_before_exercise_letter: str):
    """
    Parse a truncated block JSON containing 3 units (first 2 complete, 3rd truncated
    inside or after `stop_before_exercise_letter`). We cleanly slice right before
    that exercise object and close the JSON structure.
    """
    idx = text.find("```json")
    start = text.find("{", idx if idx != -1 else 0)
    body = text[start:]

    # Find the last occurrence of `"letter": "<stop_before_exercise_letter>"`
    pattern = re.compile(rf'\{{\s*"letter"\s*:\s*"{stop_before_exercise_letter}"')
    matches = list(pattern.finditer(body))
    if not matches:
        raise RuntimeError(f"Could not locate exercise {stop_before_exercise_letter} in truncated block")
    cut_pos = matches[-1].start()

    prefix = body[:cut_pos].rstrip()
    if prefix.endswith(","):
        prefix = prefix[:-1].rstrip()

    # Close exercises array, 3rd unit object, units array, root object
    repaired = prefix + "\n      ]\n    }\n  ]\n}"
    return json.loads(repaired)


def main():
    first_halves = {}
    second_halves = {}

    with open(TRANSCRIPT_PATH, "r", encoding="utf-8") as f:
        for line in f:
            entry = json.loads(line)
            if entry.get("type") != "SYSTEM_MESSAGE":
                continue
            content = entry.get("content", "")

            if '"id": "unit-1"' in content and '"units"' in content:
                first_halves["block1"] = content
            elif '"id": "unit-4"' in content and '"units"' in content:
                first_halves["block2"] = content
            elif '"id": "unit-7"' in content and '"units"' in content:
                first_halves["block3"] = content
            elif '"id": "unit-10"' in content and '"units"' in content:
                first_halves["block4"] = content

            if '"unit3_remaining_exercises"' in content:
                second_halves["block1"] = parse_complete_json(content)
            elif '"unit6_remaining_exercises"' in content:
                second_halves["block2"] = parse_complete_json(content)
            elif '"unit9_remaining_exercises"' in content:
                second_halves["block3"] = parse_complete_json(content)
            elif '"unit12_remaining_exercises"' in content:
                second_halves["block4"] = parse_complete_json(content)

    config = [
        ("block1", "E", "unit3_remaining_exercises", "review1"),
        ("block2", "C", "unit6_remaining_exercises", "review2"),
        ("block3", "H", "unit9_remaining_exercises", "review3"),
        ("block4", "I", "unit12_remaining_exercises", "review4"),
    ]

    all_units = []
    for block_key, cut_letter, rem_key, rev_key in config:
        if block_key not in first_halves:
            raise RuntimeError(f"Missing first half for {block_key}")
        if block_key not in second_halves:
            raise RuntimeError(f"Missing second half for {block_key}")

        parsed_first = parse_truncated_block(first_halves[block_key], cut_letter)
        units = parsed_first["units"]
        # Append remaining exercises to the 3rd unit (vocabulary unit)
        units[2]["exercises"].extend(second_halves[block_key][rem_key])
        # Append review unit
        units.append(second_halves[block_key][rev_key])
        all_units.extend(units)

    data_dir = os.path.join(ROOT, "data")
    os.makedirs(data_dir, exist_ok=True)

    dataset = {
        "book": "Destination B1: Grammar & Vocabulary",
        "authors": "Malcolm Mann & Steve Taylore-Knowles",
        "sourcePdf": "destination-b1.pdf",
        "totalPdfPages": 53,
        "units": all_units,
    }

    json_path = os.path.join(data_dir, "units-data.json")
    js_path = os.path.join(data_dir, "units-data.js")

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)

    with open(js_path, "w", encoding="utf-8") as f:
        f.write("window.DESTINATION_B1_DATA = ")
        json.dump(dataset, f, ensure_ascii=False)
        f.write(";\n")

    total_ex = 0
    total_items = 0
    for u in all_units:
        exs = u.get("exercises", [])
        total_ex += len(exs)
        u_items = 0
        for ex in exs:
            if ex.get("type") == "passage-fill":
                u_items += len(ex.get("blanks", []))
            elif ex.get("type") == "match":
                u_items += len(ex.get("left", []))
            else:
                u_items += len(ex.get("items", []))
        total_items += u_items
        letters = ",".join(e.get("letter", "?") for e in exs)
        print(f"  {u['id']:10s} | {u['type']:10s} | {len(exs)} ex ({letters:17s}) | {u_items:3d} items | {u['title']}")

    print(f"\nSUCCESS! {len(all_units)} units/reviews, {total_ex} exercises, {total_items} interactive questions!")


if __name__ == "__main__":
    main()
