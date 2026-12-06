# Car-bingo and sticker pictures for the Taiwan Passport app, in the chibi style of chibi.py.
# Output: ../art/icons/<slug>.svg (100 x 100). Code-drawn, no image model.
import pathlib
import chibi

out = pathlib.Path(__file__).resolve().parent.parent / 'art' / 'icons'
out.mkdir(exist_ok=True)
for slug, f in chibi.D.items():
    chibi.DEFS.clear(); body = f(); defs = ''.join(chibi.DEFS.values())
    (out / f'{slug}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" '
                                     f'data-codeart="chibi-{slug}"><defs>{defs}</defs>{body}</svg>', encoding='utf-8')
print(len(chibi.D), 'icons')

# Colouring pages: the same pictures as line art (outlined shapes turn white, eyes stay, blush and shine go).
import re
EYE = chibi.EYE
PAGES = ['strawberry', 'sheep', 'capybara', 'teapot', 'taipei-101', 'butterfly', 'duckling', 'goat', 'plane', 'lantern',
         'bubble-tea', 'teddy', 'ice-cream', 'home', 'ferris-wheel', 'flower']
def line_art(svg):
    # one-silhouette animals: keep only their outer outline (all parts outlined, then filled white on top)
    kos = []
    def keep(m): kos.append((m.group(1), m.group(2))); return f'\x00{len(kos) - 1}\x00'
    svg = re.sub(r'<g class="ko"[^>]*stroke-width="([0-9.]+)"[^>]*>(.*?)</g>', keep, svg)
    svg = re.sub(r' (filter|clip-path)="url\(#[^)]*\)"', '', svg)
    svg = svg.replace('fill="url(#eyeg)"', f'fill="{EYE}"')
    def fix(m):
        tag = m.group(0)
        if 'stroke=' in tag:
            tag = re.sub(r'stroke="#[0-9a-fA-F]{6}"', f'stroke="{chibi.LN}"', tag)
            return re.sub(r'fill="[^"]*"', 'fill="#ffffff"', tag)
        f = re.search(r'fill="(#[0-9a-fA-F]{3,6})"', tag)
        return tag if f and f.group(1).lower() in (EYE.lower(),) else ''
    svg = re.sub(r'<(path|circle|ellipse|rect)\b[^>]*/>', fix, svg)
    def back(m):
        w, inner = kos[int(m.group(1))]
        return (f'<g fill="#ffffff" stroke="{chibi.LN}" stroke-width="{float(w) * .8:.1f}" stroke-linejoin="round">{inner}</g>'
                f'<g fill="#ffffff">{inner}</g>')
    return re.sub('\x00(\\d+)\x00', back, svg)
cout = out.parent / 'color'
cout.mkdir(exist_ok=True)
for slug in PAGES:
    (cout / f'{slug}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1000" height="1000" '
                                      f'data-codeart="colour-{slug}">{line_art(chibi.D[slug]())}</svg>', encoding='utf-8')
print(len(PAGES), 'colouring pages')
