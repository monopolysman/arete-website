"""Build one personal page per broker: /alex/, /ahmad/, /ramy/, /sasha/ ...

Run from the repository root:  python3 tools/build_people.py
Sources (one place to edit each thing):
  - index.html  team section: name, role, bio paragraphs, portrait (team/<slug>.jpg)
  - index.html  JSON-LD Person entries: languages, areas, sameAs
  - agents.json brokers: email, telephone, WhatsApp
  - property.html: shared <head> styles, masthead and footer, so every page looks the same
The listings on each page are drawn live by /people.js from listings.json and agents.json.
To add a new broker: add their team card to index.html (photo at team/<slug>.jpg) and an entry
in agents.json "brokers" under the same slug, then run this script.
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://www.areteandco.com"
os.chdir(ROOT)

index = open("index.html", encoding="utf-8").read()
prop = open("property.html", encoding="utf-8").read()
agents = json.load(open("agents.json", encoding="utf-8"))["brokers"]

ld = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', index, re.S).group(1))
persons = {p["name"]: p for p in ld["@graph"] if p.get("@type") == "Person"}

team = re.search(r'<div class="team">(.*?)\n  </div>\n</section>', index, re.S).group(1)
cards = re.findall(r'<article class="person">(.*?)</article>', team, re.S)

styles = "".join(re.findall(r"<style>.*?</style>", prop, re.S)[:1])  # the site stylesheet only
fonts_head = prop.split("<style>")[0]
mast = re.search(r'<header class="mast">.*?</header>', prop, re.S).group(0)
foot = re.search(r"<footer>.*?</footer>", prop, re.S).group(0)
csp = re.search(r'<meta http-equiv="Content-Security-Policy"[^>]*>', prop).group(0)

LANG = {"Persian": "Farsi"}

PAGE_CSS = """<style>
[hidden]{display:none!important}
.mp-hero{background:var(--bur);color:var(--cream)}
.mp-hero .wrap{display:grid;grid-template-columns:minmax(0,380px) minmax(0,1fr);gap:clamp(28px,5vw,72px);align-items:end;padding-block:clamp(40px,6vw,88px)}
.mp-ph{aspect-ratio:4/5;background:var(--bur-2);overflow:hidden;border:1px solid var(--hair)}
.mp-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;filter:grayscale(1) contrast(1.02);display:block}
.mp-back{display:inline-block;font-size:13.5px;color:var(--stone);text-decoration:none;margin-bottom:26px;letter-spacing:.02em}.mp-back:hover{color:var(--cream)}
.mp-hero .kicker{color:var(--stone)}
.mp-hero h1{font-size:clamp(46px,6.6vw,92px);font-weight:300;line-height:.98;letter-spacing:-.01em}
.mp-role{margin-top:14px;font-size:18px;color:var(--stone)}
.mp-langs{margin-top:22px;font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:var(--stone)}
.mp-hero .motif{margin-top:26px}
.mp-hero .btns{margin-top:28px}
@media(max-width:820px){.mp-hero .wrap{grid-template-columns:minmax(0,1fr)}.mp-ph{max-width:340px}}
.mp-about{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:clamp(28px,5vw,72px);align-items:start}
@media(max-width:860px){.mp-about{grid-template-columns:minmax(0,1fr)}}
.mp-bio p{font-size:19px;line-height:1.75;max-width:62ch}.mp-bio p+p{margin-top:18px}
.mp-bio h2{font-size:clamp(34px,4vw,52px);font-weight:400;color:var(--bur);margin-bottom:22px}
.mp-direct{background:var(--paper);padding:28px 30px;border-top:1px solid var(--teal);box-shadow:0 1px 2px rgba(64,28,34,.04),0 12px 32px rgba(64,28,34,.05);display:grid;gap:18px}
.mp-direct div{display:grid;gap:2px}.mp-direct span{font-size:13.5px;color:var(--muted)}
.mp-direct a{font-family:var(--serif);font-size:23px;text-decoration:none;color:var(--ink);overflow-wrap:anywhere}.mp-direct a:hover{color:var(--bur)}
.mp-direct address{font-style:normal;font-size:15px;color:var(--muted);border-top:1px solid var(--rule);padding-top:16px}
.mg-head{display:flex;gap:16px 24px;align-items:end;justify-content:space-between;flex-wrap:wrap;margin-bottom:26px}
.mg-head h2{font-size:clamp(34px,4.4vw,56px);font-weight:400;color:var(--bur)}
.mg-head p{color:var(--muted);font-size:15px}
.ls-open{text-decoration:none}
.mg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:24px}
.tabs button span{margin-left:8px;opacity:.7;font-feature-settings:"tnum"}
.mg-empty{background:var(--tint);padding:clamp(26px,4vw,44px);max-width:760px}
.mg-empty p{font-size:18px}.mg-empty p+p{margin-top:12px;font-size:16px;color:var(--muted)}
.mg-empty a{color:var(--teal)}
.wa{background:#1f6f43!important;color:#fff!important}
.mp-soc{display:flex;gap:16px;align-items:center}
.mp-soc a{display:inline-flex;align-items:center;gap:8px;font-family:var(--sans,inherit)!important;font-size:16px!important;color:var(--bur)!important}
.mp-soc a:hover{color:var(--teal)!important}
.mp-soc svg{width:22px;height:22px;flex:none}
</style>"""

LI_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="currentColor"/><rect x="6.2" y="9.6" width="2.6" height="8" fill="#fff"/><circle cx="7.5" cy="6.9" r="1.55" fill="#fff"/><path d="M10.9 9.6h2.5v1.15c.42-.72 1.36-1.35 2.72-1.35 2.3 0 2.88 1.5 2.88 3.5v4.7h-2.6v-4.2c0-1.05-.2-1.85-1.25-1.85-1.1 0-1.65.75-1.65 1.95v4.1h-2.6z" fill="#fff"/></svg>'
IG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/></svg>'



def strip(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def build(card):
    slug = re.search(r'data-photo="team/([a-z0-9-]+)\.jpg"', card).group(1)
    name = strip(re.search(r"<h3>(.*?)</h3>", card).group(1))
    role = strip(re.search(r'<span class="role">(.*?)</span>', card).group(1))
    paras = re.findall(r"<p>(.*?)</p>", card, re.S)  # kept as written in index.html
    award = (re.search(r'<div class="awards">.*?</div>', card) or [""])[0]  # badges kept as written in index.html
    first = name.split()[0]
    b = agents.get(slug, {})
    p = persons.get(name, {})
    langs = [LANG.get(l, l) for l in p.get("knowsLanguage", [])]
    email, tel, tel_show, wa = b.get("email", ""), b.get("tel", ""), b.get("telShow", ""), b.get("wa", "")
    linkedin, instagram, homes = b.get("linkedin", ""), b.get("instagram", ""), b.get("homes", True)
    url = f"{SITE}/{slug}/"
    desc = strip(paras[0]) if paras else f"{name}, {role}, Arete & Co."
    if len(desc) > 158:
        desc = desc[:155].rsplit(" ", 1)[0] + "…"
    e = html.escape

    btns = []
    if email:
        btns.append(f'<a class="btn light" data-ping="email" href="mailto:{e(email)}?subject={e("Enquiry for " + first)}">Email {e(first)}</a>')
    if wa:
        btns.append(f'<a class="btn wa" data-ping="whatsapp" href="https://wa.me/{e(wa)}?text={e("Hello " + first + ", I found you on the Arete & Co website.")}" target="_blank" rel="noopener">WhatsApp</a>')
    if tel:
        btns.append(f'<a class="btn ghost" data-ping="call" href="tel:{e(tel)}">Call {e(tel_show)}</a>')

    direct = []
    if email:
        direct.append(f'<div><span>Email</span><a data-ping="email" href="mailto:{e(email)}">{e(email)}</a></div>')
    if tel:
        direct.append(f'<div><span>Telephone</span><a data-ping="call" href="tel:{e(tel)}">{e(tel_show)}</a></div>')
    if wa:
        direct.append(f'<div><span>WhatsApp</span><a data-ping="whatsapp" href="https://wa.me/{e(wa)}" target="_blank" rel="noopener">Message {e(first)}</a></div>')
    soc = []
    if linkedin:
        soc.append(f'<a data-ping="linkedin" href="{e(linkedin)}" target="_blank" rel="noopener" aria-label="{e(first)} on LinkedIn">{LI_SVG}LinkedIn</a>')
    if instagram:
        soc.append(f'<a data-ping="instagram" href="{e(instagram)}" target="_blank" rel="noopener" aria-label="{e(first)} on Instagram">{IG_SVG}Instagram</a>')
    if soc:
        direct.append(f'<div class="mp-soc">{"".join(soc)}</div>')

    person_ld = dict(p) if p else {"@type": "Person", "name": name, "jobTitle": role}
    person_ld.update({"@context": "https://schema.org", "url": url, "image": f"{SITE}/team/{slug}.jpg",
                      "worksFor": {"@type": "RealEstateAgent", "name": "Arete & Co", "url": SITE + "/"}})
    if email:
        person_ld["email"] = email
    same = [u for u in (linkedin, instagram) if u]
    if same:
        person_ld["sameAs"] = sorted(set(person_ld.get("sameAs", []) + same))
    if tel:
        person_ld["telephone"] = tel
    person_ld.pop("@id", None)

    homes_html = f"""<section class="s" id="homes" aria-labelledby="h-homes">
  <div class="mg-head"><div><span class="kicker">Currently offering</span><h2 id="h-homes">Homes {e(first)} is marketing</h2></div><p id="mg-count"></p></div>
  <div class="tabs" id="mg-tabs" hidden><button type="button" data-kind="sale" aria-pressed="true">For sale<span></span></button><button type="button" data-kind="let" aria-pressed="false">To let<span></span></button></div>
  <div class="mg-grid" id="mg-grid" aria-live="polite"></div>
  <div class="mg-empty" id="mg-empty" hidden><p>{e(first)} has no homes on the open market just now.</p><p>Much of what we handle is never advertised. Ask {e(first)} about a private search, or see our <a href="/#private-collection">Private Collection</a> and <a href="/#listings">all homes for sale and to let</a>.</p></div>
</section>""" if homes else ""

    page = f"""{fonts_head.replace('<title>Property | Arete &amp; Co</title>', f'<title>{e(name)} | {e(role)} | Arete &amp; Co</title>').replace('<meta name="description" content="A home currently offered by Arete &amp; Co.">', f'<meta name="description" content="{e(desc)}">')}{styles}{PAGE_CSS}
<link rel="canonical" href="{url}">
<meta property="og:type" content="profile">
<meta property="og:title" content="{e(name)}, {e(role)} | Arete &amp; Co">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/team/{slug}.jpg">
<script type="application/ld+json">{json.dumps(person_ld, ensure_ascii=False)}</script>
<script defer src="/analytics.js"></script>
<link rel="stylesheet" href="/type.css?v=2">
</head>
<body data-broker="{slug}" data-first="{e(first)}" data-name="{e(name)}">
{mast}
<main>
<section class="mp-hero" aria-labelledby="h-name"><div class="wrap">
  <div class="mp-ph"><img src="/team/{slug}.jpg" alt="{e(name)}" width="800" height="1000"></div>
  <div>
    <a class="mp-back" href="/#team">← The team</a>
    <span class="kicker">Arete &amp; Co</span>
    <h1 id="h-name">{e(name)}</h1>
    <p class="mp-role">{e(role)}</p>
    {f'<p class="mp-langs">{" · ".join(e(l) for l in langs)}</p>' if langs else ''}
    <div class="motif" aria-hidden="true"><i></i><b></b><i></i></div>
    <div class="btns">{"".join(btns)}</div>
  </div>
</div></section>

<div class="wrap">
<section class="s" aria-labelledby="h-about"><div class="mp-about">
  <div class="mp-bio"><span class="kicker">About</span><h2 id="h-about">{e(first)}, personally</h2>
    {"".join(f"<p>{x}</p>" for x in paras)}{award}
  </div>
  <aside class="mp-direct" aria-label="Contact {e(first)}">
    {"".join(direct)}
    <address>Arete &amp; Co<br>Office 3, 51 South Audley Street<br>Mayfair, London W1K 2AA</address>
  </aside>
</div></section>

{homes_html}

<section class="s" id="enquire" aria-labelledby="h-enq">
  <div class="enq">
    <div><span class="kicker">Enquire</span><h2 id="h-enq" style="font-size:clamp(34px,4vw,52px);font-weight:400;color:var(--bur)">Write to {e(first)}</h2>
      <p style="color:var(--muted);margin-top:16px;max-width:44ch">Your message goes straight to {e(first)}, who will reply to you personally.</p></div>
    <form id="mg-form" novalidate>
      <div class="row2"><label>Your name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label></div>
      <div class="row2"><label>Telephone (optional)<input name="tel" type="tel" autocomplete="tel"></label>
        <label>I'm interested in<select name="topic"><option>Buying a property</option><option>Selling a property</option><option>Renting a home</option><option>Letting a property</option><option>Asset management</option><option>Yachting</option><option>Aviation</option><option>Something else</option></select></label></div>
      <input name="company" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
      <label>Your message<textarea name="msg" placeholder="Area, budget, timing, or anything else that helps"></textarea></label>
      <p class="formnote" id="mg-status" role="status">Recorded in our client system so we can reply. See our <a href="/legal.html#privacy">privacy notice</a>.</p>
      <div class="btns" style="margin-top:4px"><button class="btn dark" type="submit">Send to {e(first)}</button></div>
    </form>
  </div>
</section>
</div>
</main>
{foot}
<script>{{const m=document.querySelector(".menu"),n=document.getElementById("nav");if(m&&n)m.addEventListener("click",()=>{{const o=n.classList.toggle("open");m.setAttribute("aria-expanded",o)}});}}</script>
<script src="/photos.js?v=2"></script>
<script src="/people.js?v=4"></script>
</body>
</html>
"""
    os.makedirs(slug, exist_ok=True)
    open(os.path.join(slug, "index.html"), "w", encoding="utf-8").write(page)
    return slug, name


if __name__ == "__main__":
    built = [build(c) for c in cards]
    for s, n in built:
        print(f"/{s}/  {n}")
