"""Startseite schon im HTML: Der Kopf mit der Galaxiekarte steht, bevor app.js geladen ist.

Die Startseite baut app.js im Browser. Damit am Handy nicht mehrere Sekunden nichts zu sehen ist, öffnet der Bau die
fertige Seite einmal, liest den Kopf der Startseite aus und legt ihn fest ins HTML. app.js ersetzt ihn später durch
dasselbe Bild mit Funktion. Ohne Skripte bleibt das ganze Kompendium als lange Seite lesbar.
"""
VORAB = ("<script>(function(){var P={},r=document.documentElement,B=document.body;try{P=JSON.parse(localStorage.getItem('ti4ui')||'{}')}catch(e){}"
         "if((P.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'))==='light')B.classList.add('light');"
         "if(P.mode!=='pro')B.classList.add('easy');if(P.fs&&P.fs!==15.5)r.style.setProperty('--fs',P.fs+'px');"
         "function h(){var x=location.hash.slice(1);B.classList.toggle('laedt',!!x&&x!=='home'&&x!=='galerie'&&x!=='lernpfad')}"
         "h();addEventListener('hashchange',h);window.TI4LAEDT=function(){removeEventListener('hashchange',h);B.classList.remove('laedt')}})()</script>")
OHNE = ('<noscript><style>.page{display:block!important}.ladezeile{display:none!important}</style>'
        '<p class="note">Ohne JavaScript siehst du alle Kapitel untereinander. Suche, Vergleich und Rechner brauchen JavaScript.</p></noscript>')
LADEN = '<p class="ladezeile" role="status">Die Seite wird geladen …</p>'
START = '<section id="pg-home" class="page"'


def einbauen(datei, chrome=None):
    """Schreibt die Startseite in datei. Gibt einen Fehlertext zurück oder None."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome)
        p = b.new_page(viewport={'width': 1280, 'height': 900}, color_scheme='dark', reduced_motion='reduce')
        p.goto(datei.as_uri())
        p.wait_for_selector('#home .gx-m .hx.an')
        gx = p.evaluate("(()=>{const g=document.querySelector('#home .gx').cloneNode(true);g.querySelectorAll('.bfb').forEach(x=>x.remove());return g.outerHTML})()")
        b.close()
    t = datei.read_text(encoding='utf-8')
    if t.count(START) != 1 or t.count('<div id="home"></div>') != 1 or t.count('<main>') != 1 or gx.count('data-id=') != 30:
        return 'Startseite: Aufbau unerwartet, nicht fest eingebaut'
    t = t.replace(START, '<section id="pg-home" class="page on"', 1).replace('<div id="home"></div>', f'<div id="home">{gx}</div>', 1)
    t = t.replace('<main>', '<main>' + VORAB + OHNE + '<div class="vorab" aria-hidden="true"></div>' + LADEN, 1)
    t = t.replace('</head>', '<link rel="preload" as="script" href="app.js"></head>', 1)
    datei.write_text(t, encoding='utf-8')
    return None
