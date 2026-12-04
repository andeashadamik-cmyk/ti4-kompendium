"""Räumt das Design auf, ohne das Aussehen zu ändern.

Sichere Regeln:
  1. Leere Regeln entfernen.
  2. Eine Eigenschaft entfernen, wenn später dieselbe Eigenschaft für genau denselben
     Selektor im selben Bereich (gleiche @media-Bedingung) gesetzt wird – die frühere
     kann dann nie wirken.
  3. Doppelte, identische Regeln zusammenführen (die spätere bleibt).
"""
import re


def tokenize(css):
    """Zerlegt CSS in eine Liste von (kontext, selektor, [(prop, wert)]) bzw. ('raw', text)."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out = []; i = 0; n = len(css)

    def read_block(i):
        depth = 0; j = i; q = None
        while j < n:
            c = css[j]
            if q:
                if c == '\\': j += 2; continue
                if c == q: q = None
            elif c in '"\'': q = c
            elif c == '{': depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0: return j
            j += 1
        raise ValueError('Klammer nicht geschlossen')

    def decls(body):
        res = []; buf = ''; q = None; par = 0
        for c in body + ';':
            if q:
                buf += c
                if c == q: q = None
                continue
            if c in '"\'': q = c; buf += c; continue
            if c == '(': par += 1
            if c == ')': par -= 1
            if c == ';' and par == 0:
                if ':' in buf:
                    p, v = buf.split(':', 1); res.append((p.strip().lower(), v.strip()))
                buf = ''
            else: buf += c
        return res

    def parse(text, ctx):
        nonlocal out
        k = 0; L = len(text)
        while k < L:
            br = text.find('{', k)
            if br < 0: break
            sel = text[k:br].strip()
            # Ende des Blocks suchen
            depth = 0; j = br; q = None
            while j < L:
                c = text[j]
                if q:
                    if c == '\\': j += 2; continue
                    if c == q: q = None
                elif c in '"\'': q = c
                elif c == '{': depth += 1
                elif c == '}':
                    depth -= 1
                    if depth == 0: break
                j += 1
            body = text[br + 1:j]
            if sel.startswith('@media') or sel.startswith('@supports'):
                parse(body, ctx + (re.sub(r'\s+', ' ', sel),))
            elif sel.startswith('@'):
                out.append(('raw', ctx, sel + '{' + body + '}'))
            else:
                out.append(('rule', ctx, re.sub(r'\s*,\s*', ',', re.sub(r'\s+', ' ', sel)), decls(body)))
            k = j + 1

    parse(css, ())
    return out


def aufraeumen(css):
    R = tokenize(css)
    vorher = sum(len(r[3]) for r in R if r[0] == 'rule')
    # Regel 2: überschriebene Eigenschaften
    spaeter = {}
    for idx in range(len(R) - 1, -1, -1):
        r = R[idx]
        if r[0] != 'rule': continue
        key = (r[1], r[2]); gesehen = spaeter.setdefault(key, {})
        neu = []
        for p, v in reversed(r[3]):
            imp = '!important' in v
            if p in gesehen and (gesehen[p] or not imp):
                continue
            neu.append((p, v)); gesehen[p] = gesehen.get(p, False) or imp
        R[idx] = ('rule', r[1], r[2], list(reversed(neu)))
    R = [r for r in R if r[0] != 'rule' or r[3]]
    nachher = sum(len(r[3]) for r in R if r[0] == 'rule')
    return R, vorher, nachher


def schreiben(R):
    out = []; ctx = None; ind = ''
    for r in R:
        if r[1] != ctx:
            if ctx: out.append('}' * len(ctx) + '\n')
            ctx = r[1]
            for c in ctx: out.append(c + ' {')
            ind = '  ' * len(ctx)
        if r[0] == 'raw':
            out.append(ind + r[2])
        else:
            body = '; '.join(f'{p}: {v}' for p, v in r[3])
            out.append(f'{ind}{r[2]} {{ {body} }}')
    if ctx: out.append('}' * len(ctx))
    return '\n'.join(out) + '\n'
