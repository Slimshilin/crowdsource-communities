"""Find new AI contribution calls and keep listed communities current.

Two jobs, both standard library only:

  python3 scripts/discover.py watch      re-check every listed community
  python3 scripts/discover.py discover   search for communities that are not listed yet
  python3 scripts/discover.py all        both

watch    For each community: fetch each channel page, store a hash of its text and any dates written near
         "deadline", "due", "closes" or "submit by"; for GitHub repos also read last push, stars and the count
         of open issues labelled help wanted / good first issue / bounty / adapter / task. Anything that changed
         since the last run is written to data/watch.json as a change for a person to review.
discover Runs the queries in QUERIES against arXiv, GitHub (repositories and issues) and Hugging Face datasets.
         Results that do not match a listed community are scored by the words they contain and written to
         data/leads.json. Leads are never added to communities.json automatically: someone checks each one,
         then adds it through the organizer form or by hand.

Set GITHUB_TOKEN to raise GitHub's rate limit (10 searches a minute without it, 30 with it).
The site shows both files on the "New leads" page, labelled as not checked.
"""
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UA = "Mozilla/5.0 (compatible; ai-community-directory/0.1)"   # generic client name, no personal details

# What to look for. Each query names where it runs; add to these lists as new kinds of calls appear.
QUERIES = {
    "arxiv": [
        'ti:"last exam"',
        'abs:"call for contributions" AND abs:benchmark',
        'abs:"crowdsourced" AND abs:benchmark AND abs:experts',
        'abs:"community-contributed" AND (abs:benchmark OR abs:environments)',
        'abs:"co-authorship" AND abs:contributors',
        'ti:"first exam" AND abs:benchmark',
        'abs:"living benchmark" AND abs:contributors',
        'abs:"expert-written" AND abs:benchmark AND abs:"open to"',
        'abs:"shared task" AND abs:"call for participation" AND abs:"language model"',
        'abs:"open-source" AND abs:"environments" AND abs:"community" AND abs:"reinforcement learning"',
    ],
    "github_repos": [
        '"last exam" benchmark in:name,description,readme',
        '"call for tasks" in:readme',
        '"call for contributions" benchmark in:readme',
        'harbor adapter in:name,description',
        '"rl environments" bounty in:readme',
        '"contributors will be" co-authors in:readme',
        '"submit a task" benchmark in:readme',
        '"contributing tasks" agents benchmark in:readme',
        '"good first issue" inference engine in:readme',
        '"call for participation" "shared task" llm in:readme',
    ],
    "github_issues": [
        'label:adapter is:open',
        '"call for contributors" is:open',
        'label:bounty "environment" is:open',
        '"looking for contributors" benchmark is:open',
        '"call for tasks" is:open',
        'label:"good first issue" "rl environment" is:open',
        '"new environment" label:bounty is:open',
    ],
    "hf_datasets": ["last-exam", "crowdsourced", "community", "expert-written", "multilingual-community"],
}
# Words that make a lead more likely to be a real call; weights add up into the lead's score.
SIGNALS = {
    "call for contributions": 4, "call for contributors": 4, "call for tasks": 4, "call for questions": 4,
    "co-author": 3, "coauthor": 3, "authorship": 2, "bounty": 3, "bounties": 3, "prize": 2, "paid": 1,
    "deadline": 2, "submit": 1, "submission": 1, "contribute": 1, "contributors": 1, "crowdsourc": 2,
    "last exam": 3, "experts": 1, "adapter": 2, "environment": 1, "benchmark": 1,
    "call for participation": 3, "shared task": 2, "living benchmark": 3, "open to contributions": 3, "submit a task": 3,
    "fellowship": 2, "stipend": 2, "mentorship": 1, "hackathon": 2, "first exam": 3, "expert-written": 2,
}
# A lead must say something about AI, and must not be about these unrelated kinds of bounties.
AI_TERMS = re.compile(r"\b(llms?|language models?|ai|agents?|agentic|benchmarks?|datasets?|evals?|evaluation|machine learning|ml|reinforcement learning|rl|multimodal|reasoning|frontier models?|transformers?)\b", re.I)
NOISE = re.compile(r"\b(crypto|blockchain|token sale|nft|web3|defi|smart contracts?|utxo|airdrop|solidity|ss13|minecraft|game mod)\b", re.I)
MAX_AGE_DAYS = 540   # older papers and repos are history, not calls

