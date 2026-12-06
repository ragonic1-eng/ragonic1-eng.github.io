# Redraws after research (kawaii specs: eyes low and wide, readable silhouette first, 2-4 colours, sourced animal cues).
# Imported by chibi.py at the end: each function here replaces the first draft of the same picture.
import math
from chibi import G, LN, EYE, P, C, E, R, L, F, FE, at, shine, sparkle, cloud, leaf, face, pic

FUR = '#d9a877'; MUZ = '#f2d3b3'

def half_eye(x, y, s=1, lid=FUR):
    """Calm, half-lidded eye (capybara)."""
    return (FE(x, y, 2.9 * s, 3.4 * s, EYE) + F(x - 1 * s, y + .2 * s, 1.1 * s, '#fff')
            + f'<path d="M{x - 3.6*s:.1f} {y:.1f} Q{x:.1f} {y - 5*s:.1f} {x + 3.6*s:.1f} {y:.1f}Z" fill="{lid}"/>'
            + L(f'M{x - 3.6*s:.1f} {y:.1f} Q{x:.1f} {y - .8*s:.1f} {x + 3.6*s:.1f} {y:.1f}', EYE, 1.8 * s))

@pic('capybara')
def capybara():
    # a wide loaf, boxy flat-fronted muzzle, tiny ears set high and back, calm eyes, yuzu on top, soaking in a hot spring
    steam = L('M80 24 Q76 18 80 12 M90 32 Q86 26 90 20', G['sky'], 2.6)
    body = P('M28 30 Q50 20 72 26 Q94 34 94 58 L94 80 L18 80 L18 56 Q18 38 28 30Z', FUR)
    ears = C(58, 26, 5.2, FUR, 2.6) + F(58, 27, 2.4, '#b98a63') + C(70, 29, 4.6, FUR, 2.6)
    muzzle = R(4, 40, 40, 28, 13, MUZ)
    nose = FE(16, 47, 7, 3.8, '#6b4a4a') + F(13, 46, 1.4, '#fff', .7)
    mouth = L('M14 57 Q18 60.5 22 57 Q26 60.5 30 57', EYE, 2)
    eyes = face(40, 34, .66, gap=10).split('<path d="M')[0]   # small, calm, open eyes and cheeks (no extra mouth)
    blush = ''
    yuzu = C(66, 14, 8.5, G['yellow']) + F(66, 14, 1.2, '#e0a92c') + leaf(68, 6, -30, .62) + shine(62, 11, 1.8, 3)
    water = (P('M2 68 Q12 63 22 68 Q32 73 42 68 Q52 63 62 68 Q72 73 82 68 Q90 64 98 68 L98 86 L2 86Z', '#bfe3f0', 2.6)
             + L('M12 76 Q18 73 24 76 M58 78 Q64 75 70 78', '#ffffff', 2.4))
    rocks = ''.join(E(x, 90, 13, 7, c, 2.6) for x, c in ((10, '#d8d2e3'), (34, '#e6e1ee'), (58, '#d8d2e3'), (82, '#e6e1ee')))
    return steam + body + ears + muzzle + nose + mouth + eyes + blush + yuzu + water + rocks

@pic('sheep')
def sheep():
    bumps = ''.join(C(50 + 30 * math.cos(a), 60 + 22 * math.sin(a), 11, '#ffffff', 3) for a in [i * 2 * math.pi / 10 for i in range(10)])
    return (''.join(R(x, 76, 8, 16, 4, '#8a7684', 2.4) for x in (30, 42, 52, 64)) + bumps + E(50, 60, 30, 22, '#ffffff', 0)
            + P('M24 48 Q10 46 8 56 Q18 58 26 54Z', '#f6d9c4', 2.6) + P('M76 48 Q90 46 92 56 Q82 58 74 54Z', '#f6d9c4', 2.6)
            + E(50, 52, 20, 17, '#f6d9c4') + ''.join(C(40 + 10 * i, 34, 6.5, '#ffffff', 2.6) for i in range(3))
            + face(50, 55, .78, gap=6.5))

