# One-silhouette animals (third pass, after "the shapes are still obvious" + "add more details").
# Each animal is drawn as ONE organic body: its parts merge, the brown outline runs only around the outside,
# one airbrushed gradient covers the whole body, the edges get a soft warm shadow (bottom right) and light (top left),
# and markings are painted inside as soft colour with no outlines. Only real folds get thin inner lines.
# Imported at the end of chibi_v2.py; each picture here replaces the earlier one of the same name.
import hashlib, math
from chibi import (DEFS, G, LN, EYE, mix, shade, soft_filter, P, C, E, R, L, F, FE, at, shine, sparkle, leaf, face, pic,
                   blush, patch, fur, toes)

# ---------------------------------------------------------------- organic shapes
def _p(x, y): return f'{x:.1f} {y:.1f}'
def blob(pts, t=1.0):
    """Smooth closed shape through the points (Catmull-Rom)."""
    n, d = len(pts), f'M{_p(*pts[0])}'
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        d += (f' C{_p(p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t)}'
              f' {_p(p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t)} {_p(*p2)}')
    return d + 'Z'
def oval(cx, cy, rx, ry, rot=0, n=12):
    a = math.radians(rot); ca, sa = math.cos(a), math.sin(a); pts = []
    for i in range(n):
        t = 2 * math.pi * i / n; x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * ca - y * sa, cy + x * sa + y * ca))
    return blob(pts)
def fluff(cx, cy, rx, ry, n=12, amp=3.5, a0=0):
    """Cloud-like woolly outline: a ring of soft bumps."""
    pt = lambda a, k: (cx + (rx + k) * math.cos(a), cy + (ry + k) * math.sin(a))
    angs = [a0 + 2 * math.pi * i / n for i in range(n + 1)]
    d = f'M{_p(*pt(angs[0], 0))}'
    for a, b in zip(angs, angs[1:]):
        d += f' Q{_p(*pt((a + b) / 2, 2 * amp))} {_p(*pt(b, 0))}'
    return d + 'Z'
def spike(x, y, ang, ln, wd, bend=0):
    """A soft fur tuft / pointed bit, base centred at (x, y), pointing at ang degrees."""
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); px, py = -uy, ux
    tip = (x + ux * ln + px * bend, y + uy * ln + py * bend)
    bl, br = (x + px * wd, y + py * wd), (x - px * wd, y - py * wd)
    c1 = (bl[0] + ux * ln * .55 + px * wd * .15, bl[1] + uy * ln * .55 + py * wd * .15)
    c2 = (br[0] + ux * ln * .55 - px * wd * .15, br[1] + uy * ln * .55 - py * wd * .15)
    return f'M{_p(*bl)} Q{_p(*c1)} {_p(*tip)} Q{_p(*c2)} {_p(*br)}Z'
def leg(x, y0, y1, w, foot=0):
    """A rounded leg from y0 down to y1 (foot > 0 widens the bottom)."""
    return blob([(x - w, y0), (x + w, y0), (x + w * .95 + foot * .5, y1 - w * .6), (x + foot * .3, y1 + w * .15),
                 (x - w * .95 - foot * .5, y1 - w * .6)])

# ---------------------------------------------------------------- the one-silhouette creature
def _id(*a): return hashlib.md5(repr(a).encode()).hexdigest()[:6]
def edge_filter(col, sc=1):
    """Airbrushed edges: warm shadow inside the bottom-right edge, soft light inside the top-left edge."""
    k = 'ie' + col[1:] + ('' if sc == 1 else f's{sc:g}'.replace('.', '_'))
    DEFS.setdefault(k, f'<filter id="{k}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">'
                    f'<feGaussianBlur in="SourceAlpha" stdDeviation="{2.8*sc:g}"/><feOffset dx="{-1.6*sc:g}" dy="{-2.8*sc:g}" result="b"/>'
                    '<feComposite in="SourceAlpha" in2="b" operator="out" result="e"/>'
                    f'<feFlood flood-color="{col}" flood-opacity=".55"/><feComposite in2="e" operator="in" result="s"/>'
                    f'<feGaussianBlur in="SourceAlpha" stdDeviation="{2*sc:g}"/><feOffset dx="{1.3*sc:g}" dy="{2.2*sc:g}" result="b2"/>'
                    '<feComposite in="SourceAlpha" in2="b2" operator="out" result="e2"/>'
                    '<feFlood flood-color="#ffffff" flood-opacity=".5"/><feComposite in2="e2" operator="in" result="h"/>'
                    '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="h"/></feMerge></filter>')
    return k
