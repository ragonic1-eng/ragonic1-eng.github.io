# Bao's Taiwan Map: a code-drawn, picture-book map of northern Taiwan with the trip's stops.
# Output: ../art/taiwan-map.svg (inlined by the app so the stops are tappable and labels use the app fonts).
# Coordinates are town-level public landmarks; no lodging or home address is ever drawn.
import math, pathlib

W, H = 1000, 700
LNG0, LAT1, K, COS = 119.5, 25.42, 430.0, math.cos(math.radians(24.5))
def P(lat, lng):
    return ((lng - LNG0) * K * COS, (LAT1 - lat) * K)

from chibi import LN as INK, G, face as cface, cloud as ccloud, sparkle
PAPER = '#fffaf0'
DAY = {1: '#1f8a8a', 2: '#e5533d', 3: '#4f9a4f', 4: '#d9577f', 5: '#4f9fd6', 6: '#8e5aa8', 7: '#e0a21c'}

# stop id: (lat, lng, name, zh, art, art offset, label offset)
STOPS = {
    'tpe':      (25.077, 121.232, 'Taoyuan Airport', '桃園機場', 'plane',      (-58, -40), (-70, 22)),
    'taipei':   (25.050, 121.530, 'Taipei', '台北',             'taipei',     (52, -52), (44, 32)),
    'yingge':   (24.940, 121.360, 'Yingge', '鶯歌',             'teapot',     (-40, 50), (-40, 92)),
    'yilan':    (24.720, 121.750, 'Yilan', '宜蘭',              'yilan',      (0, 0),    (10, 92)),
    'dahu':     (24.420, 120.870, 'Dahu', '大湖',               'strawberry', (-58, -10), (-58, 38)),
    'puli':     (23.970, 120.960, 'Puli', '埔里',               'butterfly',  (-56, -22), (-56, 26)),
    'cingjing': (24.060, 121.160, 'Cingjing', '清境',           'sheep',      (58, -6),  (60, 44)),
}
SG = (166, 532, 104)   # Singapore inset circle (x, y, r)

def catmull(pts, closed=False):
    if closed: pts = pts[-1:] + pts + pts[:2]
    else: pts = pts[:1] + pts + pts[-1:]
    d = f'M{pts[1][0]:.1f} {pts[1][1]:.1f}'
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return d + (' Z' if closed else '')

COAST = [(25.30,121.535),(25.285,121.60),(25.24,121.64),(25.21,121.69),(25.16,121.74),(25.14,121.79),(25.12,121.85),(25.07,121.90),
 (25.02,121.94),(25.01,122.00),(24.97,121.96),(24.92,121.89),(24.86,121.84),(24.78,121.815),(24.70,121.83),(24.63,121.85),(24.58,121.87),
 (24.50,121.83),(24.42,121.78),(24.30,121.74),(24.15,121.66),(24.00,121.62),(23.85,121.57),(23.65,121.50),(23.40,121.45),(23.10,121.36),
 (22.75,121.15),(22.30,120.90),(21.90,120.85),(22.00,120.70),(22.40,120.55),(22.62,120.28),(23.00,120.12),(23.40,120.14),
 (23.70,120.17),(23.90,120.30),(24.05,120.40),(24.18,120.46),(24.28,120.52),(24.40,120.60),(24.50,120.66),(24.60,120.74),(24.70,120.82),
 (24.78,120.89),(24.86,120.93),(24.95,121.00),(25.02,121.06),(25.07,121.13),(25.10,121.20),(25.12,121.27),(25.16,121.36),(25.18,121.42),
 (25.23,121.45),(25.27,121.49)]

o = lambda fill, w=3: f'fill="{fill}" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'

