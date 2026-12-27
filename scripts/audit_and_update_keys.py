import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "units-data.json")
JS_PATH = os.path.join(ROOT, "data", "units-data.js")


def add_unique(lst, *items):
    for x in items:
        if x not in lst:
            lst.append(x)


def main():
    with open(JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    by_id = {u["id"]: u for u in data["units"]}

    def get_ex(uid, letter):
        for ex in by_id[uid]["exercises"]:
            if ex["letter"] == letter:
                return ex
        raise KeyError(f"{uid} Ex {letter}")

    def get_item(ex, num):
        for it in ex.get("items", []):
            if it["num"] == num:
                return it
        raise KeyError(f"Ex {ex['letter']} #{num}")

    # 1. Unit 1 Ex C: Accept BOTH official short corrected phrase AND full rewritten sentence
    u1c_short = {
        1: ["Do top musicians study"],
        2: ["aren't touching", "are not touching", "'re not touching"],
        3: ["does"],
        4: ["Is Christine listening"],
        5: ["usually buy"],
        6: ["starts"],
        7: ["Is our team winning?", "Is our team winning"],
        8: ["enjoy"],
    }
    u1c = get_ex("unit-1", "C")
    for num, shorts in u1c_short.items():
        it = get_item(u1c, num)
        # Put official short form first, keep full sentence variants
        existing = list(it["answers"])
        it["answers"] = list(shorts)
        add_unique(it["answers"], *existing)

    # 2. Unit 2 Ex B #3: Official key "I was/went there two years ago"
    u2b3 = get_item(get_ex("unit-2", "B"), 3)
    add_unique(u2b3["answers"][0], "I was there two years ago", "I was in Paris two years ago")

    # 3. Unit 4 Ex C: Accept pronoun / name variants (He/She/They)
    u4c_extra = {
        2: ["He has already written on the board.", "She has already written on the board."],
        3: ["They have just come into the classroom."],
        4: ["He hasn't finished getting his books ready."],
        5: ["She has already opened her book."],
        6: ["He has dropped his pen on the floor."],
        7: ["Dave hasn't picked it up yet."],
    }
    u4c = get_ex("unit-4", "C")
    for num, extras in u4c_extra.items():
        add_unique(get_item(u4c, num)["answers"], *extras)

    # 4. Unit 6 Ex H #2, #3, #4: Official key variants
    u6h = get_ex("unit-6", "H")
    add_unique(get_item(u6h, 2)["answers"], "continued")
    add_unique(get_item(u6h, 3)["answers"], "know nothing about")
    add_unique(get_item(u6h, 4)["answers"], "helping Dan to do", "helping him with", "helping him to do")

    # 5. Unit 7 Ex A #1: Official key "Friends Café" (with accent)
    u7a1 = get_item(get_ex("unit-7", "A"), 1)
    u7a1["answers"].insert(0, "is meeting Alison at Friends Café.")

    # 6. Unit 9 Ex E #8: Official key "are going back" (also keep "went back")
    u9e8 = get_item(get_ex("unit-9", "E"), 8)
    u9e8["answers"] = [["are going back", "'re going back", "went back"]]

    # 7. Unit 11 Ex D #5: Official key "was being done" (also accept "was being done by")
    u11d5 = get_item(get_ex("unit-11", "D"), 5)
    add_unique(u11d5["answers"], "was being done")

    # 8. Unit 11 Ex E #8: Official key "might (next) be cleaned later today"
    u11e = get_ex("unit-11", "E")
    add_unique(get_item(u11e, 8)["answers"], "might next be cleaned later today")
    add_unique(get_item(u11e, 6)["answers"], "is delivered by someone from the supermarket")

    # 9. Unit 12 Ex H #1-7: Official key accepts suffix with or without hyphen, and #7 "-ions/-ives"
    u12h = get_ex("unit-12", "H")
    u12h_extra = {
        1: ["-ality"],
        2: ["-less"],
        3: ["-y"],
        4: ["-ation"],
        5: ["-ility"],
        6: ["-tion"],
        7: ["-ives", "ions", "-ions", "relations"],
    }
    for num, extras in u12h_extra.items():
        add_unique(get_item(u12h, num)["answers"][0], *extras)

    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write("window.DESTINATION_B1_DATA = ")
        json.dump(data, f, ensure_ascii=False)
        f.write(";\n")

    print("Official Answer Key updates & flexible variants applied successfully.")


if __name__ == "__main__":
    main()

