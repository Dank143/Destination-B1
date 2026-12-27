import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "units-data.json")
JS_PATH = os.path.join(ROOT, "data", "units-data.js")

STRUCTURED_HINTS = {
    ("unit-1", "Present simple"): [
        {
            "type": "chips",
            "intro": "Often used with:",
            "groups": [
                {
                    "label": "Adverbs",
                    "items": ["always", "usually", "often", "sometimes", "rarely", "never"],
                },
                {
                    "label": "Phrases",
                    "items": [
                        "every Monday/week/etc",
                        "each Monday/week/etc",
                        "once/twice a week/month/etc",
                        "three times a week/month/etc",
                    ],
                },
            ],
        },
        {
            "type": "note",
            "text": "Adverbs usually go **before** the verb, but **after** the verb *be*:",
            "examples": [
                "I **often** play football with my friends.",
                "I am **often** late for my piano lessons.",
            ],
        },
    ],
    ("unit-1", "Present continuous"): [
        {
            "type": "chips",
            "intro": "Often used with:",
            "groups": [
                {
                    "label": "",
                    "items": ["now", "right now", "at the moment", "today", "this week/month/etc"],
                }
            ],
        }
    ],
    ("unit-2", "Past simple"): [
        {
            "type": "chips",
            "intro": "Often used with:",
            "groups": [
                {
                    "label": "",
                    "items": [
                        "yesterday",
                        "last week/summer/year/etc",
                        "in January/2001/etc",
                        "an hour/a week/a year ago",
                    ],
                }
            ],
        }
    ],
    ("unit-2", "Past continuous"): [
        {
            "type": "chips",
            "intro": "Often used with:",
            "groups": [
                {
                    "label": "",
                    "items": ["at that moment", "at one/two/etc o'clock", "while"],
                }
            ],
        }
    ],
    ("unit-4", "Present perfect simple"): [
        {
            "type": "pairs",
            "intro": "Often used with:",
            "rows": [
                ["for", "She's taught German here **for** over five years."],
                ["since", "Mr Gray has taught French here **since** 2006."],
                ["just", "We've **just** done this exercise."],
                ["already", "We've **already** done this exercise."],
                ["yet", "We haven't checked the answers **yet**."],
                ["ever", "Have you **ever** had guitar lessons?"],
                ["never", "I've **never** understood why they give us so much homework!"],
                ["it's the first time", "**It's the first time** we've watched a video in class."],
            ],
        }
    ],
    ("unit-4", "Present perfect continuous"): [
        {
            "type": "pairs",
            "intro": "Often used with:",
            "rows": [
                ["for", "I've been learning English **for** over three years."],
                ["since", "He's been learning Chinese **since** 2004."],
                ["just", "I've **just** been reading the school newspaper."],
            ],
        }
    ],
    ("unit-5", "Past perfect simple"): [
        {
            "type": "pairs",
            "intro": "Often used with:",
            "rows": [
                ["by", "I'd finished my homework **by** eight o'clock."],
                ["by the time", "**By the time** I got to class, the lesson had started."],
                ["before", "The teacher had checked the answers **before** the lesson."],
                ["after", "I left **after** I'd finished the test."],
                ["just", "Simon had **just** finished the test when the bell rang."],
                ["when", "I left **when** I'd finished the test."],
            ],
        }
    ],
    ("unit-5", "Past perfect continuous"): [
        {
            "type": "pairs",
            "intro": "Often used with:",
            "rows": [
                ["for", "Tony had been studying **for** hours, so he had a headache."],
                ["since", "She'd been hoping to win the competition **since** the summer."],
                ["before", "We'd been talking about the Internet **before** the lesson started."],
                ["all day/night/etc", "I'd been studying **all day**."],
            ],
        }
    ],
    ("unit-8", "in"): [
        {
            "type": "chips",
            "intro": "Also used in these phrases:",
            "groups": [
                {
                    "label": "",
                    "items": ["in a minute/an hour", "in front of", "in the middle (of)", "in the future"],
                }
            ],
        }
    ],
    ("unit-8", "on"): [
        {
            "type": "chips",
            "intro": "Also used in these phrases:",
            "groups": [
                {
                    "label": "",
                    "items": ["on the beach", "on the left/right", "on my birthday"],
                }
            ],
        }
    ],
    ("unit-8", "at"): [
        {
            "type": "chips",
            "intro": "Also used in these phrases:",
            "groups": [
                {
                    "label": "",
                    "items": ["at the moment", "at night", "at the top/bottom", "at the door/window"],
                }
            ],
        }
    ],
    ("unit-10", "The passive (present simple, past simple, will)"): [
        {
            "type": "steps",
            "intro": "How to build a passive sentence (think of the active sentence first):",
            "items": [
                "Active: *Someone **stole** my sister's bike yesterday.*",
                "Move the object to the front: **My sister's bike** ...",
                "Add **be** in the same tense (*stole* = past simple → **was**): *My sister's bike **was** ...*",
                "Add the past participle (*steal* → **stolen**): *My sister's bike was **stolen** ...*",
                "Finish the sentence: **My sister's bike was stolen yesterday.**",
            ],
        }
    ],
}


def main():
    with open(JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    updated = 0
    for u in data["units"]:
        for lesson in u.get("lessons", []):
            key = (u["id"], lesson["heading"])
            if key in STRUCTURED_HINTS:
                lesson["helpfulHints"] = STRUCTURED_HINTS[key]
                updated += 1

    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write("window.DESTINATION_B1_DATA = ")
        json.dump(data, f, ensure_ascii=False)
        f.write(";\n")

    print(f"Formatted {updated} Helpful Hints blocks.")


if __name__ == "__main__":
    main()

