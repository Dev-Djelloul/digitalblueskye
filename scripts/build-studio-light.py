# Génère admin/studio-clair.css : chaque couleur de la feuille sombre du Studio reçoit son équivalent clair.
import re, colorsys, pathlib
src = pathlib.Path('admin/index.html').read_text()
css = '\n'.join(re.findall(r'<style>(.*?)</style>', src, re.S))
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
P = ':root[data-theme="light"]'
COLOR = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|(?<![-\w])white(?![-\w])')

def parse(c):
    if c == 'white': return (255, 255, 255, 1.0)
    if c.startswith('#'):
        h = c[1:]
        if len(h) in (3, 4): h = ''.join(x * 2 for x in h)
        if len(h) not in (6, 8): return None
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
    parts = [x for x in re.split(r'[\s,/]+', c[c.index('(') + 1:-1].strip()) if x]
    try:
        r, g, b = (float(x) for x in parts[:3])
        a = 1.0
        if len(parts) > 3: a = float(parts[3][:-1]) / 100 if parts[3].endswith('%') else float(parts[3])
    except ValueError:
        return None
    return (r, g, b, a)

def fmt(h, l, s, a):
    r, g, b = (round(x * 255) for x in colorsys.hls_to_rgb(h, l, s))
    return f'#{r:02x}{g:02x}{b:02x}' if a >= 1 else f'rgba({r}, {g}, {b}, {round(a, 3)})'

def convert(c, kind, accent_bg):
    v = parse(c)
    if not v: return c
    h, l, s = colorsys.rgb_to_hls(v[0] / 255, v[1] / 255, v[2] / 255)
    a = v[3]
    if kind == 'shadow':
        return fmt(h, l, s, round(a * 0.3, 3)) if l < 0.3 else c
    if kind == 'text':
        if accent_bg and l > 0.8: return c
        if s > 0.45 and 0.35 <= l <= 0.85: return fmt(h, 0.34, s, a)
        return fmt(h, max(0.13, min(0.42, 1.02 - l)), min(s, 0.45), a) if l > 0.5 else c
    if kind == 'border':
        if l < 0.4: return fmt(h, 0.82, min(s, 0.35), a)
        if l > 0.85: return fmt(0.68, 0.3, 0.3, a * 1.4 if a < 0.5 else a)
        return c
    # fond
    if l < 0.38: return fmt(h, min(1.0, 0.995 - l * 0.22), min(s, 0.5), a)
    if l > 0.85 and a < 0.35: return fmt(0.68, 0.35, 0.4, a)
    return c

def accent(decls):
    for prop, val in decls:
        if prop.startswith('background'):
            for c in COLOR.findall(val):
                v = parse(c)
                if not v or v[3] < 0.6: continue
                _, l, s = colorsys.rgb_to_hls(v[0] / 255, v[1] / 255, v[2] / 255)
                if s > 0.55 and 0.38 < l < 0.75: return True
    return False

def rules(text):
    i = 0
    while i < len(text):
        j = text.find('{', i)
        if j < 0: return
        head = text[i:j].strip(); depth = 1; k = j + 1
        while depth:
            depth += {'{': 1, '}': -1}.get(text[k], 0); k += 1
        yield head, text[j + 1:k - 1]
        i = k

def prefix(selector):
    out = []
    for s in re.split(r',(?![^(]*\))', selector):
        s = s.strip()
        if s.startswith(':root'): out.append(P + s[5:])
        elif s.startswith('html'): out.append(P + s[4:])
        else: out.append(f'{P} {s}')
    return ', '.join(out)

def walk(text):
    out = []
    for head, body in rules(text):
        if head.startswith('@media'):
            if 'print' in head: continue
            inner = walk(body)
            if inner: out.append(f'{head} {{\n' + '\n'.join(inner) + '\n}')
            continue
        if head.startswith('@'): continue
        decls = [(d.split(':', 1)[0].strip(), d.split(':', 1)[1].strip()) for d in body.split(';') if ':' in d]
        is_accent = accent(decls)
        new = []
        # Texte en dégradé : les couleurs d'origine restent, sinon le fond recouvre les lettres.
        gradient_text = any(prop.endswith('background-clip') and 'text' in val for prop, val in decls)
        for prop, val in decls:
            if gradient_text and 'background' in prop: continue
            if prop.startswith('--'):
                name = prop.lower()
                kind = 'text' if re.search(r'text|muted|ink', name) else 'border' if 'border' in name else 'shadow' if 'shadow' in name else 'bg' if re.search(r'bg|surface|panel|card', name) else None
            elif prop in ('color', 'fill', 'stroke', '-webkit-text-fill-color'): kind = 'text'
            elif prop.startswith('background'): kind = 'bg'
            elif prop.startswith(('border', 'outline')): kind = 'border'
            elif 'shadow' in prop: kind = 'shadow'
            else: kind = None
            if not kind: continue
            changed = COLOR.sub(lambda m: convert(m.group(0), kind, is_accent), val)
            # Toujours réémettre la déclaration : l'ordre de la cascade reste celui d'origine.
            new.append(f'{prop}: {changed};')
        if new: out.append(f'{prefix(head)} {{ ' + ' '.join(new) + ' }')
    return out

header = '/* Généré par scripts/build-studio-light.py depuis les styles de admin/index.html : ne pas modifier à la main. */\n'
pathlib.Path('admin/studio-clair.css').write_text(header + '\n'.join(walk(css)) + '\n')