def creature(parts, fill, box, inner='', extras=(), under=(), w=2.6, edge=None, sc=1):
    """parts: path d strings of the main body (one colour). extras/under: (paths, colour[, inner line width]) drawn
    over / under the body inside the same outline. inner: details painted inside the silhouette (clipped)."""
    allp = list(parts) + [d for ex in list(under) + list(extras) for d in ex[0]]
    cid = 'k' + _id(allp, fill); gid = cid + 'g'
    x0, y0, x1, y1 = box; bw, bh = x1 - x0, y1 - y0
    DEFS[gid] = (f'<radialGradient id="{gid}" gradientUnits="userSpaceOnUse" cx="{x0 + .4 * bw:.1f}" cy="{y0 + .3 * bh:.1f}" '
                 f'r="{.8 * max(bw, bh):.1f}"><stop offset="0" stop-color="{mix(fill, "#ffffff", .55)}"/>'
                 f'<stop offset=".5" stop-color="{fill}"/><stop offset="1" stop-color="{mix(fill, "#c47a6a", .32)}"/></radialGradient>')
    paths = lambda ps: ''.join(f'<path d="{d}"/>' for d in ps)
    DEFS[cid] = f'<clipPath id="{cid}">{paths(allp)}</clipPath>'
    def ex_paths(group):
        out = ''
        for ps, col, *rest in group:
            sw = rest[0] if rest else 0
            a = f'fill="{shade(col)}"' + (f' stroke="{LN}" stroke-width="{sw}" stroke-linejoin="round"' if sw else '')
            out += ''.join(f'<path {a} d="{d}"/>' for d in ps)
        return out
    k = edge_filter(edge or mix(fill, '#8a3a2c', .6), sc)
    return (f'<g class="ko" fill="{LN}" stroke="{LN}" stroke-width="{2 * w}" stroke-linejoin="round">{paths(allp)}</g>'
            f'<g filter="url(#{k})">{ex_paths(under)}<g fill="url(#{gid})">{paths(parts)}</g>{ex_paths(extras)}</g>'
            + (f'<g clip-path="url(#{cid})">{inner}</g>' if inner else ''))

# ---------------------------------------------------------------- small scenery helpers
def ground(x, y, rx, ry=4):
    soft_filter(); return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#8a4a3c" opacity=".16" filter="url(#soft)"/>'
def grass(x, y, s=1, col='#8fd18f'):
    return at(x, y, P('M-7 0 Q-7 -6 -9 -10 Q-4 -7 -3 -2 Q-2 -12 1 -14 Q2 -7 2 -2 Q5 -8 9 -9 Q6 -4 6 0Z', col, 1.8)
              + L('M-2 -2 Q-1 -7 0 -10', mix(col, '#ffffff', .5), 1), s)
def daisy(x, y, r=4, col='#ffffff', mid=None):
    pet = ''.join(E(x + r * .9 * math.cos(a), y + r * .9 * math.sin(a), r * .62, r * .42, col, 1.3, math.degrees(a))
                  for a in [i * 2 * math.pi / 5 - math.pi / 2 for i in range(5)])
    return pet + C(x, y, r * .5, mid or G['yellow'], 1.3) + F(x - r * .15, y - r * .15, r * .18, '#fff', .8)
def drop(x, y, s=1, col='#cfeeff'):
    return at(x, y, P('M0 -5 Q4 0 4 2.5 Q4 6 0 6 Q-4 6 -4 2.5 Q-4 0 0 -5Z', col, 1.6) + F(-1.4, 2, 1, '#fff', .9), s)
def bell(x, y, s=1):
    return at(x, y, C(0, 0, 4, '#ffd463', 1.6) + L('M-2.4 .6 L2.4 .6', LN, 1.1) + F(0, 2.2, .9, LN) + F(-1.4, -1.4, 1, '#fff', .8), s)
def curl(x, y, s=1, col='#d9cfe0', r=0):
    return at(x, y, L('M-3 1.5 Q-3.5 -3 .5 -3.2 Q3.6 -3 3 .4 Q2.4 2.6 .3 2', col, 1.4), s, r)
def strokes(pts, col, w=1.2, ln=4):
    """Short fur strokes at (x, y, angle) points."""
    return ''.join(L(f'M{x:.1f} {y:.1f} q{ln * .5 * math.cos(math.radians(a)) + 1:.1f} {ln * .5 * math.sin(math.radians(a)) - 1:.1f} '
                     f'{ln * math.cos(math.radians(a)):.1f} {ln * math.sin(math.radians(a)):.1f}', col, w) for x, y, a in pts)
def nose(x, y, s=1, col='#5a3a3a'):
    return at(x, y, P('M-4 -1.5 Q0 -3.4 4 -1.5 Q3.4 2.2 0 2.8 Q-3.4 2.2 -4 -1.5Z', col, 1.2) + FE(-1.3, -1.2, 1.3, .7, '#fff', .75), s)
def wmouth(x, y, s=1):
    return L(f'M{x:.1f} {y - 1.6*s:.1f} L{x:.1f} {y:.1f} M{x - 3*s:.1f} {y - .4*s:.1f} Q{x - 1.5*s:.1f} {y + 1.8*s:.1f} {x:.1f} {y:.1f} '
             f'Q{x + 1.5*s:.1f} {y + 1.8*s:.1f} {x + 3*s:.1f} {y - .4*s:.1f}', EYE, 1.3 * s)

DARK = lambda c, t=.45: mix(c, '#6a3424', t)
LIGHT = lambda c, t=.55: mix(c, '#ffffff', t)