@pic('goat')
def goat():
    return (L('M40 80 L40 94 M52 82 L52 94 M66 80 L66 94', '#8a7684', 4.5) + E(56, 72, 24, 14, '#fff4e6')
            + E(64, 68, 8, 6, '#e8b98a', 0) + P('M78 64 L84 54 L86 64Z', '#fff4e6', 2.4)
            + P('M24 44 Q8 42 6 50 Q16 54 26 50Z', '#fff4e6', 2.6) + P('M64 44 Q80 42 82 50 Q72 54 62 50Z', '#fff4e6', 2.6)
            + P('M36 26 Q30 14 22 14 Q30 20 32 30Z', '#c9a07a', 2.4) + P('M52 26 Q58 14 66 14 Q58 20 56 30Z', '#c9a07a', 2.4)
            + E(44, 46, 21, 22, '#fff4e6') + E(52, 34, 7, 5, '#e8b98a', 0)
            + P('M40 66 L44 78 L48 66Z', '#fff4e6', 2.4) + face(44, 50, .8, gap=6.5))

@pic('duckling')
def duckling():
    return (L('M8 92 Q18 87 28 92 Q38 97 48 92 Q58 87 68 92 Q78 97 92 92', G['blue'], 3)
            + P('M36 86 Q30 92 24 90 Q28 84 36 84Z', G['orange'], 2.4) + P('M64 86 Q70 92 76 90 Q72 84 64 84Z', G['orange'], 2.4)
            + C(50, 66, 24, G['butter']) + P('M26 62 Q16 66 20 74 Q28 72 30 66Z', G['butter'], 2.6) + P('M74 62 Q84 66 80 74 Q72 72 70 66Z', G['butter'], 2.6)
            + C(50, 36, 21, G['butter']) + L('M46 15 Q44 8 40 7 M50 15 Q51 7 55 5 M54 16 Q58 10 62 10', LN, 2.4)
            + face(50, 36, .78, gap=7) + E(50, 46, 9, 4.6, G['orange'], 2.6))

@pic('goose')
def goose():
    return (L('M46 88 L44 96 M60 88 L62 96', G['orange'], 4.2) + P('M38 88 L48 96 L36 96Z', G['orange'], 2)
            + P('M34 72 Q30 52 50 52 Q74 52 88 40 Q90 62 76 78 Q64 90 46 88 Q34 86 34 72Z', '#ffffff')
            + L('M48 70 Q60 76 72 68', '#e3dcef', 3)
            + P('M38 60 Q30 44 36 34 Q40 26 34 22 L44 18 Q50 28 46 38 Q42 48 50 58Z', '#ffffff', 3)
            + C(38, 22, 13, '#ffffff') + P('M26 22 Q16 22 14 26 Q20 30 27 27Z', G['orange'], 2.4) + face(39, 22, .62, 'cat', 6))

@pic('deer')
def deer():
    spots = ''.join(FE(x, y, 3.2, 2.2, '#fff8ee') for x, y in ((52, 64), (62, 60), (70, 66), (60, 70)))
    return (L('M46 78 L44 95 M56 80 L56 95 M70 78 L72 95 M80 76 L82 94', '#b98a63', 4) + E(64, 68, 22, 13, '#e7b88b') + spots
            + P('M84 60 Q94 56 92 66Z', '#e7b88b', 2.2)
            + P('M28 36 Q8 22 4 34 Q12 44 28 42Z', '#e7b88b', 2.6) + P('M60 36 Q80 22 84 34 Q76 44 60 42Z', '#e7b88b', 2.6)
            + P('M26 36 Q14 30 10 35 Q16 40 26 40Z', '#ffc8d2', 0) + P('M62 36 Q74 30 78 35 Q72 40 62 40Z', '#ffc8d2', 0)
            + E(44, 44, 20, 21, '#e7b88b') + E(44, 56, 9, 6.5, '#fff8ee', 2.4) + FE(44, 52.5, 3.4, 2.4, '#5a3d45')
            + face(44, 43, .74, gap=7))

