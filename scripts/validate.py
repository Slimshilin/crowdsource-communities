"""Check data/communities.json against the vocabulary it declares.

Usage: python3 scripts/validate.py [path/to/communities.json]
Exits 1 and lists every problem if any entry uses a value the vocab does not define.
"""
import json
import re
import sys
from pathlib import Path

DATE = re.compile(r"^\d{4}(-\d{2}(-\d{2})?)?$")
REQUIRED = ["id", "name", "org", "formats", "builds", "status", "summary", "contribute", "credit", "level",
            "commitment", "skills", "domains", "channels", "verify", "checked"]


def main() -> int:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "data" / "communities.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    vocab = data["vocab"]
    problems = []
    seen = set()
    for c in data["communities"]:
        cid = c.get("id", "?")
        for k in REQUIRED:
            if k not in c:
                problems.append(f"{cid}: missing {k}")
        if cid in seen:
            problems.append(f"{cid}: duplicate id")
        seen.add(cid)
        for key, voc in (("formats", "format"), ("builds", "builds")):
            vals = c.get(key)
            if not (isinstance(vals, list) and vals):
                problems.append(f"{cid}: {key} must be a non-empty list (main one first)")
            for v in vals or []:
                if v not in vocab[voc]:
                    problems.append(f"{cid}: {key} '{v}' is not in vocab.{voc}")
        if c.get("host", "community") not in ("community", "company"):
            problems.append(f"{cid}: host must be 'community' or 'company'")
        if "recurring" in c and not isinstance(c["recurring"], bool):
            problems.append(f"{cid}: recurring must be true or false")
        for key in ("status", "level", "commitment"):
            if c.get(key) not in vocab[key]:
                problems.append(f"{cid}: {key} '{c.get(key)}' is not in vocab")
        for v in c.get("credit", []):
            if v not in vocab["credit"]:
                problems.append(f"{cid}: credit '{v}' is not in vocab")
        for key in ("skills", "domains"):
            for v in c.get(key, []):
                if v not in vocab[key]:
                    problems.append(f"{cid}: {key[:-1]} '{v}' is not in vocab")
        for key in ("started", "ended"):
            if c.get(key) and not DATE.match(c[key]):
                problems.append(f"{cid}: {key} '{c[key]}' is not YYYY[-MM[-DD]]")
        for ch in c.get("channels", []):
            if not ch.get("url", "").startswith("https://"):
                problems.append(f"{cid}: channel url must start with https:// ({ch.get('url')})")
        if c.get("verify") not in ("checked", "secondary", "unchecked"):
            problems.append(f"{cid}: verify '{c.get('verify')}' unknown")
        if len(c.get("summary", "")) > 400:
            problems.append(f"{cid}: summary is longer than 400 characters")
        # Optional fields: regions (vocab list), eligibility (string), aliases (list of strings).
        if "regions" in c:
            if not isinstance(c["regions"], list):
                problems.append(f"{cid}: regions must be a list")
            else:
                for v in c["regions"]:
                    if v not in vocab.get("regions", {}):
                        problems.append(f"{cid}: region '{v}' is not in vocab")
        if "eligibility" in c and not (isinstance(c["eligibility"], str) and c["eligibility"].strip()):
            problems.append(f"{cid}: eligibility must be a non-empty string")
        if "aliases" in c and not (isinstance(c["aliases"], list) and all(isinstance(a, str) and a.strip() for a in c["aliases"])):
            problems.append(f"{cid}: aliases must be a list of non-empty strings")
        # Optional Chinese translations: summary_zh (non-empty string), contribute_zh (same length as contribute).
        if "summary_zh" in c:
            if not (isinstance(c["summary_zh"], str) and c["summary_zh"].strip()):
                problems.append(f"{cid}: summary_zh must be a non-empty string")
            elif len(c["summary_zh"]) > 400:
                problems.append(f"{cid}: summary_zh is longer than 400 characters")
        if "contribute_zh" in c:
            zh = c["contribute_zh"]
            if not (isinstance(zh, list) and all(isinstance(s, str) and s.strip() for s in zh)):
                problems.append(f"{cid}: contribute_zh must be a list of non-empty strings")
            elif len(zh) != len(c.get("contribute", [])):
                problems.append(f"{cid}: contribute_zh has {len(zh)} items, contribute has {len(c.get('contribute', []))}")
        # Calls: opens without closes is allowed (expected opening, deadline not published).
        for k in c.get("calls", []):
            for key in ("opens", "closes"):
                if k.get(key) and not DATE.match(k[key]):
                    problems.append(f"{cid}: call {key} '{k[key]}' is not YYYY[-MM[-DD]]")
            if not k.get("url", "").startswith("https://"):
                problems.append(f"{cid}: call url must start with https:// ({k.get('url')})")
            if k.get("format") and k["format"] not in vocab["format"]:
                problems.append(f"{cid}: call format '{k['format']}' is not in vocab.format")
            if k.get("note_zh") and not k.get("note"):
                problems.append(f"{cid}: call '{k['title']}' has note_zh without note")
            if "confirmed" in k and k["confirmed"] is not False:
                problems.append(f"{cid}: call '{k['title']}' confirmed may only be false (leave it out when confirmed)")
            if "reward" in k and not (isinstance(k["reward"], str) and k["reward"].strip()):
                problems.append(f"{cid}: call reward must be a non-empty string")
            if k.get("opens") and k.get("closes") and k["opens"] > k["closes"]:
                problems.append(f"{cid}: call '{k['title']}' opens after it closes")
        for e in c.get("events", []):
            if not DATE.match(e.get("date", "")):
                problems.append(f"{cid}: event date '{e.get('date')}' is not YYYY[-MM[-DD]]")
    for f, v in vocab["format"].items():
        if v.get("family") not in vocab["family"]:
            problems.append(f"vocab.format.{f}: family '{v.get('family')}' is not in vocab.family")
    for p in problems:
        print(p)
    print(f"{len(data['communities'])} communities, {len(problems)} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