# ---------------------------------------------------------------- capybara in the hot spring (Yilan onsen)
@pic('capybara')
def capybara():
    FU = '#d8a06c'
    head = blob([(7, 42), (10, 30), (22, 22.5), (38, 22), (49, 29), (52, 42), (49, 56), (38, 63), (16, 63), (6, 54)])
    body = blob([(34, 32), (58, 28), (80, 32), (92, 44), (95, 60), (95, 84), (30, 84), (30, 52)])
    ears = [oval(41, 23.6, 5.4, 4.4, -25), oval(50, 28, 4.6, 4, 30)]
    tufts = [spike(25, 23.5, -110, 6, 2.6, -1.5), spike(29.5, 22.6, -82, 5.4, 2.3, 1.5), spike(64, 29.4, -95, 5, 2.4, 1)]
    inner = (patch(78, 44, 17, 13, DARK(FU, .3), .5) + patch(18, 52, 14, 10, '#f4d8b8', .95) + patch(52, 58, 7, 9, DARK(FU, .45), .45)
             + F(41, 24, 2.5, DARK(FU, .4)) + F(50, 28.6, 2.1, DARK(FU, .4))
             + strokes([(62, 38, -20), (72, 42, 10), (82, 50, 30), (86, 60, 60), (66, 52, 15), (44, 40, -60), (34, 28, -20), (58, 46, 0)],
                       DARK(FU, .45), 1.1, 5))
    out = ground(50, 82, 44, 3)
    out += creature([head, body] + ears + tufts, FU, (6, 20, 95, 84), inner)
    out += (P('M5.6 40 Q10.6 36 16.6 38 Q19.6 41 17.4 45 Q11.6 47.4 7 44.6 Q4.6 42.4 5.6 40Z', '#5e3b33', 1.3)      # big flat-top nose
            + FE(9.6, 40, 2.2, 1.1, '#fff', .7) + L('M9.6 43 Q11 43.8 12 42.6 M14.6 41.8 Q15.6 43 16.4 42', '#2e1a16', 1))
    out += L('M11.6 46.4 L12 50.6 M7.4 50.4 Q9.7 53.6 12 50.6 Q14.4 53.6 16.8 50.6', EYE, 1.4)
    out += ''.join(F(x, y, .7, DARK(FU, .5)) for x, y in ((20, 47), (22.4, 48.6), (20.6, 50.4)))
    out += face(31, 38, .64, gap=8.4, mouth=False)
    # yuzu hat with a leaf
    out += (C(33, 13.5, 8.6, '#ffd03f') + patch(36, 17, 5, 3.5, '#f0a92a', .5) + ''.join(F(x, y, .55, '#e2a12a') for x, y in
            ((28, 11), (31, 16), (35, 10), (38, 14.5), (30.5, 20), (37, 19)))
            + L('M33 5 Q33.5 3 35 2', '#6aa860', 1.6) + at(35, 5.6, P('M0 0 Q7 -8 14 -3 Q7 5 0 0Z', '#86d27a', 1.5)
            + L('M2 -.6 Q7 -3 11 -3', '#5aa564', 1), 1, 15) + shine(29.5, 10, 1.8, 3))
    # warm water (see-through) with ripples, bubbles, steam, a floating yuzu and stone rim
    out += (f'<g opacity=".8">{P("M0 66 Q9 61.5 18 66 Q27 70.5 36 66 Q45 61.5 54 66 Q63 70.5 72 66 Q81 61.5 90 66 Q96 69 100 67 L100 100 L0 100Z", "#a9dcf2", 2.2)}</g>'
            + L('M8 74 Q14 71.4 20 74 M40 78 Q46 75.4 52 78 M74 75 Q80 72.4 86 75', '#ffffff', 2)
            + L('M24 68.4 Q32 66 40 68.4', '#ffffff', 1.4) + C(30, 84, 1.8, '#e8f8ff', 1) + C(36, 87, 1.2, '#e8f8ff', .9)
            + C(66, 82, 1.6, '#e8f8ff', 1))
    out += C(84, 64.5, 6.2, '#ffd03f', 2) + shine(82, 62, 1.4, 2.2) + L('M76 67.6 Q84 70.6 92 67.6', '#ffffff', 1.8)
    out += L('M78 22 Q74 17 78 12 Q82 7 78 2 M88 30 Q84 25 88 20 Q91 16 88 12', '#ffffff', 2.6).replace('stroke-linecap', 'opacity=".9" stroke-linecap')
    out += L('M78 22 Q74 17 78 12 Q82 7 78 2 M88 30 Q84 25 88 20 Q91 16 88 12', G['sky'], 1.2)
    for x, c in ((10, '#d6cfe0'), (34, '#e4dfee'), (58, '#d6cfe0'), (82, '#e4dfee')):
        out += E(x, 92, 13, 7, c, 2.2) + patch(x - 4, 89.5, 6, 2.5, '#ffffff', .6) + patch(x + 6, 87, 4, 2, '#9fd59a', .8)
    return out

