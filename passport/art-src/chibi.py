# Chibi art kit for the Taiwan Passport app: warm brown outline, soft airbrushed pastel shading, low wide maroon eyes,
# fuzzy blush, fur tufts and little paw details (style the family chose from reference sheets of chibi animals).
# Every picture is drawn in a 100 x 100 box. Used by make_icons.py (bingo/sticker pictures) and map_art.py (map scenes).
import math

LN, EYE, BLUSH = '#8a4a3c', '#5a2422', '#ff8fa0'
PAL = dict(pink='#ffc2d4', rose='#ff94b0', red='#ff8080', coral='#ff9f8a', peach='#ffd3b0', orange='#ffb672', butter='#ffe597',
           yellow='#ffd463', mint='#b4ecd0', green='#9edc9a', leaf='#7fca86', teal='#94dcd6', sky='#b8e0ff', blue='#8ec8ff',
           lilac='#dccbff', purple='#bba4f2', cream='#fff7e8', white='#ffffff', tan='#e8c39e', brown='#cfa07c', cocoa='#a97c63',
           gray='#e3e6ee', slate='#a9b2c6', navy='#7d8fd8', water='#cdeeff')
G = PAL

DEFS = {}   # gradients/filters used by the current picture; writers put them in <defs>
def _rgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def mix(a, b, t): return '#' + ''.join(f'{round(x + (y - x) * t):02x}' for x, y in zip(_rgb(a), _rgb(b)))
def shade(fill):
    """Soft airbrushed fill: lighter in the middle, a warm rosy edge."""
    if not (isinstance(fill, str) and fill.startswith('#') and len(fill) == 7): return fill
    k = 'g' + fill[1:].lower()
    if k not in DEFS:
        DEFS[k] = (f'<radialGradient id="{k}" cx=".4" cy=".34" r=".78"><stop offset="0" stop-color="{mix(fill, "#ffffff", .5)}"/>'
                   f'<stop offset=".62" stop-color="{fill}"/><stop offset="1" stop-color="{mix(fill, "#c47a6a", .28)}"/></radialGradient>')
    return f'url(#{k})'
def soft_filter():
    DEFS.setdefault('soft', '<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.5"/></filter>')
    DEFS.setdefault('softer', '<filter id="softer" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>')
def st(fill, w=2.6): return f'fill="{shade(fill)}" stroke="{LN}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def P(d, fill, w=2.6): return f'<path {st(fill, w)} d="{d}"/>'
def C(cx, cy, r, fill, w=2.6): return f'<circle {st(fill, w)} cx="{cx:.1f}" cy="{cy:.1f}" r="{r}"/>'
def E(cx, cy, rx, ry, fill, w=2.6, rot=0):
    t = f' transform="rotate({rot} {cx} {cy})"' if rot else ''
    return f'<ellipse {st(fill, w)} cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx}" ry="{ry}"{t}/>'
def R(x, y, w, h, rx, fill, sw=2.6): return f'<rect {st(fill, sw)} x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}"/>'
def L(d, col=LN, w=2.6): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def F(cx, cy, r, fill, op=1): return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{fill}"{f" opacity=\"{op}\"" if op != 1 else ""}/>'
def FE(cx, cy, rx, ry, fill, op=1, rot=0):
    t = f' transform="rotate({rot} {cx} {cy})"' if rot else ''
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx}" ry="{ry}" fill="{fill}"{f" opacity=\"{op}\"" if op != 1 else ""}{t}/>'
def at(x, y, inner, s=1, r=0):
    return f'<g transform="translate({x} {y}){f" scale({s})" if s != 1 else ""}{f" rotate({r})" if r else ""}">{inner}</g>'
