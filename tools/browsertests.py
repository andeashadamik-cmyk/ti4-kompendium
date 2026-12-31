"""Klicktests und Kontrastprüfung im echten Browser (laufen bei jedem Bau auf GitHub)."""
KONTRAST_JS = r"""()=>{function rgb(s){var m=s.match(/[\d.]+/g);if(!m)return[0,0,0,1];m=m.map(Number);if(s.indexOf('color(')==0){m=m.slice(0,3).map(function(v){return v*255}).concat(m.length>3?[m[3]]:[1])}return m}
function lum(c){var a=c.slice(0,3).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function bg(el){var st=[];while(el){var c=rgb(getComputedStyle(el).backgroundColor);if(c.length<4)c[3]=1;if(c[3]>0)st.push(c);if(c[3]>=.95)break;el=el.parentElement}
 var r=[255,255,255];if(!el){r=rgb(getComputedStyle(document.body).backgroundColor).slice(0,3)}for(var i=st.length-1;i>=0;i--){var a=st[i][3];r=r.map(function(v,k){return st[i][k]*a+v*(1-a)})}return r}
function gefiltert(el){while(el){var s=getComputedStyle(el);if(s.filter!=='none'||s.webkitTextFillColor==='rgba(0, 0, 0, 0)')return true;el=el.parentElement}return false}
var out={};document.querySelectorAll('.page.on *, aside *').forEach(function(el){var t=[].some.call(el.childNodes,function(n){return n.nodeType===3&&n.nodeValue.trim().length>1});if(!t)return;
 var r=el.getBoundingClientRect();if(!r.width||gefiltert(el))return;var cs=getComputedStyle(el),f=rgb(cs.color);if(f.length>3&&f[3]<1){var b0=bg(el);f=f.slice(0,3).map(function(v,k){return v*f[3]+b0[k]*(1-f[3])})}
 var b=bg(el),L1=lum(f),L2=lum(b),cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);var big=parseFloat(cs.fontSize)>=18.6||(parseFloat(cs.fontSize)>=14&&+cs.fontWeight>=700);
 if(cr<(big?3:4.4)){var k=(typeof el.className==='string'&&el.className?'.'+el.className.split(' ')[0]:el.tagName.toLowerCase());out[k]=out[k]||[cr.toFixed(1),el.textContent.trim().slice(0,25)]}});return out}"""


def pruefen(index_pfad, chrome=None):
    """Gibt (fehler, hinweise) zurück."""
    from playwright.sync_api import sync_playwright
    F, W = [], []
    url = index_pfad.as_uri()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome)
        c = b.new_context(viewport={'width': 1400, 'height': 1000}); p = c.new_page()
        js = []; p.on('pageerror', lambda e: js.append(str(e)))
        def test(name, fn):
            try:
                r = fn()
                if r is not True: F.append(f'Klicktest „{name}“: {r}')
            except Exception as e:
                F.append(f'Klicktest „{name}“: {str(e).splitlines()[0]}')
        p.goto(url + '#home'); p.wait_for_timeout(500)
        test('Galerie zeigt 30 Fraktionen', lambda: True if p.locator('#gal .gcard').count() == 30 else f'{p.locator("#gal .gcard").count()} Karten')
        def fraktion():
            p.locator('#gal .gcard').first.click(); p.wait_for_timeout(300)
            if not p.locator('.page.on.fpage').count(): return 'Fraktionsseite öffnet nicht'
            for tab in ['ov', 'ld', 'tech', 'win']:
                p.locator(f'.page.on .tabbtn[data-tab="{tab}"]').click(); p.wait_for_timeout(150)
                if not p.locator(f'.page.on .tabp.on[data-tab={tab}]').count(): return f'Reiter {tab} zeigt nichts'
            return True
        test('Fraktion und Reiter', fraktion)
        def suche():
            p.keyboard.press('/'); p.fill('#q', 'Wurmloch'); p.wait_for_timeout(400)
            n = p.locator('#qres a').count(); p.keyboard.press('Escape'); p.wait_for_timeout(200); return True if n > 0 else 'keine Treffer für „Wurmloch“'
        test('Suche', suche)
        def tooltip():
            p.goto(url + '#ztb'); p.wait_for_timeout(400)
            t = p.locator('.page.on .tt').first; t.scroll_into_view_if_needed(); p.wait_for_timeout(300); t.hover(); p.wait_for_timeout(200)
            return True if p.locator('#glpop.on').count() else 'Tooltip erscheint nicht'
        test('Tooltip', tooltip)
        def lernpfad():
            p.goto(url + '#zhl'); p.wait_for_timeout(300); n = 1
            for _ in range(40):
                nx = p.locator('.page.on .gpager a.nx')
                if not nx.count(): break
                nx.click(); p.wait_for_timeout(150)
                if p.evaluate('location.hash') == '#galerie': return True
                n += 1
            return f'Kette bricht nach Schritt {n} ab'
        test('Lernpfad', lernpfad)
        def sortieren():
            p.goto(url + '#galerie'); p.wait_for_timeout(300); p.select_option('#gSort', 'Kampfkraft'); p.wait_for_timeout(200)
            ok = p.locator('#gal .gcard').first.locator('.grv').count() > 0; p.select_option('#gSort', ''); return True if ok else 'keine Werte nach dem Sortieren'
        test('Sortieren nach Stärke', sortieren)
        if js: F.append('JavaScript-Fehler: ' + js[0])
        c.close()
        # Handy: keine Seite breiter als der Bildschirm, Menü lässt sich öffnen, Reiter sichtbar
        c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); p = c.new_page()
        p.goto(url + '#home'); p.wait_for_timeout(400)
        def handy_breite():
            breit = []
            for h in p.evaluate("[...document.querySelectorAll('.page')].map(function(x){return (x.querySelector('.fhead[id],[id]')||x).id})"):
                p.evaluate('h=>{location.hash=h}', h); p.wait_for_timeout(40)
                w = p.evaluate('document.documentElement.scrollWidth')
                if w > 391: breit.append(f'#{h} ({w} px)')
            return True if not breit else 'breiter als der Bildschirm (390 px): ' + ', '.join(breit[:5])
        test('Handy: Seitenbreite', handy_breite)
        def handy_menue():
            p.goto(url + '#home'); p.wait_for_timeout(300)
            sicht = "document.querySelector('aside').getBoundingClientRect().right > 0"
            if p.evaluate(sicht): return 'Seitenleiste verdeckt den Inhalt'
            p.locator('#menuBtn').click(); p.wait_for_timeout(400)
            return True if p.evaluate(sicht) else 'Menü öffnet nicht'
        test('Handy: Menü', handy_menue)
        c.close()
        for thema in ('dark', 'light'):
            for h in ('home', 'sol', 'sol-r1', 'ztb'):
                c = b.new_context(viewport={'width': 1400, 'height': 1000})
                c.add_init_script("localStorage.setItem('ti4ui',JSON.stringify({theme:'%s',mode:'pro',fs:15.5,fav:[],recent:[],tabs:{}}))" % thema)
                q = c.new_page(); q.goto(url + '#' + h); q.wait_for_timeout(300)
                for k, (cr, txt) in q.evaluate(KONTRAST_JS).items():
                    # unter 2:1 ist Text praktisch unlesbar -> Fehler, sonst nur Hinweis
                    (F if float(cr) < 2 else W).append(f'Kontrast {thema} #{h}: {k} „{txt}“ nur {cr}:1')
                c.close()
        b.close()
    return sorted(set(F)), sorted(set(W))