DATE_RX = re.compile(r"(?:deadline|due|closes?|closing|submit(?:ted)? by|until)[^.\n]{0,60}?"
                     r"((?:\d{1,2}\s+)?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}?,?\s*\d{4}|\d{4}-\d{2}-\d{2})", re.I)
GH_LABELS = ["help wanted", "good first issue", "bounty", "adapter", "task", "new task", "contribution"]


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get(url, accept="text/html", timeout=20, tries=3):
    """GET with retries: arXiv and GitHub answer 429/503 when called too fast."""
    for k in range(tries):
        st, body = _get(url, accept, timeout)
        if st not in (429, 503, 0) or k == tries - 1:
            return st, body
        time.sleep(10 * (k + 1))
    return st, body


def _get(url, accept, timeout):
    headers = {"User-Agent": UA, "Accept": accept}
    if "api.github.com" in url and os.environ.get("GITHUB_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GITHUB_TOKEN"]
    for _ in range(5):   # follow redirects by hand: older Pythons don't follow 308
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            loc = e.headers.get("Location")
            if e.code in (301, 302, 303, 307, 308) and loc:
                url = urllib.parse.urljoin(url, loc)
                continue
            return e.code, ""
        except Exception as e:  # network down, DNS, timeout: record it and move on
            return 0, str(e)
    return 310, "too many redirects"


def text_of(page):
    page = re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>", " ", page)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", page))).strip()


def load(name, default):
    p = DATA / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def save(name, obj):
    (DATA / name).write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def problem(status):
    """What a failed fetch means. Only 404/410 count as a dead link; 403/429 are blocks or rate limits."""
    if status in (404, 410):
        return "dead link"
    if status in (401, 403, 429, 999) or (isinstance(status, str) and re.search(r"SSL|EOF occurred|timed out|reset by peer", status)):
        return "not checked"   # bot protection or rate limit: try again later or with GITHUB_TOKEN
    return "unreachable"


def gh_repo(url):
    m = re.match(r"https://github\.com/([^/]+)/([^/#?]+)", url)
    return f"{m.group(1)}/{m.group(2)}" if m else None