def blush(x, y, rx, ry, col=BLUSH, op=.8):
    soft_filter(); return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{col}" opacity="{op}" filter="url(#soft)"/>'
def patch(x, y, rx, ry, col, op=.85, rot=0):
    """Soft-edged marking (fur patch, shading) like an airbrushed colour spot."""
    soft_filter(); t = f' transform="rotate({rot} {x} {y})"' if rot else ''
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" fill="{col}" opacity="{op}" filter="url(#soft)"{t}/>'
def tuft(x, y, s=1, r=0, col=None):
    """A little fluffy fur zigzag."""
    return at(x, y, L('M-6 0 L-3.5 2.6 L-1 0 L1.5 2.6 L4 0 L6 2', col or LN, 1.6), s, r)
def fur(x, y, s=1, r=0, col=None):
    """Two short curved fur strokes."""
    return at(x, y, L('M0 0 Q2 -2.5 4.5 -3 M3 3 Q5 .5 7.5 0', col or mix(LN, '#ffffff', .35), 1.3), s, r)
def toes(x, y, s=1, col=None):
    """Two tiny toe lines on a paw."""
    return at(x, y, L('M-2.6 -2.4 L-2.2 0.4 M2.6 -2.4 L2.2 0.4', col or LN, 1.4), s)
def shine(x, y, rx=3, ry=5.5, r=-25): return FE(x, y, rx, ry, '#ffffff', .75, r)
def sparkle(x, y, r=6, fill=None):
    k = r * .28
    return P(f'M{x} {y - r} Q{x + k} {y - k} {x + r} {y} Q{x + k} {y + k} {x} {y + r} Q{x - k} {y + k} {x - r} {y} Q{x - k} {y - k} {x} {y - r}Z', fill or G['butter'], 2)

def face(x, y, s=1, mood='smile', gap=7, mouth=True):
    """Kawaii face: big shiny eyes, rosy cheeks, tiny mouth. moods: smile, open, cat, happy, sleep, wow."""
    s *= 1.32; ex, out = gap * s * 1.05, ''
    for sx in (-1, 1):
        cx = x + sx * ex
        if mood in ('happy',):
            out += L(f'M{cx - 3*s:.1f} {y + 1*s:.1f} Q{cx:.1f} {y - 3.5*s:.1f} {cx + 3*s:.1f} {y + 1*s:.1f}', EYE, 2.2 * s)
        elif mood == 'sleep':
            out += L(f'M{cx - 3*s:.1f} {y:.1f} Q{cx:.1f} {y + 3*s:.1f} {cx + 3*s:.1f} {y:.1f}', EYE, 2.2 * s)
        else:
            DEFS.setdefault('eyeg', '<linearGradient id="eyeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e0f12"/>'
                            f'<stop offset=".55" stop-color="{EYE}"/><stop offset="1" stop-color="#b0545a"/></linearGradient>')
            out += (FE(cx, y, 3.5 * s, 4.0 * s, 'url(#eyeg)')
                    + L(f'M{cx - 3.6*s:.1f} {y - .6*s:.1f} Q{cx - 2.6*s:.1f} {y - 4.3*s:.1f} {cx + .2*s:.1f} {y - 4.1*s:.1f}', EYE, .9 * s)
                    + F(cx - 1.05 * s, y - 1.35 * s, 1.25 * s, '#fff') + F(cx + 1.3 * s, y + 1.6 * s, .55 * s, '#fff', .85)
                    + F(cx + 1.6 * s, y - 2 * s, .3 * s, '#fff', .9))
        out += blush(x + sx * (ex + 2.4 * s), y + 3.6 * s, 4.8 * s, 3.2 * s)
    if not mouth: return out
    m = y + 4.2 * s
    if mood == 'open' or mood == 'wow':
        out += (f'<path d="M{x - 2.4*s:.1f} {m:.1f} Q{x:.1f} {m + 5*s:.1f} {x + 2.4*s:.1f} {m:.1f}Z" fill="#c8505a" stroke="{EYE}" stroke-width="{1.3*s:.1f}" stroke-linejoin="round"/>'
                + f'<ellipse cx="{x:.1f}" cy="{m + 2.6*s:.1f}" rx="{1.4*s:.1f}" ry="{1*s:.1f}" fill="#ff9aa8"/>')
    elif mood == 'cat':
        out += L(f'M{x - 3*s:.1f} {m:.1f} Q{x - 1.5*s:.1f} {m + 2.4*s:.1f} {x:.1f} {m:.1f} Q{x + 1.5*s:.1f} {m + 2.4*s:.1f} {x + 3*s:.1f} {m:.1f}', EYE, 1.6 * s)
    elif mood == 'sleep':
        out += FE(x, m + .8 * s, 1.3 * s, 1.6 * s, EYE)
    else:
        out += L(f'M{x - 2.4*s:.1f} {m - .2*s:.1f} Q{x - 1.2*s:.1f} {m + 1.8*s:.1f} {x:.1f} {m:.1f} Q{x + 1.2*s:.1f} {m + 1.8*s:.1f} {x + 2.4*s:.1f} {m - .2*s:.1f}', EYE, 1.25 * s)
    return out

def cloud(x, y, s=1, fill='#ffffff', mood=None):
    body = P('M-26 10 Q-34 -2 -20 -6 Q-16 -20 -1 -16 Q8 -26 20 -14 Q34 -14 31 0 Q38 10 26 12 Z', fill, 3 / s)
    return at(x, y, body + (face(0, -1, .72, mood) if mood else ''), s)

def leaf(x, y, r=0, s=1, fill=None):
    return at(x, y, P('M0 0 Q8 -10 18 -4 Q10 6 0 0Z', fill or G['leaf'], 2.4) + L('M2 -1 L13 -4', '#5aa564', 1.6), s, r)

# ---------------------------------------------------------------- the pictures (slug -> svg inner, 100 x 100)
D = {}
def pic(*names):
    def reg(f):
        for n in names: D[n] = f
        return f
    return reg

@pic('plane')
def plane():
    return (cloud(26, 80, .5) + cloud(80, 84, .38) + '<g transform="rotate(-12 52 50)">'
            + P('M24 46 L14 24 Q22 20 32 38Z', G['rose'])
            + P('M42 52 L30 76 Q38 80 46 76 L62 56Z', G['sky'])
            + P('M16 52 Q14 38 30 38 L64 38 Q90 38 92 51 Q90 64 64 64 L30 64 Q16 64 16 52Z', G['white'])
            + P('M46 44 L40 30 Q46 28 52 34 L58 44Z', G['sky'], 2.6)
            + ''.join(C(x, 50, 3.4, G['blue'], 2) for x in (28, 38, 48))
            + face(74, 49, .72) + shine(30, 42, 2, 6, 80) + '</g>')

@pic('suitcase')
def suitcase():
    return (L('M38 28 L38 18 Q38 13 44 13 L56 13 Q62 13 62 18 L62 28', LN, 4.5) + R(18, 26, 64, 58, 14, G['pink'])
            + L('M18 40 L82 40', G['rose'], 3) + C(29, 91, 5, G['slate'], 2.5) + C(71, 91, 5, G['slate'], 2.5)
            + R(18, 26, 64, 58, 14, 'none') + face(50, 60, 1.05) + sparkle(70, 34, 5) + shine(26, 50, 2.5, 6, 0))

@pic('butterfly')
def butterfly():
    return (E(30, 34, 18, 20, G['lilac'], 3, -25) + E(70, 34, 18, 20, G['lilac'], 3, 25)
            + E(33, 64, 13, 14, G['pink'], 3, 20) + E(67, 64, 13, 14, G['pink'], 3, -20)
            + F(26, 30, 5, '#fff', .8) + F(74, 30, 5, '#fff', .8) + F(31, 66, 4, G['rose'], .7) + F(69, 66, 4, G['rose'], .7)
            + E(50, 62, 7, 16, G['cocoa']) + C(50, 38, 13, G['brown']) + face(50, 38, .78, gap=6)
            + L('M45 27 Q40 14 33 12 M55 27 Q60 14 67 12', LN, 2.6) + C(33, 12, 3, G['rose'], 2) + C(67, 12, 3, G['rose'], 2))

@pic('slide')
def slide():
    return (L('M22 90 L22 30 M36 90 L36 30', G['teal'], 7) + L('M22 90 L22 30 M36 90 L36 30', LN, 1.2)
            + L('M22 46 L36 46 M22 60 L36 60 M22 74 L36 74', LN, 3)
            + P('M34 28 L44 28 Q62 30 70 58 Q76 80 94 82 L94 90 Q68 90 60 64 Q52 38 34 36Z', G['butter'])
            + R(16, 22, 26, 9, 4.5, G['rose']) + face(70, 70, .62, 'happy', 6) + sparkle(80, 22, 6))

@pic('cloud')
def cloud_pic():
    return cloud(50, 52, 1.3, mood='smile') + sparkle(84, 24, 6) + sparkle(16, 30, 4, G['pink'])

@pic('pilot')
def pilot():
    skin, hair = '#c98d68', '#4a3340'
    return (P('M30 96 Q30 74 50 72 Q70 74 70 96Z', G['navy']) + P('M44 74 L50 84 L56 74Z', G['white'], 2.4)
            + C(22, 52, 9, hair, 2.6) + C(78, 52, 9, hair, 2.6)
            + E(50, 52, 29, 26, skin) + P('M22 50 Q24 30 50 30 Q76 30 78 50 Q66 40 50 42 Q34 40 22 50Z', hair, 2.6)
            + P('M20 36 Q50 4 80 36 Q50 28 20 36Z', G['navy']) + P('M18 36 Q50 26 82 36 Q84 42 78 42 Q50 34 22 42 Q16 42 18 36Z', '#5f6fb8')
            + P('M42 18 Q50 14 58 18 L56 24 Q50 22 44 24Z', G['yellow'], 2.2) + face(50, 58, 1.05) + shine(36, 48, 2, 3))

@pic('7-eleven')
def shop():
    return (R(14, 38, 72, 50, 8, G['cream']) + P('M10 26 Q50 18 90 26 L90 40 L10 40Z', G['white'])
            + L('M12 31 L88 31', G['orange'], 4) + L('M12 36 L88 36', G['green'], 4)
            + R(22, 58, 20, 30, 6, G['sky'], 2.6) + R(52, 52, 26, 22, 6, G['sky'], 2.6) + F(38, 74, 2, LN)
            + face(65, 63, .62) + L('M8 88 L92 88', LN, 3) + sparkle(84, 14, 5))

@pic('moon')
def moon():
    return (P('M60 12 Q26 18 26 52 Q28 88 64 88 Q40 80 38 52 Q38 26 60 12Z', G['butter']) + face(37, 52, .7, 'sleep', 5.5)
            + sparkle(74, 30, 7) + sparkle(82, 60, 5) + sparkle(64, 46, 4, G['pink']) + L('M70 78 L76 72', LN, 0))

@pic('bus')
def bus():
    return (R(8, 26, 84, 52, 16, G['butter']) + P('M8 60 L92 60 L92 66 Q92 78 80 78 L20 78 Q8 78 8 66Z', G['orange'], 0)
            + R(8, 26, 84, 52, 16, 'none') + ''.join(R(x, 34, 14, 15, 5, G['sky'], 2.6) for x in (16, 34, 52))
            + face(79, 46, .7, gap=6) + C(28, 79, 8, G['slate']) + C(72, 79, 8, G['slate']) + F(28, 79, 3, G['white']) + F(72, 79, 3, G['white']))

@pic('strawberry')
def strawberry(mood='smile'):
    seeds = ''.join(FE(x, y, 1.4, 2.1, '#fff3c2') for x, y in ((30, 46), (70, 46), (24, 60), (76, 60), (36, 76), (64, 76), (50, 84)))
    return (P('M50 92 C14 80 10 46 24 34 C34 26 66 26 76 34 C90 46 86 80 50 92Z', G['red']) + seeds
            + P('M50 30 L32 22 L40 34 L26 40 L50 36 L74 40 L60 34 L68 22Z', G['leaf'], 2.6) + L('M50 30 Q52 18 58 14', LN, 3)
            + face(50, 58, 1.1, mood) + shine(28, 50, 3, 7, 20))

@pic('goose')
def goose():
    return (E(56, 66, 30, 22, G['white']) + P('M74 58 Q92 54 90 70 Q84 66 76 68Z', G['white'], 2.6)
            + L('M44 68 Q56 76 68 68', G['gray'], 3) + L('M46 88 L44 95 M60 88 L62 95', G['orange'], 4)
            + C(36, 38, 20, G['white']) + P('M14 38 Q6 40 6 44 Q12 46 18 44Z', G['orange'], 2.6) + face(36, 38, .85, 'cat', 6))

@pic('beetle')
def beetle():
    return (L('M30 58 L18 52 M30 70 L16 74 M36 80 L26 92 M70 58 L82 52 M70 70 L84 74 M64 80 L74 92', LN, 3)
            + E(50, 68, 24, 24, G['cocoa']) + L('M50 46 L50 92', LN, 2.4) + shine(40, 64, 3, 8, 0) + shine(60, 64, 3, 8, 0)
            + C(50, 36, 18, G['brown']) + P('M47 20 Q44 4 54 2 Q52 12 55 20Z', G['cocoa'], 2.6) + face(50, 38, .78, gap=6))

@pic('mountain')
def mountain():
    return (P('M4 86 Q20 40 36 34 Q50 40 64 86Z', G['green']) + P('M30 86 Q50 22 64 18 Q80 24 96 86Z', G['leaf'])
            + P('M53 30 Q64 14 75 30 Q70 34 64 30 Q58 34 53 30Z', G['white'], 2.4)
            + face(64, 58, .9) + cloud(22, 22, .4) + L('M2 86 L98 86', LN, 3))

@pic('scooter')
def scooter():
    return (C(24, 76, 11, G['slate']) + C(78, 76, 11, G['slate']) + F(24, 76, 4, G['white']) + F(78, 76, 4, G['white'])
            + P('M14 66 Q16 50 34 52 L58 52 Q66 50 70 40 L74 24 L82 26 L80 52 Q90 62 82 68 L24 68 Q14 68 14 66Z', G['pink'])
            + R(28, 44, 30, 9, 4.5, G['cocoa'], 2.6) + L('M70 22 L90 18', LN, 4.5) + C(84, 34, 4, G['butter'], 2.2)
            + face(50, 60, .58, gap=6))

@pic('chocolate')
def chocolate():
    return (R(20, 16, 60, 70, 10, G['cocoa']) + ''.join(R(27 + 16 * c, 23 + 15 * r, 12, 11, 3, '#8f644e', 2) for r in range(2) for c in range(3))
            + P('M16 54 L84 54 L84 82 Q84 92 74 92 L26 92 Q16 92 16 82Z', G['pink']) + L('M16 64 L84 64', G['rose'], 3)
            + face(50, 76, .8) + sparkle(84, 18, 5))

@pic('hot-pot')
def hot_pot():
    return (L('M30 26 Q24 18 30 10 M50 22 Q44 14 50 6 M70 26 Q64 18 70 10', G['slate'], 3)
            + E(50, 44, 40, 11, G['gray']) + E(50, 44, 33, 7, G['coral'], 2.2)
            + C(36, 42, 5, G['green'], 2) + C(54, 41, 4.5, G['butter'], 2) + C(64, 44, 4, G['cream'], 2)
            + P('M10 44 Q12 86 50 86 Q88 86 90 44', G['sky']) + L('M6 48 L0 44 M94 48 L100 44', LN, 4.5) + face(50, 64, .95))

@pic('fog')
def fog():
    return (P('M6 74 Q22 34 40 32 Q56 36 70 74Z', G['mint']) + P('M38 74 Q56 40 70 40 Q84 44 96 74Z', G['green'])
            + face(40, 54, .7, 'sleep', 6) + L('M8 58 L52 58 M44 70 L94 70 M12 82 L70 82 M30 94 L86 94', LN, 10)
            + L('M8 58 L52 58 M44 70 L94 70 M12 82 L70 82 M30 94 L86 94', '#f4f6fb', 5.5))

@pic('sheep')
def sheep(face_col='#fff0e4'):
    fluff = ''.join(C(50 + 24 * math.cos(a), 56 + 18 * math.sin(a), 13, G['white']) for a in [i * math.pi / 4 for i in range(8)])
    return (L('M38 76 L38 90 M50 78 L50 92 M62 76 L62 90', LN, 5) + fluff + E(50, 56, 26, 19, G['white'], 0)
            + E(28, 46, 7, 4.5, face_col, 2.6, -30) + E(72, 46, 7, 4.5, face_col, 2.6, 30)
            + E(50, 50, 17, 15, face_col) + ''.join(C(42 + 8 * i, 34, 5.5, G['white'], 2.4) for i in range(3)) + face(50, 52, .82, gap=6))

@pic('horse')
def horse():
    return (L('M40 80 L40 94 M64 80 L64 94', LN, 6) + E(52, 76, 22, 13, G['tan'])
            + P('M70 74 Q86 70 88 84 Q80 80 74 82Z', G['lilac'], 2.6)
            + E(44, 44, 26, 24, G['tan']) + E(30, 52, 12, 9, '#f4d9bf', 2.6)
            + P('M48 22 Q64 16 70 30 Q72 48 64 62 Q62 44 52 34Z', G['lilac']) + P('M54 20 L60 8 L64 24Z', G['tan'], 2.6)
            + P('M34 20 L36 8 L44 22Z', G['tan'], 2.6) + face(44, 42, .82, gap=7) + F(27, 52, 1.4, LN) + F(33, 52, 1.4, LN))

@pic('flower')
def flower():
    pet = ''.join(E(50 + 17 * math.cos(a), 40 + 17 * math.sin(a), 12, 12, G['pink']) for a in [i * 2 * math.pi / 5 - math.pi / 2 for i in range(5)])
    return (L('M50 58 Q52 76 50 94', G['leaf'], 5) + P('M50 80 Q34 66 26 76 Q38 86 50 80Z', G['leaf'], 2.4)
            + P('M50 72 Q64 58 74 66 Q64 78 50 72Z', G['leaf'], 2.4) + pet + C(50, 40, 12, G['butter']) + face(50, 40, .62, gap=5))

@pic('bridge')
def bridge():
    return (P('M2 76 Q50 96 98 76 L98 98 L2 98Z', G['sky'], 2.6) + L('M14 88 Q20 84 26 88 M64 90 Q70 86 76 90', G['white'], 2.4)
            + L('M16 72 L16 50 M84 72 L84 50', LN, 3) + P('M8 66 Q50 18 92 66 L92 74 Q50 32 8 74Z', G['coral'])
            + R(4, 50, 92, 10, 5, G['rose']) + face(50, 64, .7, 'happy', 6))

@pic('cowboy-hat')
def cowboy_hat():
    return (P('M6 64 Q50 86 94 64 Q98 54 88 56 Q50 68 12 56 Q2 54 6 64Z', G['brown'])
            + P('M26 62 Q22 26 38 24 Q50 32 62 24 Q78 26 74 62 Q50 68 26 62Z', G['tan'])
            + P('M26 54 Q50 60 74 54 L74 62 Q50 68 26 62Z', G['rose'], 2.4) + face(50, 40, .78) + sparkle(84, 26, 5))

@pic('fountain')
def fountain():
    return (L('M50 30 Q34 28 28 46 M50 30 Q66 28 72 46 M50 30 L50 16', G['blue'], 3.4) + C(50, 13, 4.5, G['sky'], 2.2)
            + C(24, 52, 3, G['sky'], 2) + C(76, 52, 3, G['sky'], 2) + E(50, 48, 28, 6, G['gray']) + R(44, 48, 12, 20, 3, G['gray'])
            + E(50, 72, 40, 9, G['water']) + P('M10 72 Q10 92 50 92 Q90 92 90 72', G['gray']) + face(50, 82, .62, gap=6))

@pic('pine-tree')
def pine():
    return (R(44, 78, 12, 14, 3, G['cocoa']) + P('M50 6 Q60 22 72 34 L62 34 Q72 48 82 58 L68 58 Q78 70 88 80 L12 80 Q22 70 32 58 L18 58 Q28 48 38 34 L28 34 Q40 22 50 6Z', G['leaf'])
            + face(50, 58, .8) + F(36, 42, 3, G['red']) + F(64, 70, 3, G['butter']) + F(58, 30, 3, G['blue']) + sparkle(50, 6, 6))

@pic('scarf')
def scarf():
    stripes = L('M28 40 L28 52 M40 44 L40 56 M60 44 L60 56 M72 40 L72 52', G['white'], 3)
    return (P('M16 34 Q50 52 84 34 L84 48 Q50 66 16 48Z', G['red']) + stripes + P('M58 50 L72 50 L78 88 L60 90Z', G['red'])
            + L('M60 64 L74 64 M61 76 L76 76', G['white'], 3) + L('M62 90 L62 96 M69 90 L69 96 M76 89 L77 95', LN, 2.6)
            + C(52, 50, 13, G['rose']) + face(52, 50, .52, gap=6) + sparkle(22, 20, 5))

@pic('teapot')
def teapot():
    return (P('M26 50 Q8 46 10 62 Q12 74 28 70', 'none', 7) + L('M26 50 Q8 46 10 62 Q12 74 28 70', G['sky'], 3.2)
            + P('M74 58 Q88 52 90 36 L96 38 Q96 64 76 72Z', G['white']) + E(50, 62, 28, 24, G['white'])
            + P('M34 42 Q50 26 66 42Z', G['white']) + C(50, 30, 5, G['blue'], 2.4) + L('M26 68 Q50 78 74 68', G['blue'], 2.4)
            + face(50, 58, .9) + shine(34, 54, 2.5, 5))

@pic('vase')
def vase():
    return (L('M44 16 Q40 6 32 4 M56 16 Q62 6 70 6', G['leaf'], 3) + C(32, 6, 5, G['butter'], 2) + C(70, 6, 5, G['pink'], 2)
            + P('M40 14 L60 14 L58 24 Q86 40 80 66 Q74 92 50 92 Q26 92 20 66 Q14 40 42 24Z', G['rose'])
            + L('M24 76 Q50 88 76 76', G['white'], 3) + face(50, 54, 1.0) + shine(32, 48, 3, 7, 15))

@pic('duckling')
def duckling():
    return (L('M8 86 Q18 80 28 86 Q38 92 48 86 Q58 80 68 86 Q78 92 92 86', G['blue'], 3) + E(56, 68, 28, 18, G['butter'])
            + P('M78 62 Q92 56 90 70 Q84 68 80 70Z', G['butter'], 2.6) + P('M44 66 Q56 58 66 68 Q56 74 44 66Z', G['yellow'], 2.4)
            + C(38, 42, 20, G['butter']) + P('M18 44 Q8 46 8 50 Q14 54 20 50Z', G['orange'], 2.6) + P('M36 22 Q38 14 44 18 Q40 22 36 22Z', G['butter'], 2)
            + face(38, 42, .8, gap=6))

@pic('egg')
def egg():
    return (P('M10 76 Q50 100 90 76 Q84 60 50 62 Q16 60 10 76Z', G['tan']) + L('M18 76 L30 70 M40 80 L52 72 M62 80 L76 72', G['cocoa'], 2.4)
            + P('M50 10 Q76 12 78 48 Q78 76 50 78 Q22 76 22 48 Q24 12 50 10Z', G['cream']) + face(50, 48, .95) + shine(38, 30, 3, 7, 20))

@pic('long-tunnel')
def tunnel():
    return (P('M4 88 Q4 22 50 14 Q96 22 96 88Z', G['green']) + P('M18 88 L18 58 Q50 18 82 58 L82 88Z', G['gray'])
            + P('M28 88 L28 62 Q50 36 72 62 L72 88Z', '#5c4a5a') + F(43, 76, 4.5, G['butter']) + F(57, 76, 4.5, G['butter'])
            + face(50, 28, .7, gap=6) + sparkle(84, 14, 5))

@pic('kumquat')
def kumquat():
    return (P('M50 22 Q70 4 86 14 Q72 28 50 22Z', G['leaf'], 2.6) + C(34, 58, 19, G['orange']) + C(68, 64, 18, G['orange'])
            + face(34, 60, .72, gap=6) + face(68, 66, .68, 'happy', 6) + shine(24, 50, 2.5, 5) + shine(58, 56, 2.5, 5)
            + F(36, 40, 1.8, LN) + F(68, 47, 1.8, LN))

@pic('rice-field')
def rice_field():
    sprouts = ''.join(L(f'M{x} {y} L{x} {y - 12} M{x} {y - 4} Q{x - 6} {y - 10} {x - 7} {y - 15} M{x} {y - 4} Q{x + 6} {y - 10} {x + 7} {y - 15}', '#5aa564', 2.6)
                      for x in range(14, 96, 18) for y in (64, 78, 92))
    return (R(2, 52, 96, 44, 6, G['water'], 2.6) + sprouts + P('M2 54 Q28 32 52 46 Q74 30 98 44 L98 54Z', G['green'])
            + C(76, 22, 12, G['butter']) + face(76, 22, .55, 'happy', 5))

@pic('train')
def train():
    return (L('M2 90 L98 90', LN, 3) + P('M6 34 L78 34 Q94 34 94 54 L94 78 L6 78Z', G['white'])
            + R(6, 62, 88, 8, 0, G['teal'], 0) + P('M6 34 L78 34 Q94 34 94 54 L94 78 L6 78Z', 'none')
            + ''.join(R(x, 40, 13, 13, 4, G['sky'], 2.4) for x in (12, 30, 48)) + face(78, 52, .66, gap=6)
            + C(22, 82, 6, G['slate'], 2.6) + C(70, 82, 6, G['slate'], 2.6))

@pic('rain')
def rain():
    drops = ''.join(P(f'M{x} {y} Q{x + 8} {y + 11} {x} {y + 16} Q{x - 8} {y + 11} {x} {y}Z', G['blue'], 2.4) for x, y in ((26, 62), (50, 70), (74, 62)))
    return cloud(50, 38, 1.25, '#eef1f8', 'smile') + drops + sparkle(14, 80, 4, G['sky'])

@pic('capybara')
def capybara():
    return (E(52, 70, 36, 20, G['brown']) + L('M30 86 L30 94 M70 86 L70 94', LN, 5)
            + E(38, 52, 26, 22, G['brown']) + E(20, 56, 13, 11, G['tan'], 2.6) + C(30, 32, 6, G['brown'], 2.6) + C(52, 32, 6, G['brown'], 2.6)
            + F(17, 54, 1.4, LN) + F(23, 54, 1.4, LN) + face(42, 48, .78, 'happy', 6)
            + C(42, 18, 10, G['yellow']) + leaf(44, 9, -30, .7))

@pic('goat')
def goat():
    return (L('M40 78 L40 94 M54 80 L54 94 M68 78 L68 94', LN, 5) + E(56, 72, 24, 15, G['white'])
            + P('M78 66 Q88 60 86 72Z', G['white'], 2.4)
            + E(22, 44, 10, 5, G['white'], 2.6, 30) + E(66, 44, 10, 5, G['white'], 2.6, -30)
            + C(44, 46, 22, G['white']) + P('M34 28 Q30 16 38 12 Q38 20 40 26Z', G['tan'], 2.4) + P('M54 28 Q58 16 50 12 Q50 20 48 26Z', G['tan'], 2.4)
            + face(44, 48, .82, gap=7) + P('M40 64 Q44 74 48 64Z', G['white'], 2))

@pic('deer')
def deer():
    spots = ''.join(F(x, y, 2.6, G['cream']) for x, y in ((50, 66), (62, 70), (70, 64)))
    return (L('M46 80 L46 94 M58 82 L58 94 M70 80 L70 94', LN, 5) + E(60, 72, 20, 13, G['brown']) + spots
            + E(22, 34, 10, 5, G['brown'], 2.6, 30) + E(66, 34, 10, 5, G['brown'], 2.6, -30)
            + L('M34 22 Q30 10 22 8 M30 14 L24 18 M54 22 Q58 10 66 8 M58 14 L64 18', G['cocoa'], 3.4)
            + C(44, 44, 21, G['brown']) + E(44, 54, 10, 7, G['cream'], 2.4) + face(44, 42, .8, gap=7) + F(44, 51, 2, LN))

@pic('taxi')
def taxi():
    return (P('M8 72 L8 56 Q10 46 24 44 L32 30 Q34 26 40 26 L62 26 Q68 26 70 30 L78 44 Q92 46 92 56 L92 72Z', G['yellow'])
            + P('M36 32 L46 32 L46 44 L30 44Z', G['sky'], 2.4) + P('M52 32 L64 32 L70 44 L52 44Z', G['sky'], 2.4) + R(40, 16, 20, 9, 4, G['white'], 2.4)
            + face(50, 58, .66, gap=7) + C(26, 74, 9, G['slate']) + C(74, 74, 9, G['slate']) + F(26, 74, 3, '#fff') + F(74, 74, 3, '#fff'))

@pic('lantern')
def lantern():
    return (L('M50 2 L50 12', LN, 3) + R(38, 10, 24, 8, 4, G['butter'], 2.4) + E(50, 48, 32, 32, G['red'])
            + L('M50 16 Q32 48 50 80 M50 16 Q68 48 50 80', '#ff6a6a', 2.4) + R(38, 76, 24, 8, 4, G['butter'], 2.4)
            + L('M44 86 L42 96 M50 86 L50 98 M56 86 L58 96', G['yellow'], 3) + E(50, 48, 18, 14, G['red'], 0) + face(50, 50, .95) + shine(32, 40, 3, 7, 10))

@pic('bubble-tea')
def bubble_tea():
    pearls = ''.join(F(x, y, 4.6, '#6b4a4a') + F(x - 1.4, y - 1.4, 1.2, '#fff', .8) for x, y in ((36, 84), (48, 86), (60, 84), (66, 76), (42, 76), (54, 78)))
    return (L('M60 2 L54 30', LN, 8) + L('M60 2 L54 30', G['pink'], 4.4) + P('M22 28 L78 28 L72 92 Q72 96 66 96 L34 96 Q28 96 28 92Z', '#f7e1c6')
            + pearls + P('M18 20 Q50 12 82 20 L82 30 L18 30Z', G['cream']) + face(50, 52, .95) + shine(30, 44, 2.5, 7, 0))

@pic('snack-stick')
def snack_stick():
    return (L('M20 94 L78 8', G['tan'], 5) + C(32, 74, 12, G['coral']) + C(46, 52, 13, G['red']) + C(60, 30, 12, G['coral'])
            + face(46, 52, .66, gap=5) + shine(40, 46, 2, 4) + shine(26, 68, 2, 4) + shine(54, 24, 2, 4))

@pic('umbrella')
def umbrella():
    return (L('M50 50 L50 86 Q50 96 40 94', LN, 4.5) + P('M6 52 Q8 12 50 10 Q92 12 94 52 Q83 44 72 52 Q61 44 50 52 Q39 44 28 52 Q17 44 6 52Z', G['sky'])
            + P('M28 52 Q30 18 50 10 Q42 30 40 48Z', G['pink'], 2.4) + P('M72 52 Q70 18 50 10 Q58 30 60 48Z', G['butter'], 2.4)
            + face(50, 34, .78) + C(50, 8, 3, G['rose'], 2))

@pic('milk-bottle')
def milk():
    return (P('M40 8 Q50 2 60 8 L60 18 L40 18Z', G['pink']) + R(34, 16, 32, 10, 4, G['sky'])
            + P('M34 26 L66 26 L70 88 Q70 96 62 96 L38 96 Q30 96 30 88Z', G['white']) + R(34, 46, 32, 24, 6, G['sky'], 2.4)
            + face(50, 58, .7, gap=6) + shine(38, 82, 2, 6, 0))

@pic('ferris-wheel')
def ferris():
    ang = [i * math.pi / 4 for i in range(8)]
    cols = [G['pink'], G['butter'], G['sky'], G['mint'], G['lilac'], G['orange'], G['rose'], G['teal']]
    return (L('M34 94 L50 46 L66 94', LN, 4.5) + f'<circle fill="none" stroke="{LN}" stroke-width="3.4" cx="50" cy="44" r="34"/>'
            + ''.join(L(f'M50 44 L{50 + 34 * math.cos(a):.1f} {44 + 34 * math.sin(a):.1f}', LN, 1.8) for a in ang)
            + ''.join(C(50 + 34 * math.cos(a), 44 + 34 * math.sin(a), 7.5, c, 2.4) for a, c in zip(ang, cols))
            + C(50, 44, 12, G['butter']) + face(50, 44, .6, gap=5))

@pic('carousel')
def carousel():
    return (P('M8 36 Q50 0 92 36Z', G['pink']) + L('M8 36 Q18 44 29 36 Q39 44 50 36 Q61 44 71 36 Q82 44 92 36', LN, 3) + sparkle(50, 6, 6)
            + L('M22 40 L22 84 M78 40 L78 84 M50 40 L50 52', G['butter'], 4) + L('M22 40 L22 84 M78 40 L78 84', LN, 1)
            + P('M32 66 Q34 54 48 56 L60 56 Q66 52 70 58 L68 66 L36 68Z', G['white'], 2.6) + C(66, 54, 7, G['white'], 2.6)
            + P('M62 48 Q66 44 72 50', G['lilac'], 2.4) + F(68, 53, 1.4, EYE) + L('M40 68 L38 78 M60 68 L62 78', LN, 2.6)
            + P('M8 84 L92 84 L88 94 L12 94Z', G['lilac']))

@pic('mrt-train')
def mrt():
    return (P('M20 14 Q50 4 80 14 L84 82 Q50 92 16 82Z', G['white']) + P('M26 20 Q50 12 74 20 L76 46 L24 46Z', G['sky'], 2.6)
            + R(26, 70, 48, 6, 3, G['blue'], 0) + face(50, 58, .78) + C(26, 76, 4, G['butter'], 2) + C(74, 76, 4, G['butter'], 2)
            + L('M28 88 L22 98 M72 88 L78 98', LN, 3.4) + shine(32, 28, 2, 6, 0))

@pic('taipei-101')
def taipei101():
    secs = ''.join(P(f'M38 {72 - 10 * i} L62 {72 - 10 * i} L59 {63 - 10 * i} L41 {63 - 10 * i}Z', G['teal'], 2.4) for i in range(5))
    return (L('M50 14 L50 2', LN, 3.4) + R(44, 13, 12, 10, 3, G['teal'], 2.4) + secs + R(32, 70, 36, 20, 6, G['teal'])
            + face(50, 80, .6, gap=6) + L('M8 92 L92 92', LN, 3) + sparkle(78, 22, 6) + sparkle(22, 40, 4, G['pink']))

@pic('balloon')
def balloon():
    return (L('M36 62 Q30 78 40 96 M66 56 Q72 76 62 96', LN, 2) + E(36, 38, 22, 25, G['pink']) + E(66, 32, 20, 23, G['sky'])
            + P('M33 62 L39 62 L36 67Z', G['pink'], 2) + P('M63 55 L69 55 L66 60Z', G['sky'], 2)
            + face(36, 40, .72, gap=6) + face(66, 34, .66, 'happy', 6) + shine(26, 30) + shine(58, 24))

@pic('wooden-toy')
def top():
    return (L('M50 4 L50 22', G['cocoa'], 5.5) + P('M12 44 Q12 22 50 20 Q88 22 88 44 Q88 62 50 92 Q12 62 12 44Z', G['tan'])
            + L('M16 46 Q50 56 84 46', G['rose'], 5) + L('M24 64 Q50 72 76 64', G['mint'], 5)
            + P('M12 44 Q12 22 50 20 Q88 22 88 44 Q88 62 50 92 Q12 62 12 44Z', 'none') + face(50, 36, .78))

@pic('big-tree')
def big_tree():
    return (P('M42 94 L45 62 L55 62 L58 94Z', G['cocoa']) + C(28, 52, 17, G['leaf']) + C(72, 52, 17, G['leaf'])
            + C(50, 38, 28, G['green']) + face(50, 42, .9) + F(32, 30, 3.4, G['red']) + F(70, 28, 3.4, G['red']) + F(76, 58, 3.4, G['red'])
            + L('M8 94 L92 94', LN, 3))

@pic('sunrise')
def sunrise():
    rays = ''.join(L(f'M{50 + 30 * math.cos(a):.0f} {64 - 30 * math.sin(a):.0f} L{50 + 40 * math.cos(a):.0f} {64 - 40 * math.sin(a):.0f}', G['yellow'], 4.5)
                   for a in [i * math.pi / 6 for i in range(1, 6)])
    return (rays + P('M22 66 Q22 38 50 38 Q78 38 78 66Z', G['butter']) + face(50, 54, .85)
            + P('M2 68 Q30 54 54 64 Q76 52 98 64 L98 96 L2 96Z', G['green']) + cloud(18, 30, .35) + cloud(84, 26, .3))

@pic('passport')
def passport():
    return (R(20, 8, 60, 84, 10, G['navy']) + C(50, 34, 13, 'none', 2.6).replace(LN, G['butter'])
            + L('M37 34 L63 34 M50 21 Q42 34 50 47 Q58 34 50 21', G['butter'], 2.2)
            + face(50, 68, .82) + R(20, 8, 60, 84, 10, 'none') + sparkle(82, 14, 6))

@pic('present')
def present():
    return (R(16, 42, 68, 50, 10, G['pink']) + R(10, 30, 80, 16, 6, G['rose']) + R(44, 30, 12, 62, 0, G['butter'], 2.4)
            + P('M50 30 Q30 4 22 20 Q24 30 50 30Z', G['butter'], 2.6) + P('M50 30 Q70 4 78 20 Q76 30 50 30Z', G['butter'], 2.6)
            + face(30, 68, .62, gap=5) + face(70, 68, .62, 'happy', 5))

@pic('forest-play')
def forest_play():
    return (L('M16 50 L16 92 M84 50 L84 92', G['cocoa'], 6) + L('M16 50 L84 50', G['cocoa'], 6)
            + C(16, 34, 15, G['leaf']) + C(84, 34, 15, G['leaf']) + face(16, 36, .5, gap=5) + face(84, 36, .5, 'happy', 5)
            + L('M38 50 L36 76 M62 50 L64 76', LN, 2.4) + R(30, 74, 40, 8, 4, G['rose'], 2.6) + L('M2 94 L98 94', G['leaf'], 6))

@pic('window-seat')
def window_seat():
    return (R(16, 4, 68, 92, 34, G['gray']) + R(26, 14, 48, 72, 24, G['sky'], 2.6) + cloud(42, 62, .45, mood='happy')
            + cloud(62, 36, .32) + R(30, 16, 40, 10, 5, G['white'], 2.4) + sparkle(50, 46, 3))

@pic('teddy')
def teddy():
    return (C(26, 22, 11, G['brown']) + C(74, 22, 11, G['brown']) + F(26, 22, 5, G['tan']) + F(74, 22, 5, G['tan'])
            + E(50, 76, 24, 20, G['brown']) + C(28, 72, 8, G['brown']) + C(72, 72, 8, G['brown'])
            + E(50, 44, 30, 26, G['brown']) + E(50, 54, 10, 7, G['tan'], 2.4) + F(50, 51, 2.6, LN) + face(50, 44, .85, gap=11)
            + P('M38 66 L50 72 L62 66 L50 60Z', G['rose'], 2.4))

@pic('lunch-box')
def bento():
    ball = lambda x, y: P(f'M{x} {y - 11} Q{x + 11} {y + 4} {x + 9} {y + 8} L{x - 9} {y + 8} Q{x - 11} {y + 4} {x} {y - 11}Z', G['white'], 2.4) + R(x - 5, y + 2, 10, 6, 1, '#4f6a5a', 0)
    return (R(8, 24, 84, 64, 12, G['coral']) + R(14, 30, 72, 52, 8, G['cream'], 2.4) + L('M50 30 L50 82', LN, 2.4)
            + ball(32, 50) + face(32, 50, .42, gap=4) + ball(32, 72) + C(62, 44, 6, G['butter'], 2.2) + C(76, 44, 6, G['green'], 2.2)
            + E(68, 66, 12, 8, G['red'], 2.4) + face(68, 65, .4, 'happy', 4))

@pic('home')
def home():
    return (R(18, 48, 64, 44, 8, G['butter']) + P('M6 52 Q50 8 94 52 Q86 56 80 50 Q50 24 20 50 Q14 56 6 52Z', G['coral'])
            + R(42, 66, 16, 26, 5, G['brown'], 2.6) + face(50, 56, .52, gap=6) + R(22, 64, 12, 12, 3, G['sky'], 2.4) + R(66, 64, 12, 12, 3, G['sky'], 2.4)
            + P('M50 34 C47 30 41 33 50 40 C59 33 53 30 50 34Z', G['rose'], 2) + L('M4 92 L96 92', LN, 3))

@pic('ice-cream')
def ice_cream():
    return (P('M30 48 L50 96 L70 48Z', G['tan']) + L('M36 56 L58 84 M46 50 L64 66 M62 54 L42 82', G['brown'], 2.2)
            + C(36, 46, 13, G['mint']) + C(64, 46, 13, G['cream']) + C(50, 30, 20, G['pink']) + face(50, 32, .78)
            + C(50, 8, 5, G['red'], 2.4) + F(40, 18, 1.6, G['butter']) + F(60, 20, 1.6, G['sky']) + F(46, 44, 1.6, G['lilac']))

@pic('star')
def star():
    return P('M50 6 Q56 30 62 34 Q86 34 92 38 Q74 54 72 60 Q80 84 76 90 Q56 76 50 74 Q44 76 24 90 Q20 84 28 60 Q26 54 8 38 Q14 34 38 34 Q44 30 50 6Z', G['butter']) + face(50, 52, .9) + sparkle(86, 14, 5, G['pink'])

@pic('heart')
def heart():
    return P('M50 88 C10 62 8 34 24 22 C38 12 50 24 50 32 C50 24 62 12 76 22 C92 34 90 62 50 88Z', G['rose']) + face(50, 48, .95) + shine(28, 36, 3, 7)

@pic('rainbow')
def rainbow():
    cols = [G['red'], G['orange'], G['butter'], G['green'], G['sky'], G['lilac']]
    arcs = ''.join(L(f'M{10 + 6 * i} 76 Q{10 + 6 * i} {16 + 6 * i} 50 {16 + 6 * i} Q{90 - 6 * i} {16 + 6 * i} {90 - 6 * i} 76', c, 6) for i, c in enumerate(cols))
    return arcs + cloud(18, 76, .5, mood='happy') + cloud(82, 76, .5, mood='smile')


# second pass after research: replaces the first drafts of the same pictures
import chibi_v2  # noqa: E402,F401
