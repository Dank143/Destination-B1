import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "units-data.json")
JS_PATH = os.path.join(ROOT, "data", "units-data.js")

POS_MAP = {
    "v": "verb",
    "n": "noun",
    "adj": "adjective",
    "adv": "adverb",
    "n phr": "noun phrase",
    "v phr": "verb phrase",
    "v, n": "verb, noun",
    "n, adj": "noun, adjective",
    "adj, adv": "adjective, adverb",
}

# Standard British English (Oxford / Cambridge / Macmillan) IPA
IPA_MAP = {
    # Unit 3: Fun and games
    "beat": "/biːt/",
    "board game": "/ˈbɔːd ɡeɪm/",
    "captain": "/ˈkæptɪn/",
    "challenge": "/ˈtʃælɪndʒ/",
    "champion": "/ˈtʃæmpiən/",
    "cheat": "/tʃiːt/",
    "classical music": "/ˌklæsɪkəl ˈmjuːzɪk/",
    "club": "/klʌb/",
    "coach": "/kəʊtʃ/",
    "competition": "/ˌkɒmpəˈtɪʃən/",
    "concert": "/ˈkɒnsət/",
    "defeat": "/dɪˈfiːt/",
    "entertaining": "/ˌentəˈteɪnɪŋ/",
    "folk music": "/ˈfəʊk ˌmjuːzɪk/",
    "group": "/ɡruːp/",
    "gym": "/dʒɪm/",
    "have fun": "/hæv ˈfʌn/",
    "interest": "/ˈɪntrəst/",
    "member": "/ˈmembə(r)/",
    "opponent": "/əˈpəʊnənt/",
    "organise": "/ˈɔːɡənaɪz/",
    "pleasure": "/ˈpleʒə(r)/",
    "referee": "/ˌrefəˈriː/",
    "rhythm": "/ˈrɪðəm/",
    "risk": "/rɪsk/",
    "score": "/skɔː(r)/",
    "support": "/səˈpɔːt/",
    "team": "/tiːm/",
    "train": "/treɪn/",
    "video game": "/ˈvɪdiəʊ ɡeɪm/",
    # Unit 6: Learning and doing
    "achieve": "/əˈtʃiːv/",
    "brain": "/breɪn/",
    "clever": "/ˈklevə(r)/",
    "concentrate": "/ˈkɒnsəntreɪt/",
    "consider": "/kənˈsɪdə(r)/",
    "course": "/kɔːs/",
    "degree": "/dɪˈɡriː/",
    "experience": "/ɪkˈspɪəriəns/",
    "expert": "/ˈekspɜːt/",
    "fail": "/feɪl/",
    "guess": "/ɡes/",
    "hesitate": "/ˈhezɪteɪt/",
    "instruction": "/ɪnˈstrʌkʃən/",
    "make progress": "/meɪk ˈprəʊɡres/",
    "make sure": "/meɪk ˈʃʊə(r)/",
    "mark": "/mɑːk/",
    "mental": "/ˈmentəl/",
    "pass": "/pɑːs/",
    "qualification": "/ˌkwɒlɪfɪˈkeɪʃən/",
    "remind": "/rɪˈmaɪnd/",
    "report": "/rɪˈpɔːt/",
    "revise": "/rɪˈvaɪz/",
    "search": "/sɜːtʃ/",
    "skill": "/skɪl/",
    "smart": "/smɑːt/",
    "subject": "/ˈsʌbdʒɪkt/",
    "take an exam": "/teɪk ən ɪɡˈzæm/",
    "talented": "/ˈtæləntɪd/",
    "term": "/tɜːm/",
    "wonder": "/ˈwʌndə(r)/",
    # Unit 9: Coming and going
    "abroad": "/əˈbrɔːd/",
    "accommodation": "/əˌkɒməˈdeɪʃən/",
    "book": "/bʊk/",
    "break": "/breɪk/",
    "cancel": "/ˈkænsəl/",
    "catch": "/kætʃ/",
    "convenient": "/kənˈviːniənt/",
    "crash": "/kræʃ/",
    "crowded": "/ˈkraʊdɪd/",
    "cruise": "/kruːz/",
    "delay": "/dɪˈleɪ/",
    "destination": "/ˌdestɪˈneɪʃən/",
    "ferry": "/ˈferi/",
    "flight": "/flaɪt/",
    "foreign": "/ˈfɒrən/",
    "harbour": "/ˈhɑːbə(r)/",
    "journey": "/ˈdʒɜːni/",
    "luggage": "/ˈlʌɡɪdʒ/",
    "nearby": "/ˌnɪəˈbaɪ/",
    "pack": "/pæk/",
    "passport": "/ˈpɑːspɔːt/",
    "platform": "/ˈplætfɔːm/",
    "public transport": "/ˌpʌblɪk ˈtrænspɔːt/",
    "reach": "/riːtʃ/",
    "resort": "/rɪˈzɔːt/",
    "souvenir": "/ˌsuːvəˈnɪə(r)/",
    "traffic": "/ˈtræfɪk/",
    "trip": "/trɪp/",
    "vehicle": "/ˈviːəkəl/",
    # Unit 12: Friends and relations
    "apologise": "/əˈpɒlədʒaɪz/",
    "boyfriend": "/ˈbɔɪfrend/",
    "close": "/kləʊs/",
    "confident": "/ˈkɒnfɪdənt/",
    "cool": "/kuːl/",
    "couple": "/ˈkʌpəl/",
    "decorate": "/ˈdekəreɪt/",
    "defend": "/dɪˈfend/",
    "divorced": "/dɪˈvɔːst/",
    "flat": "/flæt/",
    "generous": "/ˈdʒenərəs/",
    "girlfriend": "/ˈɡɜːlfrend/",
    "grateful": "/ˈɡreɪtfəl/",
    "guest": "/ɡest/",
    "independent": "/ˌɪndɪˈpendənt/",
    "introduce": "/ˌɪntrəˈdjuːs/",
    "loving": "/ˈlʌvɪŋ/",
    "loyal": "/ˈlɔɪəl/",
    "mood": "/muːd/",
    "neighbourhood": "/ˈneɪbəhʊd/",
    "ordinary": "/ˈɔːdənəri/",
    "patient": "/ˈpeɪʃənt/",
    "private": "/ˈpraɪvət/",
    "recognise": "/ˈrekəɡnaɪz/",
    "relation": "/rɪˈleɪʃən/",
    "rent": "/rent/",
    "respect": "/rɪˈspekt/",
    "single": "/ˈsɪŋɡəl/",
    "stranger": "/ˈstreɪndʒə(r)/",
    "trust": "/trʌst/",
}


def main():
    with open(JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    updated = 0
    missing = []
    for unit in data["units"]:
        vocab = unit.get("vocabulary")
        if not vocab:
            continue
        for item in vocab.get("topicVocabulary", []):
            w = item["word"]
            if w in IPA_MAP:
                item["ipa"] = IPA_MAP[w]
            else:
                missing.append(w)
            pos = item.get("pos", "")
            item["pos"] = POS_MAP.get(pos, pos)
            updated += 1

    if missing:
        raise RuntimeError(f"Missing IPA for: {missing}")

    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write("window.DESTINATION_B1_DATA = ")
        json.dump(data, f, ensure_ascii=False)
        f.write(";\n")

    print(f"Updated {updated} vocabulary entries with standard IPA and full part-of-speech labels.")


if __name__ == "__main__":
    main()