# ---------------------------------------------------------------- sheep (Cingjing farm)
@pic('sheep')
def sheep():
    WO, FA = '#fdf9f4', '#f7dfcb'
    wool = fluff(52, 58, 31, 22, n=14, amp=3.2)
    tuft = fluff(50, 37, 11, 6.5, n=8, amp=2.4, a0=.2)
    legs = [leg(x, 72, 91, 4.4, 1) for x in (35, 46, 59, 70)]
    ears = [blob([(37, 46), (27, 46), (19, 51), (22, 56.5), (33, 54)]), blob([(63, 46), (73, 46), (81, 51), (78, 56.5), (67, 54)])]
    head = blob([(50, 35), (62, 38), (66, 48), (62, 59), (50, 63), (38, 59), (34, 48), (38, 38)])
    fringe = fluff(50, 38.5, 9.5, 4.6, n=7, amp=2, a0=.3)
    inner = (patch(52, 76, 28, 7, '#d8cfe0', .7) + patch(70, 52, 10, 9, '#ffffff', .9)
             + ''.join(curl(x, y, 1, '#d9cde2', r) for x, y, r in ((26, 58, 0), (32, 70, 30), (46, 74, -10), (60, 75, 20), (74, 70, 0),
                                                                      (80, 58, -20), (76, 44, 10), (28, 46, 30), (70, 64, 50)))
             + ''.join(patch(x, 89.5, 4.4, 2.4, '#4a3540', .9) for x in (35, 46, 59, 70))
             + patch(26, 51.6, 4, 1.8, '#ffb3bd', .8, -10) + patch(74, 51.6, 4, 1.8, '#ffb3bd', .8, 10))
    out = ground(52, 92, 36, 3.4) + grass(14, 93, .9) + grass(90, 92, .8)
    out += creature([wool, tuft], WO, (20, 34, 86, 82), inner, extras=[(ears, FA, 1.4), ([head], FA, 1.6), ([fringe], WO, 1.3)],
                    under=[(legs, '#8b7480', 0)])
    out += face(50, 50, .72, gap=7, mouth=False)
    out += L('M50 55.6 L50 57.8 M47 57.4 Q48.5 59.6 50 57.8 Q51.5 59.6 53 57.4', EYE, 1.3) + FE(50, 55, 2.2, 1.4, '#c98a8a')
    out += P('M37 62 Q50 68 63 62 L64 65.4 Q50 72 36 65.4Z', G['rose'], 1.6) + bell(50, 70, 1)        # ribbon collar + bell
    out += daisy(76, 41, 4, '#ffd6e4') + leaf(80, 44, 30, .45)
    out += F(66, 50, 1, '#fff', .9) + sparkle(88, 26, 4, '#ffe9a8') + sparkle(14, 30, 3, '#ffd6e4')
    return out

# ---------------------------------------------------------------- goat (Cingjing farm, with a daisy snack)
@pic('goat')
def goat():
    WH = '#fff6ea'
    head = blob([(31, 33), (42, 27.5), (54, 32), (58, 44), (54, 56), (47, 64), (40, 65.5), (33, 60), (27, 47)])
    ears = [blob([(31, 40), (19, 38.5), (10, 43), (14, 48.5), (30, 47)]), blob([(54, 40), (66, 38.5), (75, 43), (71, 48.5), (55, 47)])]
    neck = blob([(42, 56), (56, 54), (60, 66), (46, 68)])
    body = oval(64, 71, 23, 13.5)
    legs = [leg(x, 74, 92, 3.6, 1) for x in (48, 56, 71, 79)]
    tail = spike(85, 64, -55, 9, 3.2, -1)
    beard = spike(41, 63, 95, 9, 3.6, 1)
    top = spike(42, 29, -95, 6, 3, -1)
    horns = [blob([(35, 31), (33, 22), (29, 17), (33, 18), (38, 24), (40, 30)]), blob([(45, 30), (47, 24), (52, 18), (55, 17), (51, 23), (49, 31)])]
    inner = (patch(70, 64, 13, 8, '#e2b48a', .75) + patch(64, 82, 22, 5, '#d9c4b8', .55)
             + patch(19, 43.5, 6, 2.3, '#ffbfc8', .85, -5) + patch(66, 43.5, 6, 2.3, '#ffbfc8', .85, 5)
             + ''.join(patch(x, 90.5, 4, 2.4, '#5b4650', .95) for x in (48, 56, 71, 79))
             + strokes([(40, 68, 95), (43, 68, 85), (60, 62, 0), (74, 74, 20), (54, 78, 10), (82, 66, -40)], mix(WH, '#a8826a', .5), 1.1, 4.5)
             + patch(41, 55, 8, 6, '#ffeede', .9))
    out = ground(62, 93, 30, 3) + grass(90, 94, .8) + grass(20, 94, .9)
    out += creature([head, neck, body, tail, beard, top] + ears + legs, WH, (10, 26, 90, 93), inner, under=[(horns, '#d9b48a', 1.3)])
    out += L('M34.5 27 Q36 24.4 35 21.6 M50 26.6 Q50.6 23.6 52.6 21.6', mix('#d9b48a', LN, .4), 1)        # horn ridges
    out += face(42, 45, .7, gap=7, mouth=False)
    out += FE(41.6, 55.6, 3.6, 2.2, '#f2a9b4') + F(40.4, 55, .8, '#fff', .8)
    out += L('M38.6 59.4 Q41.6 61.6 44.6 59.4', EYE, 1.3)
    out += L('M44 60 Q50 58 54 54', '#6cb46a', 1.6) + daisy(56, 52.6, 3.4)                                     # daisy snack
    out += P('M50 62 Q57 66 64 60.6 L65 63.8 Q57 70 49.2 65.2Z', '#ff8a8a', 1.5) + bell(57, 68.6, .9)
    return out