# ------------------------------------------------------------------ watch
def watch():
    data = load("communities.json", None)
    state = load("watch.json", {"runs": [], "pages": {}, "repos": {}, "changes": []})
    changes, skipped = [], 0
    for c in data["communities"]:
        for ch in c.get("channels", []):
            url = ch["url"]
            repo = gh_repo(url)
            if repo:
                st, body = get(f"https://api.github.com/repos/{repo}", "application/vnd.github+json")
                if st != 200:
                    kind = problem(st)
                    if kind == "not checked":
                        skipped += 1
                    else:
                        changes.append({"id": c["id"], "url": url, "kind": kind, "detail": f"GitHub API returned {st}"})
                    continue
                info = json.loads(body)
                # one search per repo: GitHub ORs comma-separated label values, so this counts issues with any of them
                lab_q = ",".join(f'"{l}"' for l in GH_LABELS)
                q = urllib.parse.quote(f"repo:{repo} is:issue is:open label:{lab_q}")
                s2, b2 = get(f"https://api.github.com/search/issues?q={q}&per_page=1", "application/vnd.github+json")
                labels = {"wanted": json.loads(b2).get("total_count", 0)} if s2 == 200 else {}
                time.sleep(6.5 if not os.environ.get("GITHUB_TOKEN") else 2.1)
                rec = {"pushed_at": info.get("pushed_at"), "stars": info.get("stargazers_count"), "archived": info.get("archived"), "labels": labels, "seen": now()}
                old = state["repos"].get(repo)
                if old:
                    if rec["archived"] and not old.get("archived"):
                        changes.append({"id": c["id"], "url": url, "kind": "archived", "detail": "Repository was archived"})
                    for lab, n in labels.items():
                        if n > old.get("labels", {}).get(lab, 0):
                            changes.append({"id": c["id"], "url": url, "kind": "new issues", "detail": f"{n - old.get('labels', {}).get(lab, 0)} more open issues labelled help wanted, good first issue, bounty, adapter or task ({n} open)"})
                state["repos"][repo] = rec
                continue
            st, body = get(url)
            if st != 200:
                kind = problem(st or body)
                if kind == "not checked":
                    skipped += 1
                else:
                    changes.append({"id": c["id"], "url": url, "kind": kind, "detail": f"HTTP {st or body[:80]}"})
                continue
            txt = text_of(body)
            digest = hashlib.sha256(txt.encode()).hexdigest()[:16]
            dates = sorted({m.group(0)[:120] for m in DATE_RX.finditer(txt)})[:8]
            old = state["pages"].get(url)
            if old and old["hash"] != digest:
                new_dates = [d for d in dates if d not in old.get("dates", [])]
                changes.append({"id": c["id"], "url": url, "kind": "page changed",
                                "detail": ("New date text: " + " | ".join(new_dates)) if new_dates else "Text changed; no new date found"})
            state["pages"][url] = {"hash": digest, "dates": dates, "seen": now()}
            time.sleep(.5)
    stamp = now()
    for ch in changes:
        ch["found"] = stamp
    state["changes"] = (changes + state.get("changes", []))[:300]
    state["runs"] = ([{"at": stamp, "job": "watch", "changes": len(changes), "not_checked": skipped}] + state.get("runs", []))[:50]
    save("watch.json", state)
    print(f"watch: {len(changes)} changes, {skipped} pages not checked (blocked or rate-limited{'' if os.environ.get('GITHUB_TOKEN') else '; set GITHUB_TOKEN for GitHub'})")
    for ch in changes:
        print(f"  {ch['id']:24} {ch['kind']:13} {ch['detail'][:100]}")


# ------------------------------------------------------------------ discover
def score(text):
    t = text.lower()
    hits = [w for w in SIGNALS if w in t]
    return sum(SIGNALS[w] for w in hits), hits


def known_keys(data):
    keys = set()
    for c in data["communities"]:
        keys.add(c["name"].lower())
        for ch in c.get("channels", []):
            keys.add(ch["url"].lower().rstrip("/"))
            r = gh_repo(ch["url"])
            if r:
                keys.add(r.lower())
    return keys


def search_arxiv(q):
    url = "http://export.arxiv.org/api/query?" + urllib.parse.urlencode({"search_query": q, "sortBy": "submittedDate", "sortOrder": "descending", "max_results": 25})
    st, body = get(url, "application/atom+xml")
    if st != 200:
        return []
    ns = {"a": "http://www.w3.org/2005/Atom"}
    out = []
    for e in ET.fromstring(body).findall("a:entry", ns):
        title = re.sub(r"\s+", " ", e.findtext("a:title", "", ns)).strip()
        summ = re.sub(r"\s+", " ", e.findtext("a:summary", "", ns)).strip()
        out.append({"source": "arXiv", "title": title, "url": e.findtext("a:id", "", ns).replace("http://", "https://"),
                    "date": e.findtext("a:published", "", ns)[:10], "text": summ[:600]})
    return out


def search_github(q, kind):
    url = f"https://api.github.com/search/{kind}?" + urllib.parse.urlencode({"q": q, "sort": "updated", "order": "desc", "per_page": 20})
    st, body = get(url, "application/vnd.github+json")
    if st != 200:
        return []
    out = []
    for it in json.loads(body).get("items", []):
        if kind == "repositories":
            out.append({"source": "GitHub repo", "title": it["full_name"], "url": it["html_url"], "date": (it.get("pushed_at") or "")[:10],
                        "text": (it.get("description") or "")[:600], "stars": it.get("stargazers_count")})
        else:
            repo = it["repository_url"].split("/repos/")[-1]
            out.append({"source": "GitHub issue", "title": f"{repo}: {it['title']}", "url": it["html_url"], "date": (it.get("updated_at") or "")[:10],
                        "text": (it.get("body") or "")[:600], "repo": repo})
    return out


