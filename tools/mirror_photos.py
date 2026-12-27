"""Keep our own copy of every listing photo and floorplan, so the website (and Monopolis, which reads
listings.json) never shows a picture straight from Rex or anyone else's server.
Run from anywhere: python3 tools/mirror_photos.py   (GitHub runs it on every listings change and every day)

How it works
- Add or update homes in listings.json with the normal Rex (or landlord) photo links.
- This script moves those links into photo-sources.json, downloads each one once into /photos/homes/<id>/,
  and puts the links to OUR copies in listings.json.
- If a source is down, homes keep the copies we already hold. A home with no copies yet shows our stand-in
  photos (STANDIN) or the "Photographs available on request" panel, and is retried on the next run.
- Copies are never deleted here, so an outage or an empty feed cannot remove a picture."""
import hashlib, io, json, os, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = "https://www.areteandco.com"
PANEL = SITE + "/photos/on-request.svg"
HOSTS = ("uk-crm.cdns.rexsoftware.com", "rl-assets-prod.azureedge.net")  # the only places we copy from
MAX_BYTES, WIDTH, QUALITY = 25_000_000, 1600, 82
STANDIN = {**dict.fromkeys(("858445", "859791"), ("bayswater-road", 5)), **dict.fromkeys(("862831", "861598", "859591"), ("allen-street", 5)),
           "858474": ("west-heath-road", 6), "858475": ("queens-gate", 6), "858473": ("wilderton-road", 5), "858472": ("clarges-street", 3),
           "858471": ("waterfront-drive", 4), **dict.fromkeys(("858447", "859682"), ("hans-crescent", 4))}

def ours(u): return u.startswith(("/", SITE + "/"))
def path(hid, url, plan): return f"photos/homes/{hid}/{'plan-' if plan else ''}{hashlib.sha1(url.encode()).hexdigest()[:12]}.jpg"

def fetch(job):
    hid, url, plan = job
    p = path(hid, url, plan)
    if os.path.exists(p): return "held"
    try:
        u = urllib.parse.urlsplit(url)
        if u.scheme != "https" or u.hostname not in HOSTS: raise ValueError("host not allowed: " + str(u.hostname))
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Arete & Co website"}), timeout=40) as r: data = r.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES: raise ValueError("file too large")
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
        if im.mode in ("RGBA", "LA", "P"):
            im = im.convert("RGBA"); bg = Image.new("RGB", im.size, "white"); bg.paste(im, mask=im.split()[3]); im = bg
        im = im.convert("RGB"); im.thumbnail((WIDTH, WIDTH * 2))
        os.makedirs(os.path.dirname(p), exist_ok=True)
        im.save(p + ".tmp", "JPEG", quality=QUALITY, optimize=True, progressive=True)  # re-saving also drops camera and location data
        os.replace(p + ".tmp", p)
        return "new"
    except Exception as e:
        return f"failed {type(e).__name__}: {e}"[:120]

def main():
    L = json.load(open("listings.json", encoding="utf-8"))
    S = json.load(open("photo-sources.json", encoding="utf-8")) if os.path.exists("photo-sources.json") else {}
    if not isinstance(L, list) or not L: sys.exit("listings.json is empty: nothing changed")
    for h in L:
        s = S.setdefault(str(h["id"]), {})
        for k in ("images", "floorplans"):
            remote = [u for u in h.get(k) or [] if not ours(u)]
            if remote: s[k] = remote  # new or changed links from Rex or the landlord
        if h.get("imageAlts") and s.get("images"): s["imageAlts"] = h["imageAlts"]
    live = {str(h["id"]) for h in L}
    jobs = [(i, u, k == "floorplans") for i in live for k in ("images", "floorplans") for u in S[i].get(k, [])]
    with ThreadPoolExecutor(8) as ex: res = dict(zip(jobs, ex.map(fetch, jobs)))
    for h in L:
        i = str(h["id"]); s = S[i]
        if s.get("images"):
            got = [n for n, u in enumerate(s["images"]) if os.path.exists(path(i, u, False))]
            stand = [f"{SITE}/photos/{STANDIN[i][0]}/{n}.jpg" for n in range(1, STANDIN[i][1] + 1)] if i in STANDIN else []
            h["images"] = [f"{SITE}/{path(i, s['images'][n], False)}" for n in got] or stand or [PANEL]
            if s.get("imageAlts"): h["imageAlts"] = [s["imageAlts"][n] for n in got if n < len(s["imageAlts"])]
        if s.get("floorplans"):
            h["floorplans"] = [f"{SITE}/{path(i, u, True)}" for u in s["floorplans"] if os.path.exists(path(i, u, True))]
        h["images"] = [SITE + u if u.startswith("/") else u for u in h["images"]]
    bad = [u for h in L for u in h["images"] + (h.get("floorplans") or []) if not ours(u) or not os.path.exists(u.replace(SITE + "/", ""))]
    if bad: sys.exit("Stopped, nothing saved. Links without a copy of our own: " + ", ".join(bad[:5]))
    for f, d in (("listings.json", L), ("photo-sources.json", {k: v for k, v in S.items() if v})):
        json.dump(d, open(f + ".tmp", "w", encoding="utf-8"), ensure_ascii=False, indent=1); open(f + ".tmp", "a").write("\n"); os.replace(f + ".tmp", f)
    c = lambda w: sum(r.startswith(w) for r in res.values())
    print(f"{len(L)} homes. Copies held: {c('held')}, newly saved: {c('new')}, not available yet: {c('failed')}")
    for r in sorted({r for r in res.values() if r.startswith("failed")})[:6]: print(" ", r)

if __name__ == "__main__": main()