# ---------------------------------------------------------------- duckling (Yilan duck farm)
@pic('duckling')
def duckling():
    YE = '#ffe27a'
    head = oval(46, 36, 19, 17.5)
    body = blob([(30, 62), (42, 51), (60, 50), (76, 56), (88, 47), (86, 62), (80, 76), (64, 85), (44, 85), (30, 77)])
    fluffs = [spike(43, 20, -110, 7, 2.6, -1), spike(47, 19, -85, 8, 2.6, 1.5), spike(51.5, 20, -60, 6, 2.2, 1.5),
              spike(28, 70, 170, 5, 3, 1), spike(30, 76, 160, 4, 2.6, -1)]
    wing = blob([(52, 63), (64, 60), (75, 66), (72, 74), (60, 75), (53, 70)])
    bill = blob([(35.6, 45), (46, 42.6), (56.4, 45), (58, 48.6), (46, 52), (34, 48.6)])
    feet = [blob([(36, 84), (42, 84), (44, 90.6), (39, 89), (35, 91.4), (33, 88)]), blob([(56, 84), (62, 84), (65, 88), (61.6, 91.4), (58, 89), (54, 90.6)])]
    inner = (patch(46, 74, 14, 8, '#fff6c8', .9) + patch(70, 80, 16, 6, '#f2be56', .45) + patch(60, 28, 10, 6, '#f6c75a', .35)
             + L('M58 66.6 Q64 66 69 69.6 M57 70.6 Q63 70.6 67 73', mix(YE, '#c8802a', .55), 1.1)
             + strokes([(80, 54, -40), (83, 58, -30), (36, 62, 120), (64, 52, -10), (40, 80, 160)], mix(YE, '#c8802a', .5), 1, 4))
    out = (f'<ellipse cx="52" cy="90" rx="40" ry="7" fill="#bfe6f5" stroke="{LN}" stroke-width="1.8"/>'
           + L('M20 90 Q28 87.6 36 90 M66 91 Q74 88.6 82 91', '#ffffff', 1.6) + ground(52, 88, 28, 3))
    out += creature([head, body] + fluffs, YE, (27, 18, 90, 86), inner, extras=[([wing], mix(YE, '#ffc65a', .5), 1.3), ([bill], '#ffab4d', 1.4)],
                    under=[(feet, '#ffab4d', 1.2)])
    out += L('M38 47.6 Q46 49.6 54 47.6', mix('#ffab4d', LN, .45), 1.1) + F(43, 45, .7, mix('#ffab4d', LN, .5)) + F(49, 45, .7, mix('#ffab4d', LN, .5))
    out += FE(41, 44, 3.2, 1.2, '#fff', .55)
    out += face(46, 36, .74, gap=7.4, mouth=False)
    out += at(84, 82, E(0, 0, 9, 4.6, '#8fd18f', 1.6) + L('M0 0 L7 -2', '#5aa564', 1) + daisy(-1, -4, 3, '#ffc2d4'), 1)
    out += C(16, 80, 1.6, '#e8f8ff', .9) + C(12, 74, 1.1, '#e8f8ff', .8) + drop(14, 56, .8)
    return out

# ---------------------------------------------------------------- goose with a winter scarf
@pic('goose')
def goose():
    WH = '#fdfbff'
    body = blob([(30, 72), (38, 60), (56, 57), (74, 51), (90, 40), (90, 56), (82, 72), (66, 83), (46, 85), (32, 80)])
    neck = blob([(31, 66), (27, 52), (29.6, 40), (30, 29), (40.6, 27), (42, 37), (39.6, 50), (45, 63)])
    head = oval(36.6, 24, 11.4, 10.4)
    tail = [spike(86, 46, -40, 7, 3, -1), spike(89, 50, -20, 6, 2.6, 1)]
    bill = blob([(27.4, 21.2), (17, 21.6), (11.6, 25.8), (16.6, 28.6), (27.4, 28)])
    feet = [blob([(46, 84), (51, 84), (53, 92), (47, 90.6), (42, 92.6), (43, 88)]), blob([(60, 82), (65, 82), (69, 90), (63, 89), (59, 91.4), (58, 86)])]
    FE_ = '#dcd4ea'
    inner = (patch(60, 78, 24, 7, '#e2dbee', .8) + patch(36, 52, 6, 12, '#ebe6f4', .5)
             + L('M52 64 Q60 70 70 63 M56 70 Q64 75 74 68 M62 76 Q70 79 78 73', FE_, 1.4)
             + L('M60 61 Q68 63 76 58', FE_, 1.2) + strokes([(84, 50, -40), (80, 56, -30)], FE_, 1.1, 4))
    out = ground(56, 90, 30, 3) + grass(20, 93, .9) + grass(88, 93, .8) + daisy(80, 91, 3, '#ffd6e4')
    out += creature([body, neck, head] + tail, WH, (12, 13, 92, 86), inner, extras=[([bill], '#ffab4d', 1.4)], under=[(feet, '#ffab4d', 1.2)], edge='#9c8fb8')
    out += L('M27.6 24.6 Q21 26.2 13 25.6', mix('#ffab4d', LN, .45), 1) + F(22, 22.6, .7, mix('#ffab4d', LN, .5))
    out += face(37, 22, .56, gap=6.2, mouth=False)
    # knitted scarf: band round the neck + a hanging end with stripes and fringe
    out += P('M26 41 Q36 46.6 45 40 L46 46.6 Q36 53 25.6 47.4Z', '#8ec8ff', 1.6)
    out += P('M38 47 L44 47.4 L45 62 L39 61.4Z', '#8ec8ff', 1.5) + L('M38.6 52 L44.4 52.4 M39 56.6 L44.8 57', '#ffffff', 1.6)
    out += L('M39.6 61.6 L39.2 64.4 M41.6 61.8 L41.4 64.6 M43.6 62 L43.8 64.8', '#8ec8ff', 1.5)
    out += L('M30 44.6 L31 47 M34 46.2 L34.6 48.8 M38 46.4 L38.6 49.2 M42 44.6 L42.8 47', '#d6ecff', 1.2)
    return out