def search_hf(q):
    st, body = get("https://huggingface.co/api/datasets?" + urllib.parse.urlencode({"search": q, "sort": "lastModified", "direction": -1, "limit": 20}), "application/json")
    if st != 200:
        return []
    return [{"source": "Hugging Face dataset", "title": d["id"], "url": f"https://huggingface.co/datasets/{d['id']}", "date": (d.get("lastModified") or "")[:10], "text": " ".join(d.get("tags", []))[:400]}
            for d in json.loads(body)]


def discover():
    data = load("communities.json", None)
    old = load("leads.json", {"runs": [], "leads": []})
    seen = {l["url"]: l for l in old["leads"]}
    known = known_keys(data)
    found, per = [], {}
    for q in QUERIES["arxiv"]:
        got = search_arxiv(q); per["arXiv"] = per.get("arXiv", 0) + len(got)
        found += [dict(r, query=q) for r in got]
        time.sleep(3)  # arXiv asks for 3 s between calls
    pause = .5 if os.environ.get("GITHUB_TOKEN") else 6.5
    for q in QUERIES["github_repos"]:
        found += [dict(r, query=q) for r in search_github(q, "repositories")]
        time.sleep(pause)
    for q in QUERIES["github_issues"]:
        found += [dict(r, query=q) for r in search_github(q, "issues")]
        time.sleep(pause)
    for q in QUERIES["hf_datasets"]:
        found += [dict(r, query=q) for r in search_hf(q)]
    stamp, added = now(), 0
    for r in found:
        key = r["url"].lower().rstrip("/")
        if key in known or (r.get("repo") or "").lower() in known or r["title"].lower() in known:
            continue
        blob = r["title"] + " " + r.get("text", "")
        if not AI_TERMS.search(blob) or NOISE.search(blob):
            continue
        if r.get("date") and (datetime.now(timezone.utc) - datetime.fromisoformat(r["date"]).replace(tzinfo=timezone.utc)).days > MAX_AGE_DAYS:
            continue
        s, hits = score(blob)
        if s < 3:
            continue
        if r["url"] in seen:
            seen[r["url"]]["last_seen"] = stamp
            continue
        seen[r["url"]] = {**r, "score": s, "signals": hits, "first_seen": stamp, "last_seen": stamp, "state": "new"}
        added += 1
    # drop leads that have since been listed (by link, repo, or a listed name appearing in the title)
    names = [c["name"].lower() for c in data["communities"] if len(c["name"]) > 6]
    for u in list(seen):
        l = seen[u]
        if u.lower().rstrip("/") in known or (l.get("repo") or "").lower() in known or any(n in l["title"].lower() for n in names):
            del seen[u]
    leads = sorted(seen.values(), key=lambda l: (l["state"] != "new", -l["score"], l.get("date", "")), reverse=False)[:400]
    old["runs"] = ([{"at": stamp, "job": "discover", "results": len(found), "new_leads": added}] + old.get("runs", []))[:50]
    save("leads.json", {"runs": old["runs"], "leads": leads})
    for r in found:
        per[r["source"]] = per.get(r["source"], 0) + (0 if r["source"] == "arXiv" else 1)
    print(f"discover: {len(found)} results ({', '.join(f'{k} {v}' for k, v in per.items())}), {added} new leads, {len(leads)} kept")
    if not per.get("arXiv"):
        print("  warning: arXiv returned nothing; it may be rate-limiting. Run again in a few minutes.")


if __name__ == "__main__":
    job = sys.argv[1] if len(sys.argv) > 1 else "all"
    if job in ("watch", "all"):
        watch()
    if job in ("discover", "all"):
        discover()
