"""Neue Fraktionsstruktur (v40) – wird von bauen.py nach dem Zusammensetzen aufgerufen.

Die YAML-Daten bleiben unverändert. Dieser Schritt ordnet die fertig zusammengesetzten
Fraktionsseiten nur neu an:

  Kopfleiste : Heimatsystem (Planeten, Ressourcen, Einfluss, Summe, Einordnung),
               Massenprodukte, Quantensprung, Start-Technologie, Startaufstellung
  Überblick  : 1 Stärken & Schwächen · 2 Fraktionsfähigkeiten · 3 Fraktionstechnologien
               · 4 Quantensprung · 5 Vertragskarte
  Anführer & Einheiten : 1 Agent · Kommandant · Held · 2 Mech & Flaggschiff
  Technologie : 1 Technologiebaum · 2 Praxis-Check: Darum lohnen sich diese Technologien
  Start, Spielmitte & Sieg : 1 Die erste Runde · 2 Spielmitte & Weg zum Sieg
               · 3 Gegner im Vergleich · 4 Häufige Fehler · 5 Checkliste pro Runde
  Quellen    : unverändert
  Entfernt   : Kasten „Dein Heimatsystem“, Abschnitt „Expedition: womit freischalten?“

Bereits umgebaute Fraktionen werden erkannt und übersprungen.
"""
import re, json, yaml, html as H
from pathlib import Path

CSS = '''<style id="fraktion-v40">
.fpage .stats.stats2{display:grid!important;grid-template-columns:1.25fr .7fr 1.3fr!important;gap:10px!important;overflow:visible;margin:12px 0 0!important;padding:0!important}
.fpage .stats2 .stat{max-width:none!important;flex:initial;min-width:0}
.stats2 .st-home{grid-row:span 2}

.stats2 .st-bt{grid-column:span 2}
.stats2 .st-start{grid-column:1/-1}
.st-h{display:flex;justify-content:space-between;align-items:center;gap:6px}
.st-h .mk{font-size:.62em;margin:0}
.stats2 table.hsys{width:100%;margin:6px 0 0;border-collapse:collapse;font-size:.9em;background:none}
.stats2 .hsys th{font-size:.68em;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;font-weight:600;padding:2px 6px 4px;text-align:left;background:none;border:0}
.stats2 .hsys td{padding:4px 6px;border:0;border-top:1px solid var(--line);font-weight:700;background:none}
.stats2 .hsys .n{text-align:center;width:26%}
.stats2 .hsys tr.hsum td{border-top:2px solid var(--line);font-weight:800;color:var(--c)}
.stats2 .hsys .chk{font-size:.7em}
.st-note{margin:8px 0 0;font-size:.84em;line-height:1.4}
.st-leg{margin:4px 0 0;font-size:.74em;line-height:1.35;color:var(--mu)}
.uchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.uchip{border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:.86em;font-weight:600;background:color-mix(in srgb,var(--c) 12%,transparent);line-height:1.35}
.cc .stats2{grid-template-columns:1fr 1fr!important}
.cc .stats2 .st-home,.cc .stats2 .st-tech,.cc .stats2 .st-bt{grid-column:1/-1;grid-row:auto}
@media(max-width:700px){.fpage .stats.stats2{grid-template-columns:1fr 1fr!important;gap:8px!important}.stats2 .st-home,.stats2 .st-bt{grid-column:1/-1;grid-row:auto}.fpage .stats2 .stat small{font-size:.66em}}
.tpc{border-top:3px solid var(--tc)}
.tpc .ftc-h{align-items:flex-start}
.tp-when{font-size:.72em;border:1px solid var(--line);border-radius:999px;padding:2px 9px;white-space:nowrap;color:var(--mu)}
.tpc .tp-l{margin:10px 0 2px}
.tpc ul{margin:0 0 6px}
</style>'''

SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
ICON = {
    'ov': SVG % '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    'ld': SVG % '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    'tech': SVG % '<path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    'win': SVG % '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>',
}
TABS = [('ov', 'Überblick', 'Überblick'), ('ld', 'Anführer &amp; Einheiten', 'Anführer'),
        ('tech', 'Technologie', 'Technologie'), ('win', 'Start, Spielmitte &amp; Sieg', 'Spielverlauf')]