# ---------------------------------------------------------------- fawn (forest walk)
@pic('deer')
def deer():
    FU = '#e2ab78'
    head = oval(40, 43, 18, 16.5)
    ears = [blob([(27, 36), (16, 27), (3, 28), (7, 37), (20, 42)]), blob([(53, 36), (64, 27), (77, 28), (73, 37), (60, 42)])]
    cheeks = [spike(25, 50, 160, 6, 3, 1.5), spike(55, 50, 20, 6, 3, -1.5), spike(40, 27.5, -90, 6, 3, -1.5)]
    neck = blob([(38, 55), (52, 53), (58, 62), (46, 67)])
    body = oval(65, 69.5, 21, 12.6)
    legs = [leg(x, 72, 93, 3.2, 1) for x in (51, 59, 72, 80)]
    tail = spike(84.6, 62, -40, 8, 3.4, -1)
    inner = (patch(40, 53.6, 10, 6.6, '#fff1df', .95) + patch(52, 66, 7, 7, '#fff1df', .85) + patch(65, 80, 20, 4, DARK(FU, .25), .5)
             + patch(13, 32.6, 6.6, 2.6, '#ffbfca', .9, 18) + patch(67, 32.6, 6.6, 2.6, '#ffbfca', .9, -18)
             + ''.join(FE(x, y, 2.6, 1.8, '#fff8ee', .95, r) for x, y, r in ((58, 62.6, -10), (66, 60, 0), (74, 63, 10), (62, 68, 0), (70, 68, -10), (79, 67, 20)))
             + ''.join(patch(x, 91.6, 3.4, 2.2, '#5b3c3c', .95) for x in (51, 59, 72, 80))
             + strokes([(76, 74, 20), (56, 74, 160), (84, 66, -40), (30, 36, -40), (46, 31, -60)], DARK(FU, .4), 1, 4))
    out = ground(64, 93, 26, 3) + grass(90, 94, .8)
    out += at(14, 86, P('M-7 0 Q-7 -8 0 -8 Q7 -8 7 0Z', '#ff9a9a', 1.6) + R(-2.4, -.4, 4.8, 8, 2, '#fff3e0', 1.5)
              + F(-3, -4, 1.4, '#fff') + F(2.4, -5, 1, '#fff') + F(3.6, -2, .8, '#fff'), 1) + grass(22, 94, .7)
    out += creature([head, neck, body, tail] + ears + cheeks + legs, FU, (3, 26, 88, 94), inner)
    out += nose(40, 49.6, .8, '#4e3236') + L('M40 51.6 L40 53.6 M37.4 53.4 Q38.7 55.4 40 53.6 Q41.3 55.4 42.6 53.4', EYE, 1.2)
    out += face(40, 43, .74, gap=7.2, mouth=False)
    out += daisy(30, 30, 3, '#ffd6e4') + daisy(50.6, 29, 2.6, '#fff4b8', '#ff9fb8') + leaf(34, 28, -150, .35)
    return out