@pic('horse')
def horse():
    return (L('M42 80 L42 94 M54 82 L54 94 M68 80 L68 94 M78 78 L80 94', LN, 5.5) + L('M42 90 L42 94 M54 90 L54 94 M68 90 L68 94 M79 90 L80 94', '#5a3d45', 5.5)
            + E(60, 72, 24, 14, '#c99a72') + P('M82 66 Q96 66 94 86 Q88 78 82 76Z', '#7a5a4e', 2.6)
            + P('M30 40 Q30 22 46 22 Q60 24 58 46 L56 60 Q54 70 42 70 Q28 70 28 58Z', '#c99a72')
            + E(42, 60, 14, 10, '#e8c39e', 2.6) + F(37, 60, 1.6, LN) + F(47, 60, 1.6, LN)
            + P('M36 24 L36 12 L44 22Z', '#c99a72', 2.4) + P('M50 22 L56 10 L58 24Z', '#c99a72', 2.4)
            + P('M40 20 Q52 16 58 26 Q66 40 62 60 Q58 42 50 32 Q44 28 36 30Z', '#7a5a4e', 2.6) + face(44, 44, .62, gap=6.5))

@pic('beetle')
def beetle():
    legs = L('M30 58 L16 52 M28 68 L12 70 M32 78 L20 90 M70 58 L84 52 M72 68 L88 70 M68 78 L80 90', LN, 3)
    return (legs + E(50, 68, 24, 24, '#b98272') + L('M50 46 L50 92', '#8c5a4a', 2.4) + FE(40, 62, 3, 10, '#fff', .6, 10)
            + P('M38 44 Q50 34 62 44 Q50 52 38 44Z', '#8c5a4a', 2.4) + P('M50 40 Q52 30 58 28 Q56 36 54 42Z', '#8c5a4a', 2.2)
            + C(50, 36, 15, '#c99a8a')
            + P('M48 24 Q42 8 50 2 Q52 8 56 6 Q58 12 54 14 Q54 20 54 24Z', '#8c5a4a', 2.6) + face(50, 38, .66, gap=6.5))

@pic('butterfly')
def butterfly():
    return (E(30, 36, 20, 21, '#ffc4dd', 3, -25) + E(70, 36, 20, 21, '#ffc4dd', 3, 25)
            + E(34, 66, 13, 14, '#c9e7ff', 3, 20) + E(66, 66, 13, 14, '#c9e7ff', 3, -20)
            + F(25, 32, 5.5, '#fff', .85) + F(75, 32, 5.5, '#fff', .85) + F(35, 42, 3, G['rose'], .7) + F(65, 42, 3, G['rose'], .7)
            + F(32, 68, 4, '#fff', .8) + F(68, 68, 4, '#fff', .8)
            + E(50, 64, 7, 17, '#b98272') + C(50, 38, 14, '#d9a877') + face(50, 40, .7, gap=6)
            + L('M45 26 Q40 14 33 11 M55 26 Q60 14 67 11', LN, 2.6) + C(33, 11, 3.4, G['rose'], 2) + C(67, 11, 3.4, G['rose'], 2))

@pic('teddy')
def teddy():
    return (C(25, 22, 11, '#e9c29c') + C(75, 22, 11, '#e9c29c') + F(25, 22, 5.5, '#ffe8d1') + F(75, 22, 5.5, '#ffe8d1')
            + C(32, 88, 10, '#e9c29c') + C(68, 88, 10, '#e9c29c') + F(32, 90, 5, '#ffe8d1') + F(68, 90, 5, '#ffe8d1')
            + E(50, 76, 24, 19, '#e9c29c') + L('M50 60 L50 92', '#c99a72', 1.8).replace('stroke-linecap', 'stroke-dasharray="3 3" stroke-linecap')
            + C(27, 70, 8, '#e9c29c') + C(73, 70, 8, '#e9c29c')
            + E(50, 44, 30, 26, '#e9c29c') + E(50, 55, 11, 8, '#ffe8d1', 2.4) + P('M45 51 Q50 49 55 51 Q53 56 50 56 Q47 56 45 51Z', '#5a3d45', 1.6)
            + face(50, 45, .82, gap=8.5).split('<path d="M')[0]
            + P('M38 66 L50 71 L62 66 L58 60 L50 65 L42 60Z', G['rose'], 2.4))