def plane():
    win = ''.join(f'<circle cx="{x}" cy="-1" r="2.6" fill="#4f9fd6"/>' for x in range(-20, 24, 8))
    return ('<g transform="rotate(-22)">'
            f'<path {o("#d6e9f5")} d="M-2 -6 L-18 -36 L-7 -36 L16 -6Z"/><path {o("#d6e9f5")} d="M-2 6 L-18 36 L-7 36 L16 6Z"/>'
            f'<path {o("#1f8a8a")} d="M-34 -5 L-44 -24 L-33 -24 L-22 -6Z"/>'
            f'<path {o("#ffffff")} d="M-40 0 Q-40 -9 -27 -9 L26 -9 Q42 -9 46 0 Q42 9 26 9 L-27 9 Q-40 9 -40 0Z"/>'
            f'{win}<path fill="#4f9fd6" d="M33 -5 Q41 -4 43 -1 L33 -1Z"/></g>')

def strawberry():
    seeds = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="1.8" ry="2.6" fill="#ffe7a6"/>' for x, y in
                    ((-12,-6),(0,-8),(12,-6),(-17,6),(-6,4),(6,4),(17,6),(-10,16),(0,15),(10,16),(-3,25),(4,26)))
    return (f'<path {o("#e5533d")} d="M0 36 C-32 22 -36 -6 -23 -17 C-13 -25 13 -25 23 -17 C36 -6 32 22 0 36Z"/>{seeds}'
            '<ellipse cx="-13" cy="-9" rx="5" ry="8" fill="#ffffff" opacity=".55" transform="rotate(25 -13 -9)"/>'
            f'<path {o("#4f9a4f")} d="M0 -19 L-19 -27 L-9 -15 L-22 -9 L0 -13 L22 -9 L9 -15 L19 -27Z"/>'
            f'<path fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" d="M0 -20 Q2 -31 8 -35"/>')

def butterfly():
    up = lambda s: f'<ellipse {o("#f28c28")} cx="{16*s}" cy="-10" rx="17" ry="21" transform="rotate({28*s} {16*s} -10)"/>'
    lo = lambda s: f'<ellipse {o("#f2b632")} cx="{13*s}" cy="15" rx="11" ry="13" transform="rotate({-20*s} {13*s} 15)"/>'
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff"/>' for x, y, r in ((-20,-16,4),(20,-16,4),(-13,-4,2.5),(13,-4,2.5),(-13,17,3),(13,17,3)))
    return (lo(-1) + lo(1) + up(-1) + up(1) + dots +
            f'<rect {o("#3d3646")} x="-4" y="-22" width="8" height="44" rx="4"/>'
            f'<path fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" d="M-2 -21 Q-8 -34 -14 -34 M2 -21 Q8 -34 14 -34"/>')

def sheep():
    puffs = ((-13,0,12),(0,-7,13),(13,0,12),(-7,9,11),(8,9,11),(0,3,12))
    out = ''.join(f'<circle cx="{x}" cy="{y}" r="{r+3}" fill="{INK}"/>' for x, y, r in puffs)
    fill = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff"/>' for x, y, r in puffs)
    legs = ''.join(f'<rect x="{x}" y="14" width="6" height="14" rx="3" fill="#3d3646"/>' for x in (-12, -2, 6, 14))
    return (f'<path {o("#7cc35f")} d="M-52 34 Q-6 -10 50 34Z"/><path {o("#a8d98c")} d="M-24 34 Q14 6 48 34Z"/>'
            f'<g transform="translate(-2 -2)">{legs}{out}{fill}'
            f'<ellipse {o("#3d3646")} cx="22" cy="2" rx="8" ry="10"/><ellipse cx="15" cy="-4" rx="6" ry="3" fill="#3d3646" transform="rotate(-25 15 -4)"/>'
            '<circle cx="25" cy="0" r="2" fill="#ffffff"/></g>')

def teapot():
    flower = '<circle cx="0" cy="6" r="5" fill="#4f9fd6"/>' + ''.join(
        f'<circle cx="{8*math.cos(a):.1f}" cy="{6+8*math.sin(a):.1f}" r="3.5" fill="#9cc8ea"/>' for a in [i * math.pi / 3 for i in range(6)])
    return (f'<path {o("none", 7)} d="M-22 -4 Q-42 -4 -38 12 Q-34 22 -21 17"/>'
            f'<path fill="none" stroke="#4f9fd6" stroke-width="3" stroke-linecap="round" d="M-22 -4 Q-42 -4 -38 12 Q-34 22 -21 17"/>'
            f'<path {o("#4f9fd6")} d="M18 2 Q34 -2 38 -16 L44 -14 Q42 8 22 15Z"/>'
            f'<ellipse {o("#f7f3ea")} cx="0" cy="6" rx="25" ry="21"/>{flower}'
            f'<path {o("#f7f3ea")} d="M-15 -11 Q0 -25 15 -11Z"/><circle {o("#4f9fd6")} cx="0" cy="-21" r="4.5"/>')