# ---------------------------------------------------------------- pony (Cingjing farm)
@pic('horse')
def horse():
    FU, MA = '#d1a07a', '#7b5a4f'
    head = blob([(30, 30), (41, 24.5), (52, 28), (56, 40), (54, 53), (51, 63), (42, 67.6), (33, 64.6), (29.6, 54), (28, 41)])
    ears = [spike(34, 28, -112, 10, 3.8, -1), spike(49, 27, -68, 10, 3.8, 1)]
    neck = blob([(44, 44), (58, 46), (66, 61), (50, 66)])
    body = oval(65, 69.6, 22, 13.4)
    legs = [leg(x, 72, 92, 3.8, 1.4) for x in (49, 57, 72, 80)]
    mane = blob([(35, 27), (45, 20.6), (56, 23), (63, 34), (68, 50), (64, 59), (58, 46), (50, 34), (41, 32)])
    tail = blob([(85, 62), (93, 62), (97, 74), (94, 89), (89, 80), (85, 70)])
    inner = (patch(42, 58, 12, 9.6, '#f3d3b6', .95) + patch(42, 40, 3, 9, '#fff6ec', .8) + patch(66, 81, 20, 4, DARK(FU, .3), .5)
             + ''.join(patch(x, 90.6, 4.2, 2.8, '#4e3a3a', .95) for x in (49, 57, 72, 80))
             + patch(36, 28.6, 2, 3.4, '#ffbfca', .8) + patch(48, 27.6, 2, 3.4, '#ffbfca', .8)
             + L('M42 25 Q47 29 50 35 M50 24 Q56 30 59 40 M58 30 Q63 40 64 50', mix(MA, '#ffffff', .25), 1.1)
             + L('M88 66 Q92 74 91 84 M86.4 70 Q88 76 87 82', mix(MA, '#ffffff', .25), 1)
             + strokes([(76, 74, 20), (58, 76, 150), (70, 60, -10)], DARK(FU, .4), 1, 4))
    out = ground(64, 92, 30, 3) + grass(18, 93, .9) + grass(92, 94, .7)
    out += creature([head, neck, body] + ears + legs, FU, (28, 18, 97, 93), inner, extras=[([mane, tail], MA, 1.3)])
    out += F(37.6, 59.6, 1.4, '#6a4040') + F(46.4, 59.6, 1.4, '#6a4040') + L('M38.6 63.4 Q42 65.4 45.4 63.4', EYE, 1.2)
    out += L('M31 52 Q42 55.6 53 52 M30.6 46 L31 53', '#e05a6a', 1.6) + F(31, 52.4, 1.3, '#ffd463', 1)     # little bridle
    out += face(42, 44, .64, gap=6.8, mouth=False)
    out += P('M58 58.6 Q66 55.6 76 58.6 L75 68 Q66 70.6 59 68Z', '#ff8a9a', 1.5) + sparkle(67, 63.4, 3, '#fff4b8')   # saddle pad + star
    out += L('M59 66.6 Q66 68.6 75 66.6', '#ffffff', 1.1) + daisy(54, 25, 3, '#ffd6e4')
    return out

# ---------------------------------------------------------------- rhino beetle (bug museum)
@pic('beetle')
def beetle():
    SH = '#a8604e'
    legs = L('M32 60 Q22 56 16 50 M28 70 Q18 70 10 74 M32 80 Q24 86 20 94 M68 60 Q78 56 84 50 M72 70 Q82 70 90 74 M68 80 Q76 86 80 94', LN, 2.6)
    legs += ''.join(F(x, y, 1.6, LN) for x, y in ((16, 50), (10, 74), (20, 94), (84, 50), (90, 74), (80, 94)))
    shell = oval(50, 69, 24, 24)
    pron = blob([(35, 48), (50, 41), (65, 48), (63, 56), (37, 56)])
    head = oval(50, 37.6, 13.6, 12.4)
    horn = blob([(47, 28), (45.6, 16), (41, 7), (47, 8.6), (50.6, 13), (54, 6.6), (59, 8.6), (54.4, 17), (53.6, 28)])
    inner = (L('M50 52 L50 93', DARK(SH, .4), 1.4) + patch(40, 64, 5, 14, '#ffffff', .45, 10) + patch(60, 62, 3, 9, '#ffffff', .3, -10)
             + ''.join(F(x, y, .9, LIGHT(SH, .35)) for x, y in ((38, 76), (42, 84), (60, 74), (64, 82), (58, 88)))
             + patch(50, 90, 18, 4, DARK(SH, .4), .5))
    out = at(50, 92, P('M-34 0 Q-20 -12 0 -10 Q22 -10 36 2 Q18 10 -2 8 Q-22 8 -34 0Z', '#9fdc8f', 1.8) + L('M-30 0 Q0 -2 32 2', '#6cb46a', 1.2), 1)
    out += legs
    out += creature([shell, pron], SH, (26, 41, 74, 93), inner, extras=[([head], '#c99484', 1.3)], under=[([horn], '#8c5444', 1.3)])
    out += patch(46, 33, 4, 2.4, '#ffffff', .5) + face(50, 39, .62, gap=6.4)
    out += L('M44 49 Q50 46.6 56 49', LIGHT(SH, .4), 1.2) + drop(84, 30, .9) + sparkle(16, 26, 4)
    out += L('M44 30 Q38 22 34 20 M56 30 Q62 22 66 20', LN, 1.6) + F(34, 20, 1.4, LN) + F(66, 20, 1.4, LN)
    return out