@pic('taipei-101')
def taipei101():
    # stacked segments that flare outward at the top (bamboo / pagoda), podium base, spire
    secs = ''.join(P(f'M41 {74 - 10 * i} L59 {74 - 10 * i} L63 {64 - 10 * i} L37 {64 - 10 * i}Z', G['teal'], 2.4) for i in range(5))
    return (L('M50 13 L50 2', LN, 3) + R(44, 12, 12, 10, 3, G['teal'], 2.4) + secs + R(32, 72, 36, 18, 6, G['teal'])
            + face(50, 80, .58, gap=7) + L('M8 92 L92 92', LN, 3) + sparkle(80, 22, 6) + sparkle(20, 40, 4, G['pink']))

@pic('fog')
def fog():
    bands = ''.join(R(x, y, w, 11, 5.5, '#e3ddf0', 2.6) for x, y, w in ((10, 52, 52), (36, 66, 56), (16, 80, 60)))
    return (P('M6 70 Q22 30 40 28 Q56 32 70 70Z', G['mint']) + P('M38 70 Q56 36 70 36 Q84 40 96 70Z', G['green'])
            + face(40, 46, .7, 'sleep', 6) + bands)

@pic('7-eleven')
def shop():
    # a generic corner shop (no real chain's colours or logo)
    return (R(14, 38, 72, 50, 8, G['cream']) + P('M10 26 Q50 18 90 26 L90 40 L10 40Z', G['white'])
            + L('M12 31 L88 31', G['mint'], 4) + L('M12 36 L88 36', G['lilac'], 4)
            + R(22, 56, 22, 32, 6, G['sky'], 2.6) + L('M33 56 L33 88', LN, 2) + R(52, 52, 26, 20, 6, G['sky'], 2.6)
            + R(56, 76, 18, 9, 4, G['peach'], 2) + face(65, 61, .6, gap=7) + L('M8 88 L92 88', LN, 3) + sparkle(84, 14, 5))

@pic('taxi')
def taxi():
    return (P('M8 72 L8 56 Q10 46 24 44 L32 30 Q34 26 40 26 L62 26 Q68 26 70 30 L78 44 Q92 46 92 56 L92 72Z', '#ffe066')
            + P('M36 32 L46 32 L46 44 L30 44Z', G['sky'], 2.4) + P('M52 32 L64 32 L70 44 L52 44Z', G['sky'], 2.4)
            + R(38, 14, 24, 10, 4, G['white'], 2.4) + L('M43 19 L57 19', G['orange'], 2.4)
            + face(50, 58, .62, gap=7.5) + C(26, 74, 9, G['slate']) + C(74, 74, 9, G['slate']) + F(26, 74, 3, '#fff') + F(74, 74, 3, '#fff'))

@pic('kumquat')
def kumquat():
    q = lambda x, y, r=0: E(x, y, 13, 16, G['orange'], 3, r)
    return (P('M50 20 Q62 4 80 10 Q68 24 50 20Z', G['leaf'], 2.4) + P('M50 20 Q36 6 22 12 Q34 24 50 20Z', G['leaf'], 2.4)
            + q(30, 58, -12) + q(70, 60, 12) + q(50, 46) + shine(45, 40, 2.4, 4) + shine(25, 52, 2, 4) + shine(65, 54, 2, 4)
            + face(50, 48, .58, gap=6.5))

@pic('bubble-tea')
def bubble_tea():
    pearls = ''.join(F(x, y, 4.8, '#6b4a4a') + F(x - 1.4, y - 1.4, 1.2, '#fff', .8) for x, y in ((36, 86), (48, 88), (60, 86), (66, 78), (42, 78), (54, 80), (34, 76)))
    return (L('M64 2 L52 36', LN, 11) + L('M64 2 L52 36', G['pink'], 7) + P('M24 32 L76 32 L70 92 Q70 96 64 96 L36 96 Q30 96 30 92Z', '#e9c8a8')
            + pearls + P('M20 32 Q20 14 50 14 Q80 14 80 32Z', '#ffffff', 2.6) + R(18, 30, 64, 6, 3, G['cream'], 2.4)
            + face(50, 56, .9, gap=7) + shine(32, 46, 2.4, 7, 0))

