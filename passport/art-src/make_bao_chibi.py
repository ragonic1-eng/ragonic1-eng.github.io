# Bao the Formosan black bear cub, chibi (code-drawn, original character), one-silhouette version:
# head, ears, cheek fluff, body and legs merge into one shape with a single outer outline and airbrushed shading;
# the muzzle, the wide cream V, paw pads and inner ears sit inside it. Cap, backpack and raised paws are their own outlined shapes.
# Cues from research: plum-charcoal fur (not pure black) so the face reads, a wide cream V on the chest, big round ears,
# tan muzzle with a small dark nose, eyes low and wide with strong highlights, bright pink cheeks, 1:1 head to body.
# Output: ../art/bao-{wave,cheer,think,sleepy}.svg plus overlays bao-blink.svg / bao-mouth.svg (same 200 x 200 frame).
import math, pathlib
import chibi
from chibi import LN, EYE, shade, blush, at, mix
from chibi_v3 import creature, oval, spike, blob

FUR, EAR, MUZ, CREAM, NOSE = '#66597c', '#9a8bb2', '#e6c6a6', '#fff3da', '#3a2a36'
CAP, CAP2, PACK, PACK2, CHEEK = '#ff8a8a', '#e86f78', '#ffd463', '#f0b84a', '#ff9fb8'
W = 4.6
BOX = (17, 15, 183, 197)
def st(f, w=W): return f'fill="{shade(f)}" stroke="{LN}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def P(d, f, w=W): return f'<path {st(f, w)} d="{d}"/>'
def C(x, y, r, f, w=W): return f'<circle {st(f, w)} cx="{x}" cy="{y}" r="{r}"/>'
def FE(x, y, rx, ry, f, op=1, rot=0):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"' + (f' opacity="{op}"' if op != 1 else '')
            + (f' transform="rotate({rot} {x} {y})"' if rot else '') + '/>')
def L(d, c=LN, w=W): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def patch(x, y, rx, ry, col, op=.85, rot=0):
    chibi.soft_filter()
    return FE(x, y, rx, ry, col, op, rot).replace('/>', ' filter="url(#softer)"/>')
def sparkle(x, y, r, f='#ffe597'):
    k = r * .28
    return P(f'M{x} {y - r} Q{x + k} {y - k} {x + r} {y} Q{x + k} {y + k} {x} {y + r} Q{x - k} {y + k} {x - r} {y} Q{x - k} {y - k} {x} {y - r}Z', f, 3)
def strokes(pts, col, w=2, ln=9):
    return ''.join(L(f'M{x} {y} q{ln * .5 * math.cos(math.radians(a)) + 2:.1f} {ln * .5 * math.sin(math.radians(a)) - 2:.1f} '
                     f'{ln * math.cos(math.radians(a)):.1f} {ln * math.sin(math.radians(a)):.1f}', col, w) for x, y, a in pts)

EX, EY = (70, 130), 94                      # eye centres (shared with the blink overlay)
def eye(x, y):
    chibi.DEFS.setdefault('eyeg', '<linearGradient id="eyeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e0f12"/>'
                          f'<stop offset=".55" stop-color="{EYE}"/><stop offset="1" stop-color="#b0545a"/></linearGradient>')
    return (FE(x, y, 10.5, 12.5, 'url(#eyeg)') + L(f'M{x - 11} {y - 2} Q{x - 8} {y - 13.6} {x + 1} {y - 13}', EYE, 2.6)
            + FE(x - 3.4, y - 4.6, 4.4, 4.8, '#fff') + FE(x + 3.8, y + 4.8, 2, 2, '#fff', .9) + FE(x + 4.6, y - 6, 1, 1, '#fff', .9))
def eyes_open(dx=0, dy=0): return ''.join(eye(x + dx, EY + dy) for x in EX)
def eyes_happy(): return ''.join(L(f'M{x - 10} {EY + 3} Q{x} {EY - 9} {x + 10} {EY + 3}', EYE, 5) for x in EX)
def eyes_sleep(): return ''.join(L(f'M{x - 10} {EY} Q{x} {EY + 8} {x + 10} {EY}', EYE, 5) + L(f'M{x - 11} {EY + 1} l-3 3 M{x + 11} {EY + 1} l3 3', EYE, 2.2) for x in EX)