def duck():
    return (f'<path fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" d="M-24 20 Q-16 16 -8 20 Q0 24 8 20 Q16 16 24 20"/>'
            f'<path {o("#f2b632")} d="M-22 6 Q-24 -8 -8 -6 L10 -6 Q22 -6 20 8 Q16 18 -4 18 Q-20 18 -22 6Z"/>'
            f'<circle {o("#f2b632")} cx="12" cy="-14" r="11"/><path {o("#f28c28")} d="M21 -15 L32 -12 L21 -9Z"/>'
            f'<circle cx="14" cy="-16" r="2.4" fill="{INK}"/><path fill="none" stroke="#c98e14" stroke-width="3" stroke-linecap="round" d="M-12 2 Q-4 8 4 2"/>')

def capybara():
    return (f'<path {o("#b07a4f")} d="M-30 10 Q-32 -14 -6 -16 L14 -16 Q30 -16 32 0 Q34 18 14 20 L-16 20 Q-30 20 -30 10Z"/>'
            f'<rect {o("#b07a4f")} x="10" y="-28" width="28" height="26" rx="11"/>'
            f'<circle {o("#8b5a2b")} cx="16" cy="-29" r="4"/><circle cx="31" cy="-18" r="2.4" fill="{INK}"/>'
            f'<ellipse cx="37" cy="-10" rx="3" ry="2.4" fill="{INK}"/>'
            f'<circle {o("#f28c28")} cx="22" cy="-38" r="7"/><path fill="#4f9a4f" d="M22 -45 Q28 -50 30 -45 Q26 -43 22 -45Z"/>'
            f'<rect x="-22" y="16" width="7" height="10" rx="3" fill="#8b5a2b"/><rect x="10" y="16" width="7" height="10" rx="3" fill="#8b5a2b"/>')

def taipei():
    secs = ''.join(f'<path {o("#5fb3a8")} d="M{-12-0.0} {-14*i} L12 {-14*i} L9 {-14*i-14} L-9 {-14*i-14}Z"/>' for i in range(6))
    tower = (f'<rect {o("#5fb3a8")} x="-16" y="0" width="32" height="12" rx="2"/>{secs}'
             f'<rect {o("#5fb3a8")} x="-6" y="-92" width="12" height="10" rx="2"/>'
             f'<path fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" d="M0 -92 L0 -112"/>')
    cabins = ''.join(f'<circle {o(c)} cx="{40+26*math.cos(a):.1f}" cy="{-30+26*math.sin(a):.1f}" r="5.5"/>'
                     for a, c in zip([i * math.pi / 4 for i in range(8)], ['#e5533d','#f2b632','#4f9fd6','#d9577f']*2))
    spokes = ''.join(f'<path stroke="{INK}" stroke-width="2" d="M40 -30 L{40+26*math.cos(a):.1f} {-30+26*math.sin(a):.1f}"/>' for a in [i * math.pi / 4 for i in range(8)])
    wheel = (f'<path fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" d="M30 12 L40 -30 L50 12"/>'
             f'<circle fill="none" stroke="{INK}" stroke-width="3" cx="40" cy="-30" r="26"/>{spokes}{cabins}<circle {o("#8e5aa8")} cx="40" cy="-30" r="5"/>')
    return f'<g transform="translate(-14 16)">{tower}{wheel}</g>'

def yilan():
    return f'<g transform="translate(36 -48)">{duck()}</g><g transform="translate(-42 30)">{capybara()}</g>'