@pic('chocolate')
def chocolate():
    return (P('M22 18 L70 18 Q78 18 78 26 Q72 26 72 32 Q78 34 78 40 L78 84 L22 84Z', '#b98272')
            + ''.join(R(28 + 16 * c, 24 + 15 * r, 12, 11, 3, '#9a6a5a', 2) for r in range(2) for c in range(3) if not (r == 0 and c == 2))
            + P('M18 54 L82 54 L82 84 Q82 92 74 92 L26 92 Q18 92 18 84Z', '#ffe08a')
            + L('M18 54 L26 60 L34 54 L42 60 L50 54 L58 60 L66 54 L74 60 L82 54', '#e8b94a', 2) + face(50, 74, .8, gap=7))

@pic('hot-pot')
def hot_pot():
    return (L('M30 24 Q24 16 30 8 M50 20 Q44 12 50 4 M70 24 Q64 16 70 8', G['slate'], 3)
            + L('M72 8 L58 40 M80 10 L64 40', '#c49a74', 3)
            + E(50, 44, 40, 11, G['gray']) + P('M50 36 Q34 36 16 44 Q34 52 50 52 Q44 44 50 36Z', G['coral'], 2)
            + P('M50 36 Q66 36 84 44 Q66 52 50 52 Q56 44 50 36Z', '#fff1d6', 2) + C(32, 44, 3.5, G['green'], 1.6) + C(68, 44, 3.5, G['butter'], 1.6)
            + P('M10 44 Q12 86 50 86 Q88 86 90 44', G['sky']) + C(8, 52, 6, G['sky'], 2.6) + C(92, 52, 6, G['sky'], 2.6) + face(50, 64, .9, gap=7))

@pic('snack-stick')
def snack_stick():
    berry = lambda x, y, s=1: (P(f'M{x} {y + 13*s} C{x - 13*s} {y + 7*s} {x - 13*s} {y - 7*s} {x - 6*s} {y - 9*s} C{x - 3*s} {y - 11*s} {x + 3*s} {y - 11*s} {x + 6*s} {y - 9*s} C{x + 13*s} {y - 7*s} {x + 13*s} {y + 7*s} {x} {y + 13*s}Z', G['red'], 2.6)
                               + P(f'M{x - 6*s} {y - 9*s} L{x} {y - 14*s} L{x + 6*s} {y - 9*s}Z', G['leaf'], 2) + shine(x - 4 * s, y - 3 * s, 2.4, 4.4))
    return L('M22 96 L78 6', G['tan'], 5) + berry(33, 76) + berry(46, 54, 1.1) + berry(60, 32) + face(46, 56, .5, gap=6.5)

@pic('milk-bottle')
def milk():
    spots = FE(42, 50, 4, 3, '#5a3d45') + FE(58, 62, 3.2, 2.6, '#5a3d45')
    return (R(38, 6, 24, 12, 5, G['blue']) + P('M40 18 L60 18 L60 28 L68 40 L68 90 Q68 96 62 96 L38 96 Q32 96 32 90 L32 40 L40 28Z', '#ffffff')
            + R(34, 42, 32, 28, 6, '#fff7e8', 2.2) + spots + face(50, 80, .62, gap=7) + shine(38, 84, 2, 5, 0))

@pic('lunch-box')
def bento():
    ball = lambda x, y: P(f'M{x} {y - 11} Q{x + 11} {y + 4} {x + 9} {y + 8} L{x - 9} {y + 8} Q{x - 11} {y + 4} {x} {y - 11}Z', G['white'], 2.4) + R(x - 5, y + 2, 10, 6, 1, '#4f6a5a', 0)
    octo = (P('M62 70 Q62 58 70 58 Q78 58 78 70Z', G['red'], 2.2) + L('M64 70 L63 76 M68 70 L68 77 M72 70 L72 77 M76 70 L77 76', G['red'], 2.6)
            + F(67, 64, 1.2, EYE) + F(73, 64, 1.2, EYE))
    return (R(8, 24, 84, 64, 12, G['coral']) + R(14, 30, 72, 52, 8, G['cream'], 2.4) + L('M50 30 L50 82', LN, 2.4)
            + ball(32, 50) + face(32, 50, .4, gap=6) + ball(32, 72) + R(56, 36, 24, 12, 4, G['butter'], 2) + L('M62 42 L74 42', '#e8b94a', 1.6) + octo)

