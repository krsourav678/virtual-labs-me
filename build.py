"""Build 'Virtual Labs for Mechanical Engineering'.

Each subject lives in its own folder with a src/ directory of experiment configs.
Running `python3 build.py` regenerates:
  <subject>/labs/*.html, <subject>/index.html  and the umbrella index.html
"""
import re, glob, os, html, json
from collections import OrderedDict

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = "Virtual Labs for Mechanical Engineering"
GOAT = "krsourav678"   # GoatCounter code -> stats at https://krsourav678.goatcounter.com
COUNT_TAG = f'<script data-goatcounter="https://{GOAT}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'

# Subjects: folder -> (title, one-line description). A subject is "live" when its folder has src/*.js
SUBJECTS = OrderedDict([
    ("heat-transfer", ("Heat Transfer", "Conduction, fins, transient conduction, convection, boiling, radiation and heat exchangers.")),
    ("fluid-mechanics", ("Fluid Mechanics", "Fluid properties, statics, flow measurement, pipe flow, external flow, open channels and hydraulic machines.")),
    ("thermodynamics", ("Thermodynamics", "Properties of pure substances, first and second laws, cycles, IC engines and refrigeration.")),
    ("machines-mechanisms", ("Machines and Mechanisms", "Linkages, cams, gears and gear trains, governors, gyroscopes, balancing and vibration.")),
    ("mechanics-for-engineers", ("Mechanics for Engineers", "Statics, friction, trusses, centroids, moments of inertia and dynamics of particles and rigid bodies.")),
    ("strength-of-materials", ("Strength of Materials", "Tension, compression, torsion, bending, deflection, buckling, springs, hardness, impact and stress transformation.")),
    ("operations-research", ("Operations Research", "Linear programming, simplex, transportation, assignment, queueing, inventory, project scheduling and game theory.")),
    ("metrology", ("Metrology and Measurements", "Linear and angular measurement, gauges, surface finish, transducers and measurement errors.")),
    ("material-science", ("Material Science", "Crystal structures, phase diagrams, heat treatment, microstructure, creep and fatigue.")),
    ("manufacturing", ("Manufacturing Processes", "Metal cutting, tool life, casting, welding, forming and sheet-metal operations.")),
    ("control-mechatronics", ("Control Systems and Mechatronics", "Time and frequency response, PID control, stability, sensors and actuators.")),
    ("renewable-energy", ("Renewable Energy and Power Plants", "Solar PV and thermal, wind, biogas, boilers and power-plant performance.")),
    ("refrigeration-ac", ("Refrigeration and Air Conditioning", "Refrigeration cycles, heat pumps, cooling load, air-conditioning plants and cold storage.")),
    ("turbomachinery", ("Turbomachinery", "Velocity triangles, turbines, pumps, fans, compressors and cavitation.")),
    ("automobile", ("Automobile Engineering", "Vehicle performance, transmission, brakes, clutch, steering and suspension.")),
    ("numerical-fea", ("Numerical Methods and FEA", "Root finding, ODE solvers, finite differences, stability, and finite-element analysis of bars, trusses and beams.")),
    ("robotic-system-design", ("Robotic System Design", "Kinematics, inverse kinematics, workspace, trajectory planning and PID control of manipulators.")),
])

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — {subject} Virtual Lab</title>
<link rel="stylesheet" href="../../assets/vlab.css">
{count}
</head><body>
<noscript>This virtual lab needs JavaScript.</noscript>
<script>window.VLAB_SUBJECT = {subject_js};</script>
<script src="../../assets/vlab.js"></script>
<script>
{code}
</script>
</body></html>
"""

def field(src, name):
    m = re.search(name + r'\s*:\s*"((?:[^"\\]|\\.)*)"', src)
    return m.group(1) if m else ""

HEAD_CSS = """
.hero{{background:linear-gradient(120deg,#431407,#9a3412 55%,#ea580c);color:#fff;padding:34px 18px 28px}}
.hero .in{{max-width:1180px;margin:0 auto}} .hero .crumb a{{color:#fff}} .hero .crumb{{font-size:13px;opacity:.9;margin-bottom:6px}}
.hero h1{{margin:0 0 6px;font-size:30px;line-height:1.15}} .hero p{{margin:4px 0;max-width:780px;opacity:.95}}
.stats{{display:flex;gap:14px;flex-wrap:wrap;margin-top:16px}} .stats div{{background:rgba(255,255,255,.14);border-radius:10px;padding:8px 14px}} .stats b{{font-size:20px;display:block}}
.search{{width:100%;padding:11px 14px;border-radius:10px;border:1px solid #cbd5e1;font:16px system-ui,sans-serif;margin:4px 0 14px}}
.unit h2{{font-size:17px;color:#7c2d12;margin:22px 0 10px;border-bottom:2px solid #fed7aa;padding-bottom:4px}}
.labs{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(330px,100%),1fr));gap:10px}}
a.lab,div.lab{{display:flex;gap:12px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px;text-decoration:none;color:var(--ink);transition:.15s}}
a.lab:hover{{border-color:var(--accent);box-shadow:0 4px 14px rgba(194,65,12,.12);transform:translateY(-1px)}}
.lab .no{{flex:0 0 38px;height:38px;border-radius:50%;background:#ffedd5;color:#9a3412;font-weight:700;display:flex;align-items:center;justify-content:center}}
.lab .tx{{display:flex;flex-direction:column;gap:4px}} .lab small{{color:var(--muted);font-size:13px;line-height:1.4}}
.lab em{{font-style:normal;font-size:11px;background:#dcfce7;color:#166534;border-radius:999px;padding:1px 8px;align-self:flex-start}}
div.lab{{opacity:.6}} div.lab em{{background:#f1f5f9;color:#475569}}
.hidden{{display:none!important}}
"""

def page(title, body, desc, depth):
    a = "../" * depth
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="claude:search" content="{html.escape(desc)} Students open a subject, choose an experiment, run an animated simulated apparatus, record readings and check their results, like an online laboratory manual.">
<link rel="stylesheet" href="{a}assets/vlab.css">
<style>{HEAD_CSS.format()}</style>
{COUNT_TAG}
</head><body>
{body}
</body></html>"""

subject_stats = {}
for folder, (sname, sdesc) in SUBJECTS.items():
    srcs = sorted(glob.glob(os.path.join(ROOT, folder, "src", "*.js")))
    if not srcs:
        continue
    os.makedirs(os.path.join(ROOT, folder, "labs"), exist_ok=True)
    labs = []
    for f in srcs:
        src = open(f, encoding="utf-8").read()
        meta = dict(id=field(src, "id"), no=field(src, "no"), title=field(src, "title"), unit=field(src, "unit"),
                    blurb=field(src, "blurb"), std="std: true" in src)
        labs.append(meta)
        open(os.path.join(ROOT, folder, "labs", meta["id"] + ".html"), "w", encoding="utf-8").write(
            PAGE.format(title=html.escape(meta["title"]), subject=html.escape(sname), subject_js=json.dumps(sname), code=src, count=COUNT_TAG))
    units = OrderedDict()
    for l in labs:
        units.setdefault(l["unit"], []).append(l)
    cards = []
    for u, ls in units.items():
        items = "".join(
            f'<a class="lab" href="labs/{l["id"]}.html" data-k="{html.escape((l["title"]+" "+l["blurb"]+" "+u).lower())}">'
            f'<span class="no">{l["no"]}</span><span class="tx"><b>{html.escape(l["title"])}</b>'
            f'{"<em>standard lab</em>" if l["std"] else ""}<small>{html.escape(l["blurb"])}</small></span></a>' for l in ls)
        cards.append(f'<section class="unit"><h2>{html.escape(u)}</h2><div class="labs">{items}</div></section>')
    n_std = sum(1 for l in labs if l["std"])
    subject_stats[folder] = (len(labs), len(units), n_std)
    body = f"""<div class="hero"><div class="in">
<div class="crumb"><a href="../index.html">{SITE}</a> ›</div>
<h1>{html.escape(sname)} Virtual Lab</h1>
<p>{html.escape(sdesc)}</p>
<p>Each experiment has the aim, theory, procedure, a live apparatus, an observation table with CSV export, automatic answer checking and viva questions.</p>
<div class="stats"><div><b>{len(labs)}</b>experiments</div><div><b>{n_std}</b>standard lab set-ups</div><div><b>{len(units)}</b>units</div></div>
</div></div>
<div class="wrap">
<details class="card" open><summary>How to use</summary>
<ol><li>Open an experiment and enter your <b>roll number</b>, then press <b>Load my apparatus</b>. Specimen properties and instrument noise are unique to you, so copied readings won't check out.</li>
<li>Read the aim and theory, then run the apparatus. Where readings take time to settle, <b>wait for steady state</b> as in the real lab (use the speed selector).</li>
<li>Press <b>Record reading</b> to fill the observation table, and download it as CSV.</li>
<li>Do the calculations yourself, then check them in the <b>Result</b> box.</li>
<li>Prepare with the viva questions at the bottom of each page.</li></ol></details>
<input class="search" id="q" placeholder="Search experiments…">
{''.join(cards)}
<footer>{SITE} · runs entirely in the browser</footer>
</div>
<script>
document.getElementById('q').addEventListener('input',e=>{{const v=e.target.value.toLowerCase().trim();
document.querySelectorAll('a.lab').forEach(a=>a.classList.toggle('hidden',v&&!a.dataset.k.includes(v)));
document.querySelectorAll('section.unit').forEach(s=>s.classList.toggle('hidden',!s.querySelector('a.lab:not(.hidden)')));}});
</script>"""
    open(os.path.join(ROOT, folder, "index.html"), "w", encoding="utf-8").write(
        page(f"{sname} Virtual Lab — {SITE}", body, f"{len(labs)} interactive {sname} experiments for undergraduate mechanical engineering.", 1))
    print(f"{sname}: {len(labs)} labs")

# ---------- umbrella index ----------
total = sum(v[0] for v in subject_stats.values())
tiles = []
for folder, (sname, sdesc) in SUBJECTS.items():
    if folder in subject_stats:
        n = subject_stats[folder][0]
        tiles.append(f'<a class="lab" href="{folder}/index.html"><span class="no">{n}</span><span class="tx"><b>{html.escape(sname)}</b><em>{n} experiments</em><small>{html.escape(sdesc)}</small></span></a>')
    else:
        tiles.append(f'<div class="lab"><span class="no">…</span><span class="tx"><b>{html.escape(sname)}</b><em>coming soon</em><small>{html.escape(sdesc)}</small></span></div>')
live = len(subject_stats)
body = f"""<div class="hero"><div class="in">
<h1>{SITE}</h1>
<p>Interactive, simulation-based laboratory experiments for undergraduate mechanical engineering courses. Every experiment runs in the browser, on a phone or a lab PC, with no installation.</p>
<div class="stats"><div><b>{live}</b>subject{'s' if live != 1 else ''} live</div><div><b>{total}</b>experiments</div><div><b id="visits">…</b>total visits</div></div>
</div></div>
<div class="wrap">
<section class="unit"><h2>Subjects</h2><div class="labs">{''.join(tiles)}</div></section>
<footer>{SITE} · visit statistics by GoatCounter (no cookies, no personal data)</footer>
</div>
<script>
fetch('https://{GOAT}.goatcounter.com/counter/TOTAL.json')
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(d => {{ document.getElementById('visits').textContent = d.count; }})
  .catch(() => {{ document.getElementById('visits').parentElement.style.display = 'none'; }});
</script>"""
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(
    page(SITE, body, f"{total} interactive experiments for undergraduate mechanical engineering, starting with Heat Transfer.", 0))
print("umbrella index written")