import map_art as MA
ART = {'plane': MA.airport, 'strawberry': MA.strawberry_farm, 'butterfly': MA.bugs, 'sheep': MA.cingjing, 'teapot': MA.pottery, 'taipei': MA.taipei, 'yilan': MA.yilan}
DAYS_AT = {'sg': [1, 7], 'tpe': [1, 7], 'dahu': [2], 'puli': [2], 'cingjing': [2, 3], 'yingge': [4], 'yilan': [4, 5], 'taipei': [6]}

def label(x, y, name, zh, sid):
    days = DAYS_AT[sid]; tw = len(name) * 9.6 + len(zh) * 17 + 8; w = tw + 28 + len(days) * 24
    chips = ''.join(f'<circle cx="{-w/2 + tw + 30 + i*24:.0f}" cy="0" r="10.5" fill="{DAY[d]}" stroke="{INK}" stroke-width="2"/>'
                    f'<text x="{-w/2 + tw + 30 + i*24:.0f}" y="5" text-anchor="middle" class="m-d">{d}</text>' for i, d in enumerate(days))
    return (f'<g class="m-label" data-for="{sid}" transform="translate({x:.0f} {y:.0f})">'
            f'<rect x="{-w/2:.0f}" y="-16" width="{w:.0f}" height="32" rx="16" fill="{PAPER}" stroke="{INK}" stroke-width="2.5"/>'
            f'<text x="{-w/2 + 16:.0f}" y="6" class="m-t">{name} <tspan class="m-zh">{zh}</tspan></text>{chips}</g>')

def mountain(x, y, s, smile=False):
    return (f'<g transform="translate({x:.0f} {y:.0f}) scale({s})">'
            f'<path {o(G["leaf"])} d="M-27 18 Q-10 -20 0 -22 Q10 -20 27 18Z"/><path fill="#6cb874" d="M4 -20 Q14 -8 27 18 L10 18 Q8 0 4 -20Z"/>'
            f'<path fill="#ffffff" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round" d="M-9 -9 Q-4 -20 0 -22 Q4 -20 9 -9 Q4 -6 0 -10 Q-4 -6 -9 -9Z"/>'
            + (cface(0, 4, .42, gap=6) if smile else '') + '</g>')

parts = []
# sea + waves
parts.append(f'<rect width="{W}" height="{H}" fill="#cdeefa"/>')
waves = ''
for row in range(14):
    for col in range(-1, 13):
        x = col * 92 + (row % 2) * 46 + 12; y = row * 54 + 20
        waves += f'M{x} {y} q7 -6 14 0 q7 6 14 0 '
parts.append(f'<path class="m-waves" d="{waves}" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/>')
# island: shadow, beach, land
coast = [P(a, b) for a, b in COAST]
isl = catmull(coast, closed=True)
parts.append(f'<path d="{isl}" fill="#7a5566" opacity=".12" transform="translate(6 8)"/>')
parts.append(f'<path d="{isl}" fill="#fff0c4" stroke="#fff0c4" stroke-width="16" stroke-linejoin="round"/>')
parts.append(f'<path d="{isl}" fill="#c4ecaa" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
# meadows + mountains (Snow Mountain and Central ranges), drawn before the route
for lat, lng, r in ((24.6, 120.95, 34), (24.25, 120.75, 30), (25.0, 121.25, 26), (24.75, 121.68, 22)):
    x, y = P(lat, lng); parts.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r*1.5}" ry="{r}" fill="#d6f3bf"/>')
lake = P(23.86, 120.915); parts.append(f'<ellipse cx="{lake[0]:.0f}" cy="{lake[1]:.0f}" rx="16" ry="10" fill="#b8e0ff" stroke="{INK}" stroke-width="2.4"/>')
for lat, lng, s in ((24.88, 121.56, .8), (24.72, 121.50, .95), (24.50, 121.36, 1.0), (24.38, 121.22, 1.25), (24.56, 121.58, .9),
                    (24.30, 121.47, 1.05), (24.18, 121.36, 1.1), (24.12, 121.27, 1.15), (23.94, 121.32, 1.1), (23.86, 121.22, 1.0), (24.43, 121.66, .8)):
    x, y = P(lat, lng); parts.append(mountain(x, y, s, smile=s >= 1.1))
