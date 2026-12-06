# Bao the Formosan black bear cub: code-drawn SVG poses (original character)
L = '<style>.s{fill:none;stroke:#1f1a24;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}.sw{fill:none;stroke:#ffffff;stroke-width:4;stroke-linecap:round}.sm{fill:none;stroke:#4f9fd6;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}</style>'
def arm(cx, cy, ang, length=40):
    # arm as a rounded capsule rotated about the shoulder; paw pad at the end
    return (f'<g transform="rotate({ang} {cx} {cy})">'
            f'<rect class="c-fur" x="{cx-13}" y="{cy}" width="26" height="{length}" rx="13"/>'
            f'<circle class="c-tan" cx="{cx}" cy="{cy+length-10}" r="7"/></g>')
def bear(pose):
    p = []
    tilt = {'sleepy': -6}.get(pose, 0)
    # backpack behind the body
    p.append('<rect class="c-packdark" x="56" y="128" width="88" height="56" rx="20"/>')
    p.append('<rect class="c-pack" x="60" y="124" width="80" height="54" rx="18"/>')
    # arms behind/at sides depending on pose
    arms_back = {'wave': [arm(62,138,38)], 'cheer': [], 'think': [arm(62,138,30)], 'sleepy': [arm(62,140,20), arm(138,140,-20)]}[pose]
    p += arms_back
    # feet
    for fx in (76, 124):
        p.append(f'<ellipse class="c-fur" cx="{fx}" cy="186" rx="20" ry="12"/><ellipse class="c-tan" cx="{fx}" cy="186" rx="11" ry="7"/>')
    # body + chest crescent (Formosan black bear "V")
    p.append('<ellipse class="c-fur" cx="100" cy="152" rx="44" ry="38"/>')
    p.append('<path class="c-cream" d="M72 128 Q100 160 128 128 Q122 146 100 150 Q78 146 72 128 Z"/>')
    # backpack straps
    p.append('<path class="c-pack" d="M70 122 L78 122 L84 160 L76 162 Z"/><path class="c-pack" d="M130 122 L122 122 L116 160 L124 162 Z"/>')
    # front arms
    raised = {'wave': [arm(140,132,-128,46)], 'cheer': [arm(60,132,128,46), arm(140,132,-128,46)],
              'think': [arm(138,138,-158,34)], 'sleepy': []}[pose]
    # head group (tilt for sleepy)
    h = [f'<g transform="rotate({tilt} 100 80)">']
    for ex in (48, 152):
        h.append(f'<circle class="c-fur" cx="{ex}" cy="34" r="20"/><circle class="c-tan" cx="{ex}" cy="35" r="10"/>')
    h.append('<ellipse class="c-fur" cx="100" cy="80" rx="60" ry="54"/>')
    # cap: dome + brim + badge
    h.append('<path class="c-cap" d="M52 52 Q100 -6 148 52 Q100 40 52 52 Z"/>')
    h.append('<path class="c-capdark" d="M50 52 Q100 38 150 52 Q154 60 146 60 Q100 48 54 60 Q46 60 50 52 Z"/>')
    h.append('<circle class="c-pack" cx="100" cy="30" r="8"/>')
    # muzzle + nose
    h.append('<ellipse class="c-cream" cx="100" cy="102" rx="30" ry="22"/>')
    h.append('<ellipse class="c-nose" cx="100" cy="93" rx="10" ry="7"/><ellipse class="c-white" cx="96" cy="91" rx="3" ry="2"/>')
    # cheeks
    h.append('<ellipse class="c-cheek" cx="58" cy="100" rx="11" ry="7"/><ellipse class="c-cheek" cx="142" cy="100" rx="11" ry="7"/>')
    # eyes
    if pose in ('wave', 'think'):
        dx, dy = (0, 0) if pose == 'wave' else (4, -4)
        for ex in (76, 124):
            h.append(f'<ellipse class="c-white" cx="{ex}" cy="76" rx="12" ry="14"/>')
            h.append(f'<circle class="c-pupil" cx="{ex+dx}" cy="{78+dy}" r="8"/><circle class="c-white" cx="{ex+dx+3}" cy="{74+dy}" r="3"/>')
    elif pose == 'cheer':
        h.append('<path class="sw" d="M66 80 Q76 66 86 80"/><path class="sw" d="M114 80 Q124 66 134 80"/>')
    else:
        h.append('<path class="sw" d="M66 76 Q76 84 86 76"/><path class="sw" d="M114 76 Q124 84 134 76"/>')
    # mouth
    if pose == 'cheer':
        h.append('<path class="c-capdark" d="M88 104 Q100 124 112 104 Z"/>')
    elif pose == 'sleepy':
        h.append('<ellipse class="c-capdark" cx="100" cy="110" rx="4" ry="5"/>')
    elif pose == 'think':
        h.append('<path class="s" d="M92 108 Q100 106 108 110"/>')
    else:
        h.append('<path class="s" d="M100 100 L100 106"/><path class="s" d="M88 106 Q94 113 100 106 Q106 113 112 106"/>')
    h.append('</g>')
    p += h
    p += raised
    # extras
    if pose == 'wave':
        p.append('<path class="sm" d="M176 30 Q186 42 180 56"/><path class="sm" d="M186 22 Q200 40 192 62"/>')
    if pose == 'cheer':
        for (x, y, r) in ((20, 40, 10), (182, 34, 12), (30, 150, 7), (176, 140, 8)):
            p.append(f'<path class="c-sparkle" d="M{x} {y-r} L{x+r*0.3} {y-r*0.3} L{x+r} {y} L{x+r*0.3} {y+r*0.3} L{x} {y+r} L{x-r*0.3} {y+r*0.3} L{x-r} {y} L{x-r*0.3} {y-r*0.3} Z"/>')
    if pose == 'think':
        # pencil held in the raised paw, thought bubbles
        p.append('<g transform="rotate(32 152 110)"><rect class="c-pencil" x="146" y="66" width="12" height="40" rx="2"/>'
                 '<path class="c-wood" d="M146 66 L158 66 L152 52 Z"/><path class="c-nose" d="M150 57 L154 57 L152 52 Z"/></g>')
        p.append('<circle class="c-bubble" cx="168" cy="44" r="6"/><circle class="c-bubble" cx="180" cy="26" r="9"/>'
                 '<ellipse class="c-bubble" cx="176" cy="8" rx="1" ry="1"/>')
    if pose == 'sleepy':
        p.append('<path class="sm" d="M150 20 L166 20 L150 36 L166 36"/><path class="sm" d="M172 2 L184 2 L172 14 L184 14"/>')
    body = ''.join(p)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200" data-codeart="bao-{pose}">{L}{body}</svg>'
import pathlib
for pose in ('wave', 'cheer', 'think', 'sleepy'):
    pathlib.Path(f'bao-{pose}.svg').write_text(bear(pose), encoding='utf-8')
print('ok')