# ---------------------------------------------------------------- butterfly (flower field)
@pic('butterfly')
def butterfly():
    UP, LO = '#ffbfd9', '#bfe2ff'
    wings_up = [oval(30, 36, 20, 20.5, -25), oval(70, 36, 20, 20.5, 25)]
    wings_lo = [oval(33.6, 66, 13.4, 14.6, 20), oval(66.4, 66, 13.4, 14.6, -20)]
    body = oval(50, 63, 6.6, 16.6)
    head = oval(50, 39, 13, 12)
    inner = (patch(24, 30, 8, 7, '#ffffff', .7) + patch(76, 30, 8, 7, '#ffffff', .7) + patch(36, 44, 5, 4, G['rose'], .7) + patch(64, 44, 5, 4, G['rose'], .7)
             + ''.join(F(x, y, 1.6, '#ffffff', .95) for x, y in ((14, 26), (18, 46), (86, 26), (82, 46), (24, 72), (76, 72), (30, 78), (70, 78)))
             + patch(32, 66, 6, 6, '#ffe597', .8) + patch(68, 66, 6, 6, '#ffe597', .8)
             + L('M44 40 Q32 30 18 26 M44 44 Q32 44 16 46 M56 40 Q68 30 82 26 M56 44 Q68 44 84 46 M45 62 Q38 66 28 74 M55 62 Q62 66 72 74',
                 mix(UP, LN, .3), 1)
             + L('M45 56 L55 56 M45 63 L55 63 M45.6 70 L54.4 70', mix('#b98272', LN, .4), 1.2))
    out = creature(wings_up, UP, (8, 14, 92, 82), inner, extras=[([body], '#c08a78', 1.3), ([head], '#e6b88e', 1.3)], under=[(wings_lo, LO, 1.3)])
    out += face(50, 40.6, .66, gap=6)
    out += L('M45 29 Q40 16 33 12 M55 29 Q60 16 67 12', LN, 2) + C(33, 12, 3.2, G['rose'], 1.6) + C(67, 12, 3.2, G['rose'], 1.6)
    out += sparkle(12, 84, 4) + sparkle(90, 86, 5, '#ffd6e4') + sparkle(88, 8, 3, '#cfe8ff')
    return out

# ---------------------------------------------------------------- teddy bear (Taipei shop)
@pic('teddy')
def teddy():
    FU, CR = '#e3b58b', '#fbe4cc'
    head = oval(50, 42, 29.6, 25)
    ears = [oval(24, 22, 11, 10.4), oval(76, 22, 11, 10.4)]
    body = oval(50, 76, 23, 17.6)
    arms = [oval(27, 70, 8, 12, 35), oval(73, 70, 8, 12, -35)]
    legs = [oval(33, 88, 10.6, 9), oval(67, 88, 10.6, 9)]
    muz = oval(50, 53.6, 12, 8.6)
    pads = [oval(33, 89.6, 6.2, 5), oval(67, 89.6, 6.2, 5)]
    inner = (patch(24, 23, 5.6, 5, '#f8d3c0', .95) + patch(76, 23, 5.6, 5, '#f8d3c0', .95) + patch(50, 78, 12, 9, CR, .9)
             + L('M50 66 L50 94', DARK(FU, .45), 1.1).replace('stroke-linecap', 'stroke-dasharray="2.2 2.2" stroke-linecap')
             + L('M50 17.6 L50 30', DARK(FU, .45), 1.1).replace('stroke-linecap', 'stroke-dasharray="2.2 2.2" stroke-linecap')
             + strokes([(30, 40, -110), (70, 40, -70), (36, 30, -120), (64, 30, -60), (60, 86, 0), (38, 84, 180)], DARK(FU, .35), 1, 4))
    out = ground(50, 96, 30, 3)
    out += creature([head, body] + ears + arms + legs, FU, (13, 11, 87, 97), inner, extras=[([muz], CR, 1.3), (pads, CR, 1.2)])
    out += ''.join(F(x + dx, y, 1.5, DARK(FU, .25)) for x in (33, 67) for dx, y in ((-3.2, 86.4), (0, 85.4), (3.2, 86.4))) + F(33, 91, 2.2, DARK(FU, .25)) + F(67, 91, 2.2, DARK(FU, .25))
    out += P('M45 50 Q50 47.6 55 50 Q54 54.4 50 55 Q46 54.4 45 50Z', '#5a3a3a', 1.2) + FE(48.4, 49.6, 1.4, .8, '#fff', .75)
    out += L('M50 55 L50 57.4 M46.6 57 Q48.3 59.4 50 57.4 Q51.7 59.4 53.4 57', EYE, 1.3)
    out += face(50, 43.6, .8, gap=8.6, mouth=False)
    out += P('M38 65 L50 69.6 L62 65 L60 72.6 L50 69.6 L40 72.6Z', G['rose'], 1.5) + C(50, 69.6, 3, '#ff7fa0', 1.4)   # bow tie
    out += at(73, 70, R(-4.6, -4.6, 9.2, 9.2, 2, '#b8e0ff', 1.3) + L('M-2 -2 L2 2 M2 -2 L-2 2', LN, 1) + L('M-3.6 -3.6 L3.6 -3.6', '#ffffff', 1).replace('stroke-linecap', 'stroke-dasharray="1.4 1.4" stroke-linecap'), 1, -30)
    out += sparkle(88, 50, 4) + sparkle(10, 52, 3, '#ffd6e4')
    return out

# ---------------------------------------------------------------- airbrushed edges on every outlined shape (objects too)
import chibi as _chibi
def _st(fill, w=2.6):
    f = f'fill="{shade(fill)}" stroke="{LN}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
    if isinstance(fill, str) and fill.startswith('#') and len(fill) == 7 and w >= 2.2:
        f += f' filter="url(#{edge_filter(mix(fill, "#8a3a2c", .55), .7)})"'
    return f
_chibi.st = _st

import chibi_deco  # noqa: E402,F401  (object detail pass)