# route legs, one colour per travel day
pt = {k: P(v[0], v[1]) for k, v in STOPS.items()}
sgp = (SG[0] + 70, SG[1] - 62)
legs = [
    (1, [sgp, (330, 300), (480, 175), pt['tpe']]),
    (2, [pt['tpe'], pt['dahu'], pt['puli'], pt['cingjing']]),
    (4, [pt['cingjing'], (585, 330), pt['yingge'], (790, 250), pt['yilan']]),
    (6, [pt['yilan'], (858, 212), pt['taipei']]),
    (7, [pt['taipei'], (736, 132), pt['tpe'], (520, 240), (370, 380), (SG[0] + 84, SG[1] - 40)]),
]
for day, pts in legs:
    d = catmull(pts)
    parts.append(f'<path d="{d}" fill="none" stroke="{PAPER}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>')
    parts.append(f'<path class="m-leg" data-day="{day}" d="{d}" fill="none" stroke="{DAY[day]}" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>')
# little plane flying the Singapore leg
import map_art as _MA
fly = catmull(legs[0][1])
parts.append(f'<g class="m-mover"><animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="{fly}"/>'
             f'<g transform="scale(.42) translate(-50 -50)">{_MA.D["plane"]()}</g></g>')
road = catmull(legs[1][1])
parts.append(f'<g class="m-mover"><animateMotion dur="22s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.85;1" calcMode="linear" path="{road}"/>'
             f'<g transform="scale(.3) translate(-50 -80)">{_MA.D["taxi"]()}</g></g>')
# decorations: title, boat, whale, clouds, compass
parts.append(f'<g transform="translate(26 22)"><rect width="300" height="92" rx="18" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
             f'<rect x="112" y="-10" width="76" height="20" rx="4" fill="{G["pink"]}" opacity=".9" transform="rotate(-3 150 0)"/>' + sparkle(282, 14, 8) + sparkle(18, 78, 6, G['pink']) + '<text x="150" y="48" text-anchor="middle" class="m-title">Bao’s Taiwan Map</text>'
             '<text x="150" y="76" text-anchor="middle" class="m-sub">寶的台灣地圖 · tap a place!</text></g>')
parts.append(f'<g transform="translate(300 352)"><g class="m-bob"><path {o(G["coral"])} d="M-28 0 L28 0 Q24 16 0 16 Q-24 16 -28 0Z"/><path {o("#ffffff")} d="M0 -2 L0 -40 L22 -6Z"/>'
             f'<path {o(G["butter"])} d="M-3 -4 L-3 -30 L-20 -6Z"/>{cface(0, 7, .42, gap=6)}</g></g>')
parts.append(f'<g transform="translate(948 488)"><g class="m-bob" style="animation-delay:-1.3s"><path {o(G["blue"])} d="M-38 6 Q-36 -20 -6 -20 Q24 -20 30 0 L44 -12 L42 10 L30 8 Q20 22 -8 22 Q-36 22 -38 6Z"/>'
             f'<path fill="#ffffff" opacity=".85" d="M-34 10 Q-14 20 10 10 Q-8 16 -34 10Z"/>{cface(-16, 0, .5, gap=6)}'
             f'<path class="m-spout" fill="none" stroke="{G["blue"]}" stroke-width="3.5" stroke-linecap="round" d="M-8 -22 Q-12 -36 -20 -38 M-8 -22 Q-4 -38 4 -40"/></g></g>')
for i, (cx, cy, s, mood) in enumerate(((560, 52, 1.2, 'smile'), (210, 205, .95, 'happy'), (960, 380, .8, None), (760, 600, .9, 'sleep'))):
    parts.append(f'<g transform="translate({cx} {cy})"><g class="m-drift" style="animation-duration:{9 + i * 3}s;animation-delay:-{i * 2}s">{ccloud(0, 0, s, mood=mood)}</g></g>')
parts.append(f'<g transform="translate(944 632)"><circle {o(PAPER)} r="34"/><path fill="{G["rose"]}" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round" d="M0 -28 L8 0 L-8 0Z"/>'
             f'<path fill="#ffffff" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round" d="M0 28 L8 0 L-8 0Z"/><text x="0" y="-38" text-anchor="middle" class="m-n">N</text></g>')
