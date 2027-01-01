"""Build landlords.html, valuation.html, join.html, areas.html, aviation.html, sitemap.xml and robots.txt.
Run from the repository root: python3 tools/build_pages.py
Styles, masthead and footer come from index.html, so every page looks the same."""
import html, json, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = "https://www.areteandco.com/"
ix = open("index.html", encoding="utf-8").read()
css = re.search(r"<style>.*?</style>", ix, re.S).group(0)
csp = re.search(r'<meta http-equiv="Content-Security-Policy"[^>]*>', ix).group(0)
icons = "\n".join(re.findall(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>', ix))
home = lambda h: re.sub(r'href="#', 'href="./#', h)
mast = home(re.search(r'<header class="mast">.*?</header>', ix, re.S).group(0)).replace('href="./#top"', 'href="./"')
foot = home(re.search(r"<footer>.*?</footer>", ix, re.S).group(0))
EXTRA = """<style>
[hidden]{display:none!important}
.ph{background:var(--bur);color:var(--cream)}.ph .wrap{padding-block:clamp(56px,8vw,104px) clamp(44px,6vw,76px)}
.ph .kicker{color:var(--stone)}.ph h1{font-size:clamp(42px,6vw,78px);font-weight:300;line-height:1.02;max-width:17ch}
.ph p{color:var(--stone);max-width:56ch;font-size:18px;margin-top:22px}
.vf{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(28px,5vw,72px);align-items:start}@media(max-width:860px){.vf{grid-template-columns:minmax(0,1fr)}}
.vf form{display:grid;gap:14px;background:var(--paper);padding:clamp(22px,3vw,36px);box-shadow:0 1px 2px rgba(64,27,34,.04),0 10px 30px rgba(64,27,34,.05)}
.steps{margin:0;padding:0;list-style:none;counter-reset:m;display:grid;gap:22px}.steps li{counter-increment:m;display:grid;grid-template-columns:2.4em minmax(0,1fr);gap:8px}
.steps li::before{content:counter(m);font-family:var(--serif);font-size:30px;line-height:1.1;color:var(--teal)}.steps b{display:block;font-family:var(--serif);font-size:23px;font-weight:600;line-height:1.25}.steps span{color:var(--muted);font-size:16px}
.ft{width:100%;border-collapse:collapse}.ft th,.ft td{text-align:left;vertical-align:top;padding:18px 18px 18px 0;border-bottom:1px solid var(--rule)}.ft thead th{font-size:14px;font-weight:400;color:var(--muted)}
.ft tbody th{font-family:var(--serif);font-size:23px;font-weight:600;line-height:1.2}.ft small{display:block;font:300 15px/1.6 var(--sans);color:var(--muted);margin-top:4px;max-width:56ch}.ft td{white-space:nowrap;font-weight:500}
.ft td small{white-space:nowrap}@media(max-width:560px){.ft th,.ft td{padding-right:10px}.ft tbody th{font-size:20px}}
.area{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:14px clamp(28px,5vw,72px);padding:36px 0;border-top:1px solid var(--rule)}@media(max-width:820px){.area{grid-template-columns:minmax(0,1fr)}}
.area h2{font-size:clamp(32px,3.8vw,46px);font-weight:400;color:var(--bur)}.area .pc{color:var(--muted);font-size:15px;margin-top:6px}.area p+p{margin-top:12px}.area .rec{color:var(--muted);font-size:15.5px}
.area a{color:var(--bur);text-decoration-color:var(--teal);text-underline-offset:4px}
</style>"""

FORM_END = """<input name="company" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
<p class="formnote" role="status">Your details come straight to us and are recorded in our client system so we can reply. See our <a href="legal.html#privacy">privacy notice</a>.</p>
<div class="btns" style="margin-top:4px"><button class="btn dark" type="submit">%s</button></div></form>"""
WHO = """<div class="row2"><label>Your name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label></div>"""

def head(k, h, p): return f'<div class="head"><div><span class="kicker">{k}</span><h2>{h}</h2></div><p>{p}</p></div>'
def arts(cls, items): return f'<div class="{cls}">' + "".join(f"<article><h3>{a}</h3><p>{b}</p></article>" for a, b in items) + "</div>"

LANDLORD = f"""<section class="ph"><div class="wrap"><span class="kicker">For landlords</span><h1>Let your home with care</h1>
<p>We find and check the tenant, look after the paperwork and collect the rent. You can also ask us to manage the home day to day.</p>
<div class="btns"><a class="btn light" href="#start">Talk about your property</a><a class="btn ghost" href="valuation.html">Request a rental valuation</a></div></div></section>
<div class="wrap">
<section class="s">{head("Our services","Two ways to work with us","Fees are a share of the rent for the tenancy and any renewal. Extra services are priced and agreed with you first.")}
<table class="ft"><thead><tr><th>Service</th><th>Fee</th></tr></thead><tbody>
<tr><th>Letting and rent collection<small>Marketing, viewings and negotiation. References and Right to Rent checks. Tenancy agreement, deposit registration and rent collection.</small></th><td>11% plus VAT<small>13.2% including VAT</small></td></tr>
<tr><th>Letting and full management<small>Everything above, plus repairs and maintenance, emergencies, two property visits a year, check-out arrangements and deposit negotiations.</small></th><td>17% plus VAT<small>20.4% including VAT</small></td></tr>
<tr><th>Full management, tenancies up to six months<small>The full management service for shorter lets.</small></th><td>25% plus VAT<small>30% including VAT</small></td></tr></tbody></table>
<p class="note">Inventory, check-in, safety certificates, licence applications and works of £5,000 or more are charged separately. See <a href="legal.html">fees and regulation</a>.</p></section>
<section class="s">{head("How it works","From first visit to first rent","You deal with one adviser throughout, and approve the tenant before anything is signed.")}
<ol class="steps"><li><div><b>We visit and advise</b><span>You get our view of the likely rent, the right tenant and any work worth doing first.</span></div></li>
<li><div><b>We prepare the home</b><span>We arrange photography and a floorplan, and check which certificates and licences you need.</span></div></li>
<li><div><b>We market it</b><span>Your home goes on Rightmove, Zoopla and our website, or is offered privately if you prefer.</span></div></li>
<li><div><b>We check the tenant</b><span>We take references and carry out Right to Rent checks, then send you the results.</span></div></li>
<li><div><b>We look after the tenancy</b><span>We register the deposit and collect the rent. With full management, we also handle repairs and visits.</span></div></li></ol></section>
<section class="s">{head("Your obligations","The rules, kept in order","Letting rules in England changed under the Renters' Rights Act. We tell you what applies to your home.")}
{arts("am",[("Safety","Annual gas check, electrical report at least every five years, and smoke and carbon monoxide alarms."),("Energy","A valid Energy Performance Certificate that meets the legal minimum."),("Licensing","Property and shared-house licences where the council requires them."),("Deposit","Protected in a government-approved scheme within 30 days."),("Rent increases","No more than once a year for assured tenancies, using the statutory notice."),("Living abroad","We can explain the non-resident landlord scheme, and file returns for an agreed fee.")])}</section>
<section class="s" id="start"><div class="vf"><div><span class="kicker">Start here</span><h2 style="font-size:clamp(34px,4.2vw,52px);font-weight:400;color:var(--bur)">Tell us about your property</h2><p style="color:var(--muted);margin-top:16px">Prefer to talk? Call <a href="tel:+447703624175">+44 7703 624175</a>.</p></div>
<form data-enquiry="Landlord page enquiry" data-topic="Letting a property" novalidate>{WHO}
<div class="row2"><label>Telephone (optional)<input name="tel" type="tel" autocomplete="tel"></label><label>Postcode<input name="pc" data-label="Postcode" autocomplete="postal-code"></label></div>
<label>Service<select name="svc" data-label="Service"><option>Not sure yet</option><option>Letting and rent collection</option><option>Letting and full management</option><option>Short let</option></select></label>
<label>Anything else (optional)<textarea name="msg" data-label="Message" placeholder="Bedrooms, when it is available, or any questions"></textarea></label>{FORM_END % "Send enquiry"}</div></section></div>"""

VAL = f"""<section class="ph"><div class="wrap"><span class="kicker">Valuations</span><h1>What is your home worth?</h1>
<p>Tell us a little about it. A senior broker will reply personally and arrange a visit, whether you are thinking of selling or letting.</p></div></section>
<div class="wrap"><section class="s"><div class="vf"><div><span class="kicker">What happens next</span>
<ol class="steps"><li><div><b>We call you</b><span>A short conversation about your home, your timing and your plans.</span></div></li>
<li><div><b>We visit</b><span>We see the home in person, because condition, light and outlook all affect the price.</span></div></li>
<li><div><b>You receive our advice</b><span>Our suggested price or rent, the evidence behind it and how we would market the home.</span></div></li></ol>
<p class="note" style="margin-top:28px">There is no obligation to instruct us. We keep what you tell us confidential.</p></div>
<form data-enquiry="Valuation request" data-topic="Selling a property" novalidate>
<div class="row2"><label>I am thinking of<select name="purpose" data-label="Thinking of"><option>Selling</option><option>Letting</option></select></label><label>When<select name="when" data-label="When"><option>As soon as possible</option><option>Within three months</option><option>Later</option><option>Just curious</option></select></label></div>
<div class="row2"><label>Property address<input name="addr" data-label="Address" autocomplete="street-address"></label><label>Postcode<input name="pc" data-label="Postcode" autocomplete="postal-code"></label></div>
<div class="row2"><label>Type<select name="kind" data-label="Type"><option>Flat</option><option>House</option><option>Penthouse</option><option>Mews house</option><option>Other</option></select></label><label>Bedrooms<select name="beds" data-label="Bedrooms"><option>Studio</option><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6 or more</option></select></label></div>
{WHO}<label>Telephone (optional)<input name="tel" type="tel" autocomplete="tel"></label>{FORM_END % "Request a valuation"}</div></section></div>"""

JOIN = f"""<section class="ph"><div class="wrap"><span class="kicker">For brokers</span><h1>Run your own business, with a firm behind you</h1>
<p>Experienced, self-employed brokers join Arete &amp; Co as Members. You keep your clients and your independence. We provide the name, the systems and the support.</p>
<div class="btns"><a class="btn light" href="#apply">Apply in confidence</a></div></div></section>
<div class="wrap"><section class="s">{head("What is included","Everything behind the deal","So you can spend your time with clients.")}
{arts("am",[("Brand and marketing","Your profile on our website, photography, floorplans, listing packs, and social media and press support."),("Portals","Your approved listings on Rightmove and Zoopla, and access to LonRes."),("Technology","Our CRM, electronic signatures, an Arete &amp; Co email address and AI tools."),("Support","Terms of business, invoicing, fee collection and help with client checks."),("Members' Portal","Your viewings, listing figures and opportunities in one place."),("The club","Our Mayfair office, events, trusted suppliers and guidance from the founder.")])}</section>
<section class="s">{head("How to join","From first conversation to first listing","We share our terms with you privately, once we have spoken.")}
<ol class="steps"><li><div><b>Tell us about yourself</b><span>Use the short form below. It goes straight to Alex Evagora, our founder.</span></div></li>
<li><div><b>We meet</b><span>A private conversation about your clients, your plans and what you need from a firm.</span></div></li>
<li><div><b>You see the full terms</b><span>Take your time, and ask us anything.</span></div></li>
<li><div><b>You go live</b><span>We set up your email, website profile and systems, and introduce you to the team.</span></div></li></ol></section>
<section class="s" id="apply"><div class="vf"><div><span class="kicker">Apply</span><h2 style="font-size:clamp(34px,4.2vw,52px);font-weight:400;color:var(--bur)">Let's talk, in confidence</h2><p style="color:var(--muted);margin-top:16px">We will not contact your current firm.</p><p style="color:var(--muted);margin-top:12px">You can also write to <a href="mailto:ae@areteandco.com">ae@areteandco.com</a>.</p></div>
<form data-enquiry="Broker application" data-topic="Membership (brokers)" novalidate>{WHO}
<div class="row2"><label>Telephone (optional)<input name="tel" type="tel" autocomplete="tel"></label><label>I work in<select name="field" data-label="Works in"><option>Property sales</option><option>Property lettings</option><option>Sales and lettings</option><option>Yachting</option><option>Aviation</option></select></label></div>
<div class="row2"><label>Years of experience<select name="yrs" data-label="Experience"><option>Under 2</option><option>2 to 5</option><option>5 to 10</option><option>Over 10</option></select></label><label>LinkedIn (optional)<input name="li" data-label="LinkedIn"></label></div>
<label>About you (optional)<textarea name="msg" data-label="Message" placeholder="The areas you cover and what you are looking for"></textarea></label>{FORM_END % "Send application"}</div></section></div>"""

AREAS = [("mayfair","Mayfair","W1","Georgian squares, grand mansion blocks and new apartments between Hyde Park and Regent Street. Much of the area belongs to the Grosvenor Estate, so many homes are leasehold.","Bond Street and Green Park stations are close by, with Hyde Park to the west and Green Park to the south. Our office is on South Audley Street.","South Audley Street, sold for £8,500,000. A Mayfair penthouse, let at £45,000 a week."),
("knightsbridge","Knightsbridge","SW1X, SW3 and SW7","Garden squares and red-brick mansion flats, alongside modern buildings with concierge and security. Hyde Park is on the doorstep.","Harrods, Harvey Nichols and Sloane Street are within a short walk. Knightsbridge station is on the Piccadilly line.","Ennismore Gardens, sold for £5,600,000. One Hyde Park, let at £15,000 a week."),
("belgravia","Belgravia","SW1W and SW1X","White stucco terraces around Belgrave, Eaton and Chester Squares, with quiet mews behind. Many homes sit on the Grosvenor Estate.","Elizabeth Street and Motcomb Street have the local shops and restaurants. Sloane Square and Victoria stations are nearby.","Eaton Terrace, sold for £18,000,000."),
("chelsea","Chelsea","SW3 and SW10","Red-brick mansion flats, period houses and riverside homes, from Sloane Square to the Thames. The Cadogan Estate owns much of the eastern side.","The King's Road runs through the middle, with the Saatchi Gallery and the Chelsea Physic Garden close by.","Rose Square, let at £45,000 a week. Cadogan Gardens, let at £16,000 a week."),
("notting-hill-holland-park","Notting Hill and Holland Park","W11 and W14","Stucco villas and tall terraces, many of them backing onto shared gardens. Holland Park has some of the area's larger houses.","Portobello Road and Westbourne Grove are the centre of local life. Holland Park itself has woodland and the Kyoto Garden.","Elgin Crescent, sold for £10,500,000. Ilchester Place, let at £16,000 a week."),
("marylebone-st-johns-wood","Marylebone and St John's Wood","W1 and NW8","Georgian townhouses and mansion flats in Marylebone, then larger villas and portered blocks in St John's Wood. Regent's Park lies between them.","Marylebone High Street is known for its independent shops. St John's Wood has its own High Street, and Lord's Cricket Ground.","Portland Place, sold for £3,500,000. Atrium Apartments, sold for £3,800,000.")]
AREA = """<section class="ph"><div class="wrap"><span class="kicker">Area guides</span><h1>The neighbourhoods we know best</h1><p>A short introduction to the parts of prime central London where we work most often.</p></div></section><div class="wrap"><section class="s">""" + "".join(
 f'<article class="area" id="{i}"><div><h2>{n}</h2><p class="pc">{pc}</p></div><div><p>{a}</p><p>{b}</p><p class="rec">From our founder\'s track record: {t}</p><p><a href="./#listings">See our current homes</a></p></div></article>' for i,n,pc,a,b,t in AREAS) + """<div class="btns"><a class="btn dark" href="valuation.html">Request a valuation</a><a class="btn" href="./#enquire" style="box-shadow:inset 0 0 0 1px var(--rule)">Start a private search</a></div></section></div>"""

AV_CSS = """<style>
@font-face{font-family:Cormorant;font-weight:400;font-display:swap;src:url(fonts/cormorant-garamond-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:Cormorant;font-weight:600;font-display:swap;src:url(fonts/cormorant-garamond-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:"EB Garamond";font-weight:300 400;font-display:swap;src:url(fonts/eb-garamond-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"EB Garamond";font-weight:500 700;font-display:swap;src:url(fonts/eb-garamond-latin-500-normal.woff2) format("woff2")}
:root{--serif:Cormorant,Garamond,Georgia,serif;--small-serif:Cormorant,Garamond,Georgia,serif;--sans:"EB Garamond",Garamond,Georgia,serif}
body{font-size:20px;line-height:1.5}.mast nav{font-size:17px}.mast nav a{letter-spacing:0}.mast .menu,.av .btn{font-size:18px}.av .kicker{font-size:19px}
.av h3,.av .steps b,.av .ft tbody th{font-weight:600!important}.av .head p,.av .vf p,.av .ph p{font-size:20px}.av .ph h1,.av h2{letter-spacing:-.01em}
.av .steps b{font-size:24px}.av .steps span,.av .am p,.av .am article p{font-size:19px}.av .ft tbody th{font-size:24px}.av .ft thead th{font-size:17px}.av .ft td{font-size:19px}.av .note,.av .fine,.av .formnote{font-size:17px!important}
.av label{font-size:17px}.av input,.av select,.av textarea{font-size:19px}footer nav{font-size:17px}footer .legal{font-size:15px}
@media(max-width:1300px){.mast nav a{font-size:20px}}
.mast{background:#23272c;--hair:#41474f}@media(max-width:1300px){.mast nav{background:#23272c}}
.av .ph{background:#23272c;overflow:hidden}.av .ph .wrap{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(20px,4vw,64px);align-items:center}.av .ph svg{width:100%;height:auto}
.av .ph h1{max-width:none;font-size:clamp(44px,5.8vw,80px)}.av .btn.light{color:#23272c}.av .ph .btn.ghost{box-shadow:inset 0 0 0 1px #5b646e}
@media(max-width:860px){.av .ph .wrap{grid-template-columns:minmax(0,1fr)}.av .ph svg{max-width:440px;margin-top:8px}}
.jets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--rule)}.jets article{padding:28px 24px 30px 0;border-bottom:1px solid var(--rule);display:grid;gap:8px;align-content:start}.jets article+article{padding-left:24px;border-left:1px solid var(--rule)}
.jets h3{font-size:28px!important;color:var(--bur)}.jets b{font-weight:500;font-size:19px}.jets p{color:var(--muted);font-size:19px;margin:0}
@media(max-width:980px){.jets{grid-template-columns:repeat(2,minmax(0,1fr))}.jets article:nth-child(odd){padding-left:0;border-left:0}}@media(max-width:560px){.jets{grid-template-columns:minmax(0,1fr)}.jets article,.jets article+article{padding:22px 0;border-left:0}}
.rt td:last-child{white-space:normal;font-weight:400;color:var(--muted)}.rt td,.rt th{padding-block:15px}.rts{display:grid;gap:44px}.rts h3{font-size:30px!important;color:var(--bur);margin-bottom:6px}
@media(max-width:560px){.rt thead{display:none}.rt tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 16px;padding:14px 0;border-bottom:1px solid var(--rule)}.rt tbody th,.rt td{padding:0;border:0}.rt td:last-child{grid-column:1/-1;font-size:18px}}
.av .fine{max-width:78ch;color:var(--muted);border-top:1px solid var(--rule);padding-top:22px}.av .fine p+p{margin-top:10px}
</style>"""
def routes(t, rows): return f'<div><h3>{t}</h3><table class="ft rt"><thead><tr><th>Route</th><th>Flight time</th><th>Usually flown in</th></tr></thead><tbody>' + "".join(f"<tr><th>{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in rows) + "</tbody></table></div>"
AVIA = AV_CSS + f"""<div class="av"><section class="ph"><div class="wrap"><div><span class="kicker">Arete &amp; Co Aviation</span><h1>Tell us where.<br>We arrange the rest.</h1>
<p>Private jet charter for one journey or a whole season, and advice when you are buying or selling an aircraft. You deal with one person throughout.</p>
<div class="btns"><a class="btn light" href="#request">Request a flight</a><a class="btn ghost" href="#routes">See flight times</a></div></div>
<svg viewBox="-470 -290 920 480" aria-hidden="true" fill="none" stroke="#63B8B1" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-11)"><path d="M90 -30L20 -96L48 -96L170 -36" fill="#23272c"/><path d="M-336 -28L-398 -160H-334L-206 -42Z" fill="#23272c"/><path d="M-370 -140H-322" opacity=".6" stroke-width="1.600"/><path d="M-390 -10C-300 -34 -180 -46 -20 -46L210 -46C285 -46 330 -34 362 -12C384 2 398 12 400 18C372 36 300 44 210 44L-90 44C-210 44 -320 22 -390 -10Z" fill="#23272c"/><path d="M-448 -172H-296L-312 -158H-436Z" fill="#23272c"/><path d="M-236 -78H-112C-94 -74 -86 -58 -92 -40H-236C-250 -50 -250 -68 -236 -78Z" fill="#23272c"/><path d="M-112 -78C-122 -66 -122 -52 -112 -40M-236 -59H-256" stroke-width="1.800"/><path d="M268 -38L326 -20C336 -14 330 -6 318 -6L262 -8Z" fill="#F1DFB4" fill-opacity=".95"/><path d="M296 -29L294 -7" stroke-width="1.800"/><path d="M214 -34H244V34H214Z" stroke-width="1.800"/><g fill="#F1DFB4" fill-opacity="1" stroke-width="1.800"><rect x="-76" y="-26" width="18" height="26" rx="9"/><rect x="-36" y="-26" width="18" height="26" rx="9"/><rect x="4" y="-26" width="18" height="26" rx="9"/><rect x="44" y="-26" width="18" height="26" rx="9"/><rect x="84" y="-26" width="18" height="26" rx="9"/><rect x="124" y="-26" width="18" height="26" rx="9"/><rect x="164" y="-26" width="18" height="26" rx="9"/></g><path d="M-340 6C-200 26 60 24 396 20" opacity=".5" stroke-width="1.600"/><path d="M50 28L-166 132H-104L164 36Z" fill="#23272c"/><path d="M20 52L-120 122" opacity=".5" stroke-width="1.600"/><path d="M-166 132L-196 92L-178 90L-134 132Z" fill="#23272c"/></g></svg></div></section>
<div class="wrap">
<section class="s">{head("The aircraft","Which jet suits your trip","The right choice depends on how far you are going, how many of you are travelling and what you are bringing. We suggest the options and explain the difference.")}
<div class="jets"><article><h3>Light</h3><b>Up to 6 or 7 guests</b><b>Flights of up to about 3 hours</b><p>Short European trips and smaller airports. Luggage space is limited, so tell us about skis or golf clubs.</p></article>
<article><h3>Midsize</h3><b>Up to 8 guests</b><b>Flights of up to about 5 hours</b><p>More headroom and more room for bags. A comfortable choice for the Greek islands or Cyprus.</p></article>
<article><h3>Super-midsize</h3><b>Up to 9 or 10 guests</b><b>Flights of up to about 7 hours</b><p>A larger cabin with the range for the Gulf. Well suited to families and business groups.</p></article>
<article><h3>Long-range</h3><b>12 guests or more</b><b>Flights of 7 hours and beyond</b><p>Separate living areas and beds for overnight flights, such as London to New York or the Maldives.</p></article></div>
<p class="note">A general guide. Seats, range and luggage space vary from one aircraft to another.</p></section>
<section class="s" id="routes">{head("Flight times","How long will it take?","Some well-known routes from London and Dubai. If yours is not here, ask us.")}
<div class="rts">{routes("From London",[("Paris","About 1 hour","Light"),("Geneva","About 1 hr 30","Light"),("St Moritz (Samedan)","About 1 hr 40","Light or midsize, daylight and weather permitting"),("Nice, for Monaco and Cannes","About 1 hr 45","Light"),("Milan","About 1 hr 45","Light"),("Ibiza","About 2 hr 15","Light or midsize"),("Olbia, for Porto Cervo","About 2 hr 15","Light or midsize"),("Mykonos","About 3 hr 50","Midsize"),("Larnaca","About 4 hr 45","Midsize or super-midsize"),("Riyadh","About 6 hr 30","Super-midsize or long-range"),("Dubai","About 7 hours","Super-midsize or long-range"),("New York","About 7 hr 45","Long-range")])}
{routes("From Dubai",[("Riyadh","About 1 hr 30","Light or midsize"),("Mal\u00e9, for the Maldives","About 4 hr 30","Midsize or super-midsize"),("Mykonos","About 4 hr 45","Midsize or super-midsize"),("Nice","About 6 hr 15","Super-midsize or long-range")])}</div>
<p class="note">Estimated time in the air. Wind, routing and the aircraft all make a difference, and your quote will give the expected time.</p></section>
<section class="s">{head("How it works","From request to take-off","Send us the outline. We come back with options you can compare.")}
<ol class="steps"><li><div><b>You tell us the journey</b><span>Where, when and how many of you. Rough dates are fine.</span></div></li>
<li><div><b>We ask licensed operators</b><span>We look for suitable aircraft that are available for your dates.</span></div></li>
<li><div><b>You compare the options</b><span>For each one, you see the aircraft, the operator, the price and what it includes.</span></div></li>
<li><div><b>You fly</b><span>We settle the details with the operator: airport, catering, pets, luggage and cars at each end.</span></div></li></ol></section>
<section class="s">{head("Ownership","Buying or selling an aircraft","The same advice and discretion we bring to homes and yachts.")}
{arts("am",[("Buying","We help you define what you need, search for it, and represent you through to delivery."),("Selling","Discreet marketing to qualified buyers, without your aircraft being advertised widely unless you wish."),("Introductions","Operators, management companies and financiers who suit your plans.")])}</section>
<section class="s" id="request"><div class="vf"><div><span class="kicker">Request a flight</span><h2 style="font-size:clamp(34px,4.2vw,52px);font-weight:400;color:var(--bur)">Where would you like to go?</h2><p style="color:var(--muted);margin-top:16px">We will reply to you personally with options. There is no obligation to book.</p><p style="color:var(--muted);margin-top:12px">Travelling soon? Call <a href="tel:+447703624175">+44 7703 624175</a>.</p></div>
<form data-enquiry="Private flight request" data-topic="Aviation" novalidate>
<div class="row2"><label>From<input name="from" data-label="From" placeholder="City or airport"></label><label>To<input name="to" data-label="To" placeholder="City or airport"></label></div>
<div class="row2"><label>Departing<input name="out" type="date" data-label="Departing"></label><label>Returning (optional)<input name="back" type="date" data-label="Returning"></label></div>
<div class="row2"><label>Passengers<select name="pax" data-label="Passengers"><option>1 to 2</option><option>3 to 4</option><option>5 to 7</option><option>8 to 10</option><option>More than 10</option></select></label><label>Your dates are<select name="flex" data-label="Dates"><option>Fixed</option><option>Flexible by a day or two</option><option>Not decided yet</option></select></label></div>
{WHO}<label>Telephone (optional)<input name="tel" type="tel" autocomplete="tel"></label>
<label>Anything else (optional)<textarea name="msg" data-label="Message" placeholder="Extra stops, pets, skis, or an aircraft you would like to buy or sell"></textarea></label>{FORM_END % "Request a flight"}</div></section>
<section class="s"><div class="fine"><p>Arete &amp; Co is not an airline and does not operate aircraft. Flights are operated by licensed carriers, and we tell you which one before you book.</p><p>Before you pay, we confirm in writing the role in which we are acting and whether your booking is ATOL protected.</p></div></section></div></div>"""

PAGES = {"landlords.html":("Let your property in prime London | Arete & Co","Letting and full management for landlords in prime central London, with our fees and services set out clearly.",LANDLORD),
"valuation.html":("Request a property valuation | Arete & Co","Request a sales or rental valuation from a senior broker at Arete & Co in Mayfair.",VAL),
"join.html":("Join Arete & Co as a broker","Membership for experienced, self-employed brokers: what is included and how to apply.",JOIN),
"areas.html":("Prime central London area guides | Arete & Co","Short guides to Mayfair, Knightsbridge, Belgravia, Chelsea, Notting Hill, Holland Park, Marylebone and St John's Wood.",AREA),
"aviation.html":("Private jet charter from London and Dubai | Arete & Co Aviation","Private jet charter, and advice on buying and selling aircraft. Flight times, which jet suits your trip, and a simple way to request a flight.",AVIA)}
for f,(t,d,b) in PAGES.items():
    t,d=html.escape(t),html.escape(d)
    open(f,"w",encoding="utf-8").write(f"""<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{t}</title>
<meta name="description" content="{d}">
{csp}
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="{SITE}{f}">
<meta property="og:type" content="website"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{SITE}{f}"><meta property="og:image" content="{SITE}share.jpg"><meta name="twitter:card" content="summary_large_image">
{icons}
<meta name="theme-color" content="{"#23272C" if f=="aviation.html" else "#401C22"}">
<script>if(window.top!==window.self){{document.documentElement.style.display="none";try{{window.top.location=window.location.href}}catch(e){{}}}}</script>
{css}{EXTRA}
<script defer src="/analytics.js"></script>
<link rel="stylesheet" href="type.css?v=2">
</head>
<body>
{mast}
<main>{b}</main>
{foot}
<script>{{const m=document.querySelector(".menu"),n=document.getElementById("nav");if(m&&n)m.addEventListener("click",()=>{{const o=n.classList.toggle("open");m.setAttribute("aria-expanded",o)}});document.querySelectorAll("[data-ls-link]").forEach(a=>a.hidden=false);}}</script>
<script src="forms.js?v=1"></script>
</body>
</html>
""")
urls=["","landlords.html","valuation.html","join.html","areas.html","aviation.html","legal.html"]+[p+"/" for p in ("alex","ahmad","ramy","sasha","ryan","hedi")]+[f"property.html?id={x['id']}" for x in json.load(open("listings.json"))]
open("sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"<url><loc>{SITE}{u}</loc></url>\n" for u in urls)+"</urlset>\n")
open("robots.txt","w").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