COL = {'Blau': '#4aa8ff', 'Grün': '#3fcf7f', 'Gelb': '#e8c43a', 'Rot': '#ff6b6b'}
UPG = {'INFANTERIE': 'infanterie ii', 'TRÄGER': 'träger ii', 'SCHLACHTSCHIFF': 'schlachtschiff ii',
       'KREUZER': 'kreuzer ii', 'ZERSTÖRER': 'zerstörer ii', 'JÄGER': 'jäger ii',
       'RAUMWERFT': 'raumwerft ii', 'PVS': 'pvs ii', 'KRIEGSSONNE': 'kriegssonne ii'}


def strip(t): return re.sub(r'<[^>]+>', '', t)
def nk(n): return re.sub(r'\s*Ω+', '', strip(H.unescape(n))).strip().lower()


QS = yaml.safe_load((Path(__file__).resolve().parent.parent / 'daten' / 'quantensprung.yaml').read_text(encoding='utf-8'))


class Umbau:
    def __init__(self, text_mit_allem):
        q = text_mit_allem
        i = q.find('var TT=')
        self.TT = json.JSONDecoder().raw_decode(q[i + 7:])[0] if i >= 0 else {}
        self.G = {}
        for m in re.finditer(r'<div class="card ftc tcard" id="(tech-[a-z0-9]+)" style="--tc:([^"]+)">(.*?)</div></div></div>', q):
            tid, tc, b = m.groups()
            h = re.search(r'<h3[^>]*>(.*?)(?: <span class="hint">\((.*?)\)</span>)?</h3>', b)
            g = lambda p: (re.search(p, b).group(1).strip() if re.search(p, b) else '')
            d = dict(id=tid, tc=tc, name=h.group(1).strip(), en=h.group(2),
                     tag=strip(g(r'<span class="tag"[^>]*>(.*?)</span>')), pre=strip(g(r'<b>Voraussetzung:</b>(.*?)</p>')),
                     rule=g(r'<div class="rule">(.*?)</div>'), why=g(r'<p><b>Wofür gut:</b>(.*?)</p>'),
                     tip=g(r'<div class="tip">(.*?)</div>'))
            self.G[nk(d['name'])] = d
            if d['en']: self.G[nk(d['en'])] = d
        m = re.search(r'<p class="hint hinfo"[^>]*>(<svg.*?</svg>)', q)
        self.HI = m.group(1) if m else ''
        self.bericht = []

    # ---------- Hilfen ----------
    @staticmethod
    def panel(x, tab, nxt):
        o = '<div class="tabp" data-tab="%s" role="tabpanel">' % tab
        a = x.index(o) + len(o); b = x.index('<div class="tabp" data-tab="%s" role="tabpanel">' % nxt)
        inner = x[a:b]; assert inner.endswith('</div>'), tab
        parts = re.split(r'(?=<div class="sub" id="[^"]+-[a-z0-9]+">)', inner[:-6])
        ch = {re.match(r'<div class="sub" id="[^"]+-([a-z0-9]+)">', p).group(1): p for p in parts[1:]}
        return parts[0], ch

    @staticmethod
    def titel(chunk, n, t):
        return re.sub(r'^(<div class="sub" id="[^"]+">)[^<]*', lambda m: m.group(1) + t, chunk, count=1)

    @staticmethod
    def inreiter(text, links):
        return '<div class="inreiter">%s<span class="spr">%s</span></div>' % ('<p>%s</p>' % text if text else '', ' '.join('<a href="#%s">%s</a>' % l for l in links))

    # ---------- Kopfleiste ----------
    def quantensprung(self, x, fid, name):
        """Feld mit Wirkung, Zusammenspiel und Farbsynergie (Texte: daten/quantensprung.yaml)"""
        q = QS[fid]; te = lambda t: H.escape(t, quote=False)
        i = x.index('id="%s-bt"' % fid)
        syn = re.search(r'<b>Synergie:</b>\s*(?:(Blau|Grün|Gelb|Rot) ⇄ (Blau|Grün|Gelb|Rot)|keine)', x[i:])
        if not syn: raise ValueError('Synergie im Abschnitt Quantensprung nicht gefunden')
        wer, _, womit = q['passt'].partition(': ')
        o = ('<div class="stat st-bt"><small>Quantensprung <span class="nte">nur mit Thunder’s Edge</span></small><b>%s</b><p class="bt-w">%s</p>'
             '<div class="bt-z"><div class="bt-p"><i>Spielt zusammen mit</i><p><strong>%s:</strong> %s</p></div><div class="bt-s"><i>Farbsynergie</i>') % (name, te(q['wirkung']), te(wer), te(womit))
        a, b = syn.group(1), syn.group(2)
        if not a: return o + '<p>Keine. Nekro forscht nicht, Voraussetzungen spielen für dich daher keine Rolle.</p></div></div></div>'
        # Technologien, bei denen eine der beiden Farben verlangt wird: erst die eigenen, dann die aus dem empfohlenen Weg
        eigene = [(d['name'], d['pre']) for d in {id(d): d for d in self.ftechs(x[x.index('id="%s-ft"' % fid):]).values()}.values()]
        weg = [strip(n) for n, w in re.findall(r'<span class="node">(.*?)<small>(.*?)</small>', x) if not w.startswith('Start')]
        namen = [n for n, pre in eigene if a in pre or b in pre]
        for t in weg:
            for n in re.split(r'\s*(?:,|/| oder | \+ | → )\s*', H.unescape(t)):
                v = self.TT.get(n.strip())
                if v and (a in v[1] or b in v[1]) and n.strip() not in namen: namen.append(n.strip())
        o += '<p class="bt-f">%s ⇄ %s</p><p>Beim Forschen zählen deine Technologien dieser beiden Farben wahlweise als die andere.</p>' % (a, b)
        if namen: o += '<p class="bt-t">Hilft dir bei: %s.</p>' % te(' und '.join([', '.join(namen[:4][:-1]), namen[:4][-1]]) if len(namen) > 1 else namen[0])
        else: o += '<p class="bt-t">Deine Fraktionstechnologien und der empfohlene Weg brauchen andere Farben, der Nutzen ist hier also klein.</p>'
        return o + '</div></div></div>'

    def kopf(self, x, fid):
        st = re.search(r'<div class="stats">(.*?)</div></div>(?=<div class="tabs")', x)
        tiles = dict(re.findall(r'<div class="stat"><small>(.*?)</small><b>(.*?)</b></div>', st.group(0)))
        hb = re.search(r'<div class="card homebox">.*?</table>.*?</p>.*?</p></div>(?=<div class="card profile")', x).group(0)
        mk = re.search(r'</h3>(<span class="mk[^"]*">.*?</span>)</div>', hb).group(1)
        rows = re.findall(r'<tr( class="hsum")?><td>(.*?)</td><td[^>]*>(.*?)</td><td[^>]*>(.*?)</td></tr>', hb)
        ps = re.findall(r'<p(?:\s[^>]*)?>(.*?)</p>', hb[hb.find('</table>'):])
        trs = ''.join('<tr%s><td>%s</td><td class="n">%s</td><td class="n">%s</td></tr>' % r for r in rows)
        hv = strip(tiles['Heimat']); pm = re.search(r'\((.*?)\)', hv)
        extra = pm.group(1) if pm else (hv if hv.startswith('je nach') else '')
        heim = {'keleres': [('mentak', '', 'Mentak'), ('xxcha', '', 'Xxcha'), ('argent', '', 'Argent')],
                'firmament': [(fid, '', 'Als Firmament'), (fid, '2', 'Als Obsidian')]}.get(fid, [(fid, '', '')])
        pn = ', '.join(strip(r[1]) for r in rows if not r[0])
        feld = '<div class="hts n%d%s">%s</div>' % (len(heim), ' obs' if fid == 'firmament' else '', ''.join(
            '<figure><button type="button" class="ht bi-%s-heimat%s" aria-label="Heimatsystem vergrößern: %s"></button>%s</figure>'
            % (h, z, H.escape(t or H.unescape(pn)), '<figcaption>%s</figcaption>' % t if t else '') for h, z, t in heim))
        home = ('<div class="stat st-home"><div class="st-h"><small>Heimatsystem%s</small>%s</div>'
                + feld.replace('%', '%%') + '<table class="hsys"><tr><th>Planet</th><th class="n">Ressourcen</th><th class="n">Einfluss</th></tr>%s</table>'
                '<p class="st-note">%s</p><p class="st-leg">%s</p></div>') % (' · ' + extra if extra else '', mk, trs, ps[0], ps[1] if len(ps) > 1 else '')
        sa = re.search(r'<div class="card "><h3>Startaufstellung</h3>(.*?)</div>', x)
        chips = ''.join('<span class="uchip">%s</span>' % u.strip() for u in re.split(r'\s·\s', sa.group(1)))
        neu = ('<div class="stats stats2">' + home +
               '<div class="stat"><small>Massenprodukte</small><b>%s</b></div>' % tiles['Massenprodukte'] +
               '<div class="stat st-tech"><small>Start-Technologie</small><b>%s</b></div>' % tiles['Start-Technologie'] +
               self.quantensprung(x, fid, tiles['Quantensprung']) +
               '<div class="stat st-start"><small>Startaufstellung</small><div class="uchips">%s</div></div></div>' % chips)
        x = x[:st.start()] + neu + x[st.end():]
        return x.replace(hb, '', 1).replace(sa.group(0), '', 1)

    # ---------- Praxis-Check ----------
    @staticmethod
    def ftechs(chunk):
        out = {}
        for m in re.finditer(r'<div class="card ftc">(.*?)</div></div></div>', chunk):
            b = m.group(1) + '</div>'
            h = re.search(r'<h3[^>]*>(.*?)(?: <span class="hint">\((.*?)\)</span>)?</h3>', b)
            g = lambda p: (re.search(p, b).group(1).strip() if re.search(p, b) else '')
            d = dict(name=h.group(1).strip(), en=h.group(2), tag=strip(g(r'<span class="tag">(.*?)</span>')),
                     vd=g(r'(<span class="vd [^"]+">.*?</span>)'), pre=strip(g(r'<b>Voraussetzung:</b>(.*?)</p>')),
                     mean=g(r'<b>Was das im Spiel bedeutet:</b>(.*?)</p>'), tip=g(r'<div class="tip">(.*?)</div>'),
                     when=g(r'<b>Wann\?</b>(.*?)</div>'), why=g(r'<b>Warum\?</b>(.*?)</div>'))
            out[nk(d['name'])] = d
            if d['en']: out[nk(d['en'])] = d
            um = re.match(r'EINHEITEN-AUFWERTUNG \((.*?)\)', d['tag'])
            if um and UPG.get(um.group(1)): out[UPG[um.group(1)]] = d
        return out

    def praxis(self, fid, fname, te, ft):
        FT = self.ftechs(ft)
        path = re.findall(r'<span class="node">(.*?)<small>(.*?)</small></span>', te)
        ul = re.search(r'<ul class="">(.*?)</ul>', te)
        items = re.findall(r'<li>(.*?)</li>', ul.group(1)) if ul else []
        names = {k: ('g', d) for k, d in self.G.items()}
        for k, v in self.TT.items():
            if nk(k) not in names: names[nk(k)] = ('tt', (k, v))
        for k, d in FT.items(): names[k] = ('f', d)
        keys = sorted(names, key=len, reverse=True)
        same = lambda a, b: names[a][1] is names[b][1]

        def finde(text):
            t = re.sub(r'\s*ω+', '', strip(H.unescape(text)).lower()); res = []
            for k in keys:
                for m in re.finditer(r'(?<![\w-])' + re.escape(k) + r'(?![\w])', t):
                    if not any(a <= m.start() < b for a, b, _ in res): res.append((m.start(), m.start() + len(k), k))
            return [k for _, _, k in sorted(res)]
        order, when, zu, rest = [], {}, {}, []
        for node, sm in path:
            for k in finde(node):
                if not any(same(k, o) for o in order): order.append(k); when[k] = strip(sm)
        for it in items:
            ks = finde(it); tgt = next((o for k in ks for o in order if same(k, o)), None)
            if not tgt and ks and re.sub(r'\s*ω+', '', strip(H.unescape(it)).lower().lstrip()).startswith(ks[0]):
                order.append(ks[0]); tgt = ks[0]
            (zu.setdefault(tgt, []).append(it) if tgt else rest.append(it))
        karten = []
        for k in order:
            typ, d = names[k]
            w = '<span class="tp-when">%s</span>' % ('Im Pfad: ' + when[k] if k in when else 'Ergänzung')
            lst = ('<p class="tp-l"><b>Für %s besonders wichtig:</b></p><ul>%s</ul>' % (fname, ''.join('<li>%s</li>' % i for i in zu[k]))) if k in zu else ''
            if typ == 'g':
                karten.append('<div class="card ftc tpc" style="--tc:%s"><div class="ftc-h"><div><span class="tag" style="color:%s">%s · ALLGEMEIN</span><h3 style="margin:2px 0 0">%s</h3></div>%s</div>'
                              '<p class="hint" style="margin:6px 0 0"><b>Voraussetzung:</b> %s</p><p><b>Was sie macht:</b> %s</p><p><b>Warum sie gut ist:</b> %s</p>%s'
                              '<div class="tip">%s</div><p class="hint" style="margin:8px 0 0"><a href="#%s">→ Karte im Kapitel Technologien</a></p></div>'
                              % (d['tc'], d['tc'], d['tag'].split(' · ')[0], d['name'], w, d['pre'], d['rule'], d['why'], lst, d['tip'], d['id']))
            elif typ == 'f':
                karten.append('<div class="card ftc tpc" style="--tc:var(--c)"><div class="ftc-h"><div><span class="tag">%s</span><h3 style="margin:2px 0 0">%s</h3></div>%s</div>'
                              '<p class="hint" style="margin:6px 0 0"><b>Voraussetzung:</b> %s · %s</p><p><b>Was sie macht:</b> %s</p><p><b>Warum sie gut ist:</b> %s</p>%s%s'
                              '<p class="hint" style="margin:8px 0 0"><a href="#%s-ft">→ Kartentext unter Fraktionstechnologien (Überblick)</a></p></div>'
                              % (d['tag'], d['name'], d['vd'], d['pre'], w, d['mean'], d['why'] or d['when'], lst,
                                 ('<div class="tip">%s</div>' % d['tip']) if d['tip'] else '', fid))
            else:
                nm, v = d; tc = COL.get(v[0], 'var(--c)')
                karten.append('<div class="card ftc tpc" style="--tc:%s"><div class="ftc-h"><div><span class="tag" style="color:%s">%s · %s</span><h3 style="margin:2px 0 0">%s</h3></div>%s</div>'
                              '<p class="hint" style="margin:6px 0 0"><b>Voraussetzung:</b> %s</p><p><b>Was sie macht und warum sie gut ist:</b> %s</p>%s</div>'
                              % (tc, tc, H.escape(v[0]).upper(), H.escape(v[3]).upper(), H.escape(nm), w, H.escape(v[1]), H.escape(v[2]), lst))
        out = ('<div class="ftgrid tpgrid">' + ''.join(karten) + '</div>') if karten else ''
        if rest:
            out += '<div class="card" style="margin-top:14px;border-left:4px solid var(--c)"><h3>Weitere Praxis-Tipps</h3><ul>%s</ul></div>' % ''.join('<li>%s</li>' % i for i in rest)
        return out

    # ---------- eine Fraktion ----------
    def fraktion(self, x, fid):
        x = self.kopf(x, fid)
        t0 = x.index('<div class="tabs" role="tablist">'); t1 = x.index('<div class="tabp" data-tab="ov" role="tabpanel">')
        qcbtn = re.search(r'<button type="button" role="tab" class="tabbtn" data-tab="qc">.*?</button>', x[t0:t1]).group(0)
        tabs = ('<div class="tabs" role="tablist">' + ''.join(
            '<button type="button" role="tab" class="tabbtn" data-tab="%s"><span class="tic">%s</span><span class="tl">%s</span><span class="ts">%s</span></button>'
            % (k, ICON[k], l, s) for k, l, s in TABS) + qcbtn + '</div>')
        ovpre, ov = self.panel(x, 'ov', 'r1'); _, r1 = self.panel(x, 'r1', 'ld')
        _, ld = self.panel(x, 'ld', 'win'); _, win = self.panel(x, 'win', 'qc')
        assert set(ov) == {'fn', 'sw', 'bt'} and set(r1) == {'r1', 'te', 'ft', 'ex'} and set(ld) == {'ld', 'un', 'dp'} and set(win) == {'ph', 'mu', 'er', 'ck'}, 'unerwartete Abschnitte'
        ovpre = re.sub(r'^<p class="inreiter">.*?</p>', '', ovpre, count=1)
        # Leitsatz und Kurzerklärung stehen ohne Kasten am Anfang
        ovpre, k = re.subn(r'(<div class="quote">.*?</div>)(.*?)<div class="card" style="[^"]*"><h3 class="ich">(?:<svg.*?</svg>)?(Kurz erklärt für Einsteiger</h3><p)[^>]*>(.*?</p>)</div>',
                           r'<div class="kurz">\1<h3 class="nurvor">\3>\4</div>\2', ovpre, count=1, flags=re.S)
        assert k == 1, 'Kurzerklärung nicht gefunden'
        # Hinweis auf uneinige Quellen erst nach der Geschichte
        bw = re.search(r'<div class="card box-w".*?</div>', ovpre[:ovpre.index('<div class="kurz">')], re.S)
        if bw: ovpre = ovpre.replace(bw.group(0), '', 1).replace('</details>', '</details>' + bw.group(0), 1)
        fn = ov['fn'].replace('Wie die Fraktion startet und welche Sonderregeln sie hat.',
                              'Welche Sonderregeln die Fraktion hat – ihre Fähigkeiten auf dem Fraktionsbogen. Die Startaufstellung steht oben in der Kopfleiste.')
        bt = re.match(r'<div class="sub" id="[^"]+">\d+ · ([^<]*)', ov['bt']).group(1)
        T = self.titel
        e = ovpre.index('</p></div>', ovpre.index('<div class="kurz">')) + len('</p></div>')
        OV = ('<div class="tabp" data-tab="ov" role="tabpanel">' +
              ovpre[:e] + self.inreiter('',
                            [(fid + '-sw', 'Stärken &amp; Schwächen'), (fid + '-fn', 'Fraktionsfähigkeiten'), (fid + '-ft', 'Fraktionstechnologien'), (fid + '-bt', bt), (fid + '-dp', 'Vertragskarte')]) +
              ovpre[e:] + T(ov['sw'], 1, 'Stärken &amp; Schwächen') + T(fn, 2, 'Fraktionsfähigkeiten') + T(r1['ft'], 3, 'Fraktionstechnologien') +
              T(ov['bt'], 4, bt) + T(ld['dp'], 5, 'Vertragskarte') + '</div>')
        LD = ('<div class="tabp" data-tab="ld" role="tabpanel">' +
              self.inreiter('Deine Sonderfiguren: Anführer, Mech und Flaggschiff.', [(fid + '-ld', 'Agent · Kommandant · Held'), (fid + '-un', 'Mech &amp; Flaggschiff')]) +
              T(ld['ld'], 1, 'Agent · Kommandant · Held') + T(ld['un'], 2, 'Mech &amp; Flaggschiff') + '</div>')
        te = r1['te']
        m = re.search(r'<div class="card "><h3>Empfohlene Reihenfolge</h3>(<div class="path">.*?</div>)(<ul class="">.*?</ul>)?</div>', te)
        fname = re.sub(r'^(Das|Die|Der|Den) ', lambda q: q.group(1).lower() + ' ', re.search(r'<h1>(.*?)</h1>', x).group(1))
        TE = (T(te[:m.start()], 1, 'Technologiebaum') + '<div class="card"><h3>Empfohlene Reihenfolge</h3>' + m.group(1) +
              '<p class="hint" style="margin:10px 0 0">Was die einzelnen Technologien bringen und warum sie hier stehen, erklärt der <a href="#%s-tp">Praxis-Check</a> darunter. Den kompletten Baum aller Farben findest du im Kapitel <a href="#zt2">Technologien</a>.</p></div>' % fid +
              te[m.end():] +
              '<div class="sub" id="%s-tp">Praxis-Check: Darum lohnen sich diese Technologien<span class="mk mk-e">◆ EINSCHÄTZUNG</span></div>' % fid +
              '<p class="hint hinfo" style="margin:-4px 0 10px">%sJede Technologie aus deinem Pfad: was sie macht, warum sie für diese Fraktion gut ist und ein Tipp für die Praxis. Regeltexte und Tipps stammen aus den Technologie- und Fraktionstechnologie-Karten des Kompendiums.</p>' % self.HI +
              self.praxis(fid, fname, te, r1['ft']))
        TECH = ('<div class="tabp" data-tab="tech" role="tabpanel">' +
                self.inreiter('In welcher Reihenfolge du forschst – und warum sich diese Technologien lohnen. Deine Fraktionstechnologien stehen im Reiter Überblick.',
                              [(fid + '-te', 'Technologiebaum'), (fid + '-tp', 'Praxis-Check')]) + TE + '</div>')
        WIN = ('<div class="tabp" data-tab="win" role="tabpanel">' +
               self.inreiter('Wie das Spiel für dich abläuft: erste Runde, Spielmitte, Weg zum Sieg, gefährliche Gegner, typische Fehler.',
                             [(fid + '-r1', 'Die erste Runde'), (fid + '-ph', 'Spielmitte &amp; Weg zum Sieg'), (fid + '-mu', 'Gegner im Vergleich'), (fid + '-er', 'Häufige Fehler'), (fid + '-ck', 'Checkliste')]) +
               T(r1['r1'], 1, 'Die erste Runde') + T(win['ph'], 2, 'Spielmitte &amp; Weg zum Sieg') + T(win['mu'], 3, 'Gegner im Vergleich') +
               T(win['er'], 4, 'Häufige Fehler') + T(win['ck'], 5, 'Checkliste pro Runde') + '</div>')
        q0 = x.index('<div class="tabp" data-tab="qc" role="tabpanel">')
        return x[:t0] + tabs + OV + LD + TECH + WIN + x[q0:]

    def seite(self, s):
        """Baut alle Fraktionen einer zusammengesetzten Seite um. Gibt (html, fehler, umgebaut) zurück."""
        fehler, n = [], 0
        starts = [m.start() for m in re.finditer(r'<section class="page fpage" data-fid="', s)]
        out, last = [], 0
        for a in starts:
            b = s.index('</section>', a) + len('</section>')
            fid = re.match(r'<section class="page fpage" data-fid="(\w+)"', s[a:]).group(1)
            x = s[a:b]
            if 'data-tab="tech"' in x:
                y = x
            else:
                try:
                    y = self.fraktion(x, fid); n += 1
                except Exception as ex:
                    fehler.append(f'Umbau {fid}: {type(ex).__name__} {ex}'); y = x
            out.append(s[last:a]); out.append(y); last = b
        out.append(s[last:])
        s = ''.join(out)
        if 'id="fraktion-v40"' not in s: s = s.replace('</head>', CSS + '</head>', 1)
        return s, fehler, n


def js(app):
    """Kleine Anpassungen im Skript (app.js bzw. eingebettetes Skript)."""
    app = app.replace("['fn','So funktioniert sie']", "['fn','Fraktionsfähigkeiten']")
    if "querySelector('.tabp[data-tab=\"'+t+'\"]')" not in app:
        app = re.sub(r"(\n\s*)setTab\(cur\.f,t,false\);",
                     lambda m: m.group(1) + "if(!cur.f.sec.querySelector('.tabp[data-tab=\"'+t+'\"]'))t='ov';" + m.group(1) + "setTab(cur.f,t,false);", app, count=1)
    return app


def umbauen(S, WEB, APP):
    """Für bauen.py: S = Einzeldatei, WEB = index.html der Webseite, APP = app.js."""
    u = Umbau(S + APP)
    S, f1, n = u.seite(js(S))
    WEB, f2, _ = u.seite(WEB)
    APP = js(APP)
    fehler = f1 + [f for f in f2 if f not in f1]
    if "querySelector('.tabp[data-tab=\"'+t+'\"]')" not in APP + S:
        fehler.append('Router-Anpassung in app.js nicht eingefügt (Zeile setTab(cur.f,t,false); nicht gefunden)')
    return S, WEB, APP, fehler, n