# Changi Airport inset (Singapore): the Jewel dome with its waterfall
sx, sy, sr = SG
parts.append(f'<g class="stop" data-id="sg" data-x="{sx + 52}" data-y="{sy + 70}"><clipPath id="sgc"><circle cx="{sx}" cy="{sy}" r="{sr}"/></clipPath>'
             f'<circle cx="{sx}" cy="{sy}" r="{sr + 8}" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
             f'<g clip-path="url(#sgc)"><rect x="{sx-sr}" y="{sy-sr}" width="{2*sr}" height="{2*sr}" fill="#dff3fd"/>'
             f'<ellipse cx="{sx}" cy="{sy + 92}" rx="130" ry="56" fill="#c4ecaa" stroke="{INK}" stroke-width="3"/>'
             f'<g class="m-art" transform="translate({sx} {sy + 16})">{MA.changi()}</g></g>'
             f'<circle cx="{sx}" cy="{sy}" r="{sr}" fill="none" stroke="{INK}" stroke-width="3"/>'
             f'<circle cx="{sx}" cy="{sy}" r="{sr + 26}" fill="transparent" class="m-hit"/></g>')
parts.append(label(sx, sy + sr + 28, 'Changi Airport', '樟宜機場', 'sg'))
parts.append(f'<g transform="translate(812 262)">{MA.tunnel()}</g>')
# stops: art, pin, label, generous hit area
for sid, (lat, lng, name, zh, art, (ax, ay), (lx, ly)) in STOPS.items():
    x, y = pt[sid]
    parts.append(f'<g class="stop" data-id="{sid}" data-x="{x:.1f}" data-y="{y:.1f}" data-lat="{lat}" data-lng="{lng}">'
                 f'<g class="m-art" transform="translate({x + ax:.1f} {y + ay:.1f})">{ART[art]()}</g>'
                 f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
                 f'<circle cx="{x + ax/2:.1f}" cy="{y + ay/2:.1f}" r="58" fill="transparent" class="m-hit"/></g>')
    parts.append(label(x + lx, y + ly, name, zh, sid))

# Bao's token (moved by the app) and the iPad's own location dot (hidden unless a grown-up turns location on)
fig = ''.join(f'<image class="{c}" href="art/bao-{n}.svg" x="-44" y="-90" width="88" height="88"/>' for c, n in (('pose', 'wave'), ('blink', 'blink'), ('mouth', 'mouth')))
parts.append(f'<circle id="medot" r="9" fill="#4f9fd6" stroke="#ffffff" stroke-width="4" display="none"/>')
parts.append(f'<g id="mapbao" style="transform:translate({sx}px,{sy + 34}px)"><g class="hopper"><ellipse cx="0" cy="-3" rx="24" ry="7" fill="#7a5566" opacity=".2"/>'
             f'<g class="bao-fig" data-pose="wave">{fig}</g></g></g>')
style = ('<style>.m-t{font:600 17px Fredoka,ui-rounded,system-ui,sans-serif;fill:#6b3a30}.m-zh{font-weight:500;fill:#5a5070}'
         '.m-title{font:700 28px Fredoka,ui-rounded,system-ui,sans-serif;fill:#2b2340}.m-sub{font:500 16px Fredoka,ui-rounded,system-ui,sans-serif;fill:#5a5070}'
         '.m-n{font:700 16px Fredoka,ui-rounded,system-ui,sans-serif;fill:#2b2340}.m-d{font:700 13px Fredoka,ui-rounded,system-ui,sans-serif;fill:#fff}</style>')
import chibi as _CH
defs = '<defs>' + ''.join(_CH.DEFS.values()) + '</defs>'
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" class="tw-map" data-codeart="taiwan-map" '
       f'data-proj="{LNG0},{LAT1},{K},{COS:.6f}" role="img" aria-label="Map of the Taiwan trip">{style}{defs}{"".join(parts)}</svg>')
out = pathlib.Path(__file__).resolve().parent.parent / 'art' / 'taiwan-map.svg'
out.write_text(svg, encoding='utf-8')
print('ok', out, len(svg))
