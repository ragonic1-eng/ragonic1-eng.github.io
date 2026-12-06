# Chibi scenes for each stop on Bao's map, built from the same kit as the bingo pictures (chibi.py).
# Each scene is drawn around (0, 0) and fits in about 120 x 110 map units.
import math
from chibi import D, G, LN, P, C, E, R, L, F, at, face, sparkle, cloud, shine

INK = LN
def pic(name, x, y, s, r=0):
    """Place a 100 x 100 chibi picture centred on (x, y) at scale s."""
    inner = D[name]()
    return f'<g transform="translate({x} {y}) rotate({r}) scale({s}) translate(-50 -50)">{inner}</g>'

def plane(tail=None): return pic('plane', 0, 0, 1)   # kept for make_map compatibility

# Taoyuan Airport: a smiling terminal, control tower and a plane taking off
def airport():
    wins = ''.join(R(x, 6, 9, 9, 3, G['sky'], 2) for x in range(-40, 26, 13))
    return (R(-52, 22, 104, 8, 4, G['slate'], 2.4) + L('M-40 26 L-28 26 M-14 26 L-2 26 M12 26 L24 26', '#ffffff', 2.4)
            + P('M-48 22 L-48 4 Q-30 -6 -12 2 Q8 8 28 0 L34 0 L34 22Z', G['cream']) + wins
            + R(34, -32, 12, 54, 4, G['cream']) + P('M28 -46 L52 -46 L48 -32 L32 -32Z', G['sky']) + P('M30 -46 Q40 -58 50 -46Z', G['rose'])
            + face(-8, 16, .5, gap=6) + pic('plane', -14, -42, .62, -8))

# Dahu: strawberry rows, a basket of berries and one giant smiling berry
def strawberry_farm():
    rows = ''
    for i, (y, w) in enumerate(((-6, 70), (10, 84), (26, 98))):
        rows += P(f'M{-w/2} {y} Q0 {y - 4} {w/2} {y} L{w/2 - 6} {y + 9} L{-w/2 + 6} {y + 9}Z', G['tan'], 2.2)
        for j in range(5 + i):
            x = -w / 2 + 10 + j * (w - 20) / (4 + i)
            rows += C(x, y - 2, 6, G['green'], 2) + F(x + 3, y + 2, 2.6, G['red'])
    basket = (P('M-20 0 L20 0 L15 20 L-15 20Z', G['tan']) + L('M-17 7 L17 7 M-16 13 L16 13', G['brown'], 2.2)
              + pic('strawberry', -8, -4, .2) + pic('strawberry', 6, -6, .2) + L('M-18 0 Q0 -26 18 0', LN, 3))
    return rows + at(-40, 22, basket, .95) + pic('strawberry', 34, -24, .62)

# Puli: the insect museum - a butterfly friend and a rhinoceros beetle
def bugs():
    return pic('butterfly', -14, -10, .78, -8) + pic('beetle', 34, 22, .56, 14)

# Cingjing: rolling hills, the Skywalk, fluffy sheep and a pine
def cingjing():
    posts = ''.join(R(x, y, 4, 40 - y, 2, G['cocoa'], 0) for x, y in ((-50, -8), (-30, -22), (-10, -30), (10, -30)))
    walk = posts + L('M-56 -8 Q-30 -30 -2 -32 Q16 -32 26 -26', G['cocoa'], 7) + L('M-56 -16 Q-30 -38 -2 -40 Q16 -40 26 -34', G['tan'], 3)
    return (walk + P('M-62 40 Q-14 -6 60 40Z', G['green']) + P('M-26 40 Q16 10 58 40Z', G['mint'])
            + pic('pine-tree', 44, -2, .48) + pic('sheep', -6, 12, .6) + pic('sheep', -42, 26, .4))

# Yingge: the pottery town - a smiling teapot and vase
def pottery():
    return pic('vase', 34, -12, .62) + pic('teapot', -8, 6, .74)

# Yilan: a capybara in a warm bath, a duckling and a baby goat
def onsen():
    steam = L('M-14 -40 Q-20 -48 -14 -56 Q-8 -64 -14 -72 M2 -42 Q-4 -50 2 -58 M30 -30 Q24 -38 30 -46', '#ffffff', 4)
    tub = (P('M-44 -4 L44 -4 L38 28 L-38 28Z', G['tan']) + L('M-40 6 L40 6 M-39 17 L39 17', G['brown'], 2.2)
           + E(0, -4, 44, 9, G['water'], 2.6))
    return at(34, 0, steam, .8) + pic('capybara', -4, -26, .72) + tub
def yilan():
    return pic('duckling', 40, -50, .5) + at(-46, 18, onsen(), .78) + pic('goat', 34, 28, .5)

# Taipei: Taipei 101, a Ferris wheel and night-market lanterns
def taipei():
    return pic('ferris-wheel', 24, -16, .7) + pic('taipei-101', -30, -10, .95) + pic('lantern', -62, -34, .3) + pic('lantern', 52, 24, .3)

# Changi Airport (Singapore): the Jewel's glass dome and its rain waterfall, a plane and a butterfly
def changi():
    grid = ''.join(L(f'M{-60 + i * 15} 30 Q{-60 + i * 15 + (i - 4) * 3} -10 {(i - 4) * 4} -40', G['blue'], 1.3) for i in range(9))
    rings = L('M-56 6 Q0 -6 56 6 M-44 -18 Q0 -28 44 -18', G['blue'], 1.3)
    trees = ''.join(C(x, y, r, G['leaf'], 2) for x, y, r in ((-44, 22, 10), (-30, 14, 11), (-16, 8, 9), (16, 8, 9), (30, 14, 11), (44, 22, 10), (-38, 26, 8), (38, 26, 8)))
    fall = ('<path class="m-fall" fill="' + G['blue'] + '" d="M-7 -36 L7 -36 Q10 0 14 26 L-14 26 Q-10 0 -7 -36Z"/>'
            + L('M-3 -30 Q-5 0 -8 22 M3 -30 Q5 0 8 22', '#ffffff', 2) + E(0, 27, 22, 6, G['water'], 2.4))
    dome = (P('M-62 30 Q-62 -46 0 -46 Q62 -46 62 30Z', '#e8f6ff') + grid + rings + trees + fall + C(0, -40, 7, G['sky'], 2.4)
            + P('M-70 30 L70 30 L66 40 L-66 40Z', G['gray']) + face(-36, 0, .45, gap=6) + face(36, 0, .45, 'happy', 6))
    return dome + pic('butterfly', 56, -54, .28, 12) + pic('plane', -38, -64, .5, -14)

# The Hsuehshan Tunnel on the way to Yilan
def tunnel():
    return pic('long-tunnel', -2, -2, .46)