def arm(x, y, ang, length=40):
    """A chubby paw as its own outlined shape, rotated about the shoulder (x, y)."""
    a = math.radians(ang); ux, uy = -math.sin(a), math.cos(a); px, py = math.cos(a), math.sin(a)
    pt = lambda t, s: (x + ux * t + px * s, y + uy * t + py * s)
    d = blob([pt(0, -13), pt(length * .55, -13.5), pt(length - 4, -12), pt(length + 1, 0), pt(length - 4, 12), pt(length * .55, 13.5), pt(0, 13)])
    tx, ty = pt(length - 8, 0)
    inner = FE(round(tx, 1), round(ty, 1), 7.5, 6.5, MUZ, 1, ang) + ''.join(FE(round(pt(length - 1, s)[0], 1), round(pt(length - 1, s)[1], 1), 2.4, 2, MUZ) for s in (-6, 0, 6))
    xs, ys = [x, pt(length + 2, 0)[0]], [y, pt(length + 2, 0)[1]]
    return creature([d], FUR, (min(xs) - 14, min(ys) - 14, max(xs) + 14, max(ys) + 14), inner, w=W, sc=2, edge='#2c2236')

def bear(pose):
    chibi.DEFS.clear()
    p = []
    # backpack behind the body, with a pocket and buckle
    p.append(f'<rect {st(PACK2)} x="50" y="124" width="100" height="58" rx="24"/>')
    if pose == 'sleepy': p += [arm(64, 140, 24, 36), arm(136, 140, -24, 36)]
    if pose == 'wave': p.append(arm(62, 138, 34, 38))
    if pose == 'think': p.append(arm(62, 140, 26, 36))
    # ONE body: ears, head, cheek fluff, body and sitting legs
    head = oval(100, 84, 68, 58, n=16)
    ears = [oval(40, 38, 23, 23), oval(160, 38, 23, 23)]
    fluff = [spike(38, 104, 168, 13, 8, 3), spike(40, 118, 190, 11, 7, -2), spike(162, 104, 12, 13, 8, -3), spike(160, 118, -10, 11, 7, 2)]
    body = oval(100, 154, 46, 36)
    legs = [oval(72, 182, 22, 14), oval(128, 182, 22, 14)]
    chest = spike(100, 160, 90, 9, 6, 0)
    vmark = 'M56 140 Q100 158 144 140 Q138 166 113 169 L100 177 L87 169 Q62 166 56 140Z'
    muzzle = oval(100, 110, 26, 18)
    pads = [oval(fx, 184, 11, 7.6) for fx in (72, 128)]
    inner = (patch(40, 40, 12, 12, EAR, .95) + patch(160, 40, 12, 12, EAR, .95)
             + patch(100, 196, 50, 6, '#3a2f4a', .4)
             + patch(74, 52, 16, 9, '#8a7ca6', .5, -20) + patch(128, 52, 14, 8, '#8a7ca6', .35, 20)
             + strokes([(64, 46, -40), (80, 40, -70), (120, 40, -110), (138, 48, -140), (42, 92, 150), (158, 92, 30),
                        (66, 160, 120), (134, 160, 60), (56, 176, 160), (144, 176, 20)], '#8a7ca6', 2.2, 10)
             + ''.join(FE(fx + dx, 175.6, 2.8, 2.4, MUZ) for fx in (72, 128) for dx in (-8, 0, 8)))
    tilt = -6 if pose == 'sleepy' else 0
    p.append(f'<g transform="rotate({tilt} 100 120)">')
    p.append(creature([head, body, chest] + ears + fluff + legs, FUR, BOX, inner,
                      extras=[([vmark], CREAM, 2.6), ([muzzle], MUZ, 3), (pads, MUZ, 2.6)], w=W, sc=2, edge='#2c2236'))
    p.append(patch(100, 104, 9, 4, '#ffffff', .5) + L('M84 158 Q100 164 116 158', mix(CREAM, '#d9b98a', .6), 2) + L('M100 164 L100 171', mix(CREAM, '#d9b98a', .6), 2))
    # straps over the shoulders, with little buckles
    p.append(P('M64 132 L75 130 L77 160 L66 162Z', PACK, 3.6) + P('M136 132 L125 130 L123 160 L134 162Z', PACK, 3.6)
             + f'<rect {st("#fff3c4", 2.4)} x="66" y="148" width="10" height="7" rx="2"/><rect {st("#fff3c4", 2.4)} x="124" y="148" width="10" height="7" rx="2"/>')
    # explorer cap: dome with panel seams, brim, badge with a star
    p.append(P('M48 52 Q100 -8 152 52 Q100 40 48 52Z', CAP) + L('M100 16 Q98 30 100 44 M74 24 Q82 34 84 46 M126 24 Q118 34 116 46', CAP2, 2.2)
             + patch(78, 28, 12, 5, '#ffffff', .55, -25))
    p.append(P('M44 52 Q100 36 156 52 Q160 62 150 62 Q100 48 50 62 Q40 62 44 52Z', CAP2, 4.5))
    p.append(C(100, 24, 8.6, PACK, 3.6) + sparkle(100, 24, 4.4, '#fff7d0'))
    # nose, cheeks, whisker dots
    p.append(P('M89 101 Q100 95.6 111 101 Q109 109.6 100 111 Q91 109.6 89 101Z', NOSE, 3) + FE(95.6, 100.6, 3.4, 1.8, '#fff', .8))
    p.append(blush(50, 110, 14, 9, CHEEK, .95) + blush(150, 110, 14, 9, CHEEK, .95)
             + ''.join(FE(x, y, 1.4, 1.4, '#b08a6a') for x, y in ((82, 112), (78, 117), (118, 112), (122, 117))))
    p.append({'wave': eyes_open(), 'think': eyes_open(3, -3), 'cheer': eyes_happy(), 'sleepy': eyes_sleep()}[pose])
    if pose == 'cheer': p.append(P('M89 115 Q100 131 111 115Z', '#c8505a', 3.2) + FE(100, 123.5, 5, 2.8, '#ff9aa8'))
    elif pose == 'sleepy': p.append(FE(100, 120, 3.6, 4.4, EYE) + FE(118, 122, 3, 3.6, '#bfe6ff', .9))
    elif pose == 'think': p.append(L('M93 119 Q100 117 107 120', EYE, 3.5))
    else: p.append(L('M100 111 L100 115.6 M91 115.6 Q95.5 121 100 115.6 Q104.5 121 109 115.6', EYE, 3.4))
    p.append('</g>')
    # raised paws in front
    p += {'wave': [arm(140, 132, -132, 44)], 'cheer': [arm(58, 132, 134, 44), arm(142, 132, -134, 44)],
          'think': [arm(136, 140, -160, 32)], 'sleepy': []}[pose]
    if pose == 'wave':
        p.append(L('M178 30 Q188 42 182 56', '#8ec8ff', 5) + L('M190 20 Q204 40 194 64', '#8ec8ff', 5))
    if pose == 'cheer':
        p.append(sparkle(20, 44, 11) + sparkle(184, 34, 12) + sparkle(28, 150, 7, '#ffc2d4') + sparkle(176, 146, 8, '#b8e0ff'))
    if pose == 'think':
        p.append('<g transform="rotate(30 150 112)">' + f'<rect {st("#8ec8ff", 4)} x="144" y="70" width="12" height="38" rx="3"/>'
                 + L('M148 74 L148 104', '#d6ecff', 2) + P('M144 70 L156 70 L150 56Z', '#ffd3b0', 4) + FE(150, 59, 2, 3, EYE)
                 + f'<rect {st("#ffb3c1", 3)} x="144" y="106" width="12" height="7" rx="2.5"/></g>')
        p.append(C(166, 46, 6, '#ffffff', 3.5) + C(180, 26, 9, '#ffffff', 3.5) + FE(177, 23, 3, 2, '#e8f4ff'))
    if pose == 'sleepy':
        p.append(L('M152 22 L168 22 L152 38 L168 38', '#b8a2f0', 5) + L('M174 4 L186 4 L174 16 L186 16', '#b8a2f0', 5))
    body = ''.join(p)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200" data-codeart="bao-chibi-{pose}"><defs>{"".join(chibi.DEFS.values())}</defs>{body}</svg>'

out = pathlib.Path(__file__).resolve().parent.parent / 'art'
for pose in ('wave', 'cheer', 'think', 'sleepy'):
    (out / f'bao-{pose}.svg').write_text(bear(pose), encoding='utf-8')
# overlays for the untilted open-eye poses: eyelids closed (blink), mouth open (talking)
LID = {70: '#918aa3', 130: '#716685'}   # fur colour around each eye, sampled from the rendered bao-wave.svg (the edge light/shadow shifts it)
blink = ''.join(FE(x, EY - 1.5, 13.6, 16.5, LID[x]) + L(f'M{x - 10} {EY} Q{x} {EY + 8} {x + 10} {EY}', EYE, 5) for x in EX)
mouth = (FE(100, 119, 18, 8.6, MUZ) + P('M90 113 Q100 129 110 113Z', '#c8505a', 3.2) + FE(100, 121.6, 4.5, 2.4, '#ff9aa8'))
for name, inner in (('blink', blink), ('mouth', mouth)):
    (out / f'bao-{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200" data-codeart="bao-chibi-{name}">{inner}</svg>', encoding='utf-8')
print('bao ok')