@pic('passport')
def passport():
    return (R(20, 8, 60, 84, 10, '#ff9f9f') + C(50, 34, 13, 'none', 2.6).replace(LN, G['butter'])
            + L('M37 34 L63 34 M50 21 Q42 34 50 47 Q58 34 50 21', G['butter'], 2.2)
            + face(50, 70, .8, gap=7) + R(20, 8, 60, 84, 10, 'none') + sparkle(82, 14, 6))

# ---------------------------------------------------------------- details pass (fur tufts, strokes, toes, curls, feathers)
from chibi import D, tuft, fur, toes, patch, mix
def detail(name, extra):
    base = D[name]
    D[name] = lambda: base() + extra
curl = lambda x, y, r=0: at(x, y, L('M-3 1 Q-3 -3 0 -3 Q3 -3 3 0', mix(LN, '#ffffff', .4), 1.3), 1, r)
detail('capybara', patch(78, 42, 12, 8, '#b98a63', .45) + fur(62, 44) + fur(74, 52) + fur(84, 40, 1, 10) + tuft(46, 25, 1, -8)
       + L('M10 50 Q8 46 10 42', mix(LN, '#ffffff', .4), 1.2))
detail('sheep', curl(24, 66) + curl(76, 70, 20) + curl(36, 78) + curl(64, 80) + curl(80, 54, -10) + curl(20, 54) + tuft(50, 38, .9)
       + ''.join(R(x, 89, 8, 4, 2, '#5f4a55', 0) for x in (30, 42, 52, 64)))
detail('goat', fur(62, 74) + fur(72, 68, 1, -10) + tuft(44, 26, .9) + tuft(30, 54, .7, 60) + tuft(58, 54, .7, -60)
       + L('M40 91 L40 95 M52 91 L52 95 M66 91 L66 95', '#5f4a55', 4.5))
detail('duckling', tuft(50, 78, 1.1) + L('M24 66 Q22 70 24 72 M76 66 Q78 70 76 72', mix(LN, '#ffffff', .35), 1.3)
       + patch(50, 62, 14, 8, '#fff6c8', .7) + toes(30, 89, .8) + toes(70, 89, .8))
detail('goose', L('M58 64 Q66 70 76 62 M62 72 Q70 76 80 70', mix(LN, '#ffffff', .4), 1.4) + tuft(40, 60, .9, 90) + L('M84 44 L90 40 M86 48 L92 46', LN, 1.6))
detail('deer', tuft(44, 66, 1) + fur(74, 70) + fur(56, 74, 1, 10) + patch(44, 30, 8, 5, '#f2cfa8', .7) + tuft(44, 24, .8))
detail('horse', L('M50 30 Q56 40 56 52 M44 26 Q50 32 52 40', '#5a3f37', 1.4) + L('M86 70 Q90 76 90 84', '#5a3f37', 1.3) + fur(66, 72) + tuft(42, 70, .8))
detail('beetle', L('M40 54 Q38 68 42 84 M60 54 Q62 68 58 84', mix('#8c5a4a', '#ffffff', .3), 1.4) + patch(60, 76, 8, 10, '#8c5a4a', .35))
detail('butterfly', L('M46 40 Q34 30 22 26 M46 44 Q34 42 18 44 M54 40 Q66 30 78 26 M54 44 Q66 42 82 44 M47 62 Q40 66 32 74 M53 62 Q60 66 68 74',
                      mix('#ffc4dd', LN, .3), 1.2) + L('M45 56 L55 56 M45 64 L55 64 M46 72 L54 72', mix('#b98272', LN, .4), 1.4))
detail('teddy', ''.join(F(x + dx, 82.5, 1.6, '#c99a72') for x in (32, 68) for dx in (-3.5, 0, 3.5)) + fur(28, 76) + fur(66, 78, 1, 10) + tuft(50, 20, .9)
       + patch(30, 50, 6, 4, '#f6d8bc', .6) + patch(70, 50, 6, 4, '#f6d8bc', .6))

# third pass: one-silhouette animals with more detail
import chibi_v3  # noqa: E402,F401
