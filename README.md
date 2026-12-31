# TI4 Strategie-Kompendium

Fan-Kompendium zu Twilight Imperium 4 (Grundspiel, Prophezeiung der Könige, Codex, Thunder's Edge) – 30 Fraktionen, für Einsteiger erklärt und mit Quellen geprüft.
Kein offizielles Produkt. Twilight Imperium © Fantasy Flight Games / Asmodee.

## Ordner

| Ordner / Datei | Inhalt | Selbst ändern? |
|---|---|---|
| `daten/fraktionen/*.yaml` | Eine Datei pro Fraktion: Name, Etiketten, Eckdaten, Kurz erklärt, Heimatsystem, Stärkeprofil, Geschichte, Fraktionstechnologien | **Ja** – siehe `ÄNDERN.md` |
| `daten/quellen_kurz.json` | Kurztext „Aus den Quellen“ auf den Kurzkarten | Ja |
| `vorlage/index.html` + `vorlage/fraktionen/` | Aufbau und übrige Inhalte | Nein (über Copilot) |
| `vorlage/design.css` | Das gesamte Aussehen in einer Datei | Nein (über Copilot) |
| `vorlage/app.js` | Bedienung: Reiter, Suche, Tooltips, Galerie … | Nein |
| `tools/` | Bau-Skript, Klicktests, Kontrastprüfung | Nein |
| `bilder/` | Wappen und Porträts je Fraktion (`wappen`, `agent`, `kommandant`, `held` als `.webp`); fehlt eins, erscheint das Kürzel. © Fantasy Flight Games / Asmodee. Ordner löschen = Bilder weg | Ja |
| `tools/nanobanana/`, `.mcp.json` | Kleiner MCP-Server mit einem Werkzeug (`bild_erstellen`): Claude Code malt damit Bilder über Nano Banana Pro (Gemini 3 Pro Image). Kostet pro Bild; Schlüssel über `GEMINI_API_KEY` oder die Cloud-Umgebung, nie ins Projekt schreiben | Nein |
| `bilder/<fraktion>/heimat.webp` | Original-Systemfeld der Heimat (Quelle: TI-Wiki, © Fantasy Flight Games / Asmodee) | Ja |
| `daten/quantensprung.yaml` | Texte im Feld „Quantensprung“ oben auf jeder Fraktionsseite | Ja |
| `daten/fraktionen_extra.yaml` | Einheitenwerte, Ziel nach Runde 1, passende Aufträge, Checkliste und Vertragskarte je Fraktion | Ja |
| `daten/spielplan.yaml` | Spielplan je Fraktion: Idee, stärkste Momente und schwache Phase | Ja |
| `daten/paarungen.yaml` | Hinweise für einzelne Duelle (Fraktionsseiten und Spieltisch) | Ja |
| `bilder/film/` | Bewegte Fassung eines Stimmungsbilds (KI-erzeugt, ohne Ton), z. B. `start.mp4`; Schleife mit `tools/film/schleife.py` erstellen. Datei löschen = Standbild | Ja |
| `bilder/stimmung/` | Stimmungsbilder (KI-erzeugt): `start.webp`, `fraktion.webp` (Fraktionsköpfe) und je Kapitel, z. B. `zag.webp` oder für mehrere `zc_ov.webp`; Vorschaubilder in `klein/` | Ja |
| `bilder/welt/` | Heimatwelten (KI-erzeugt): `<fraktion>.webp` groß, `klein/` Vorschau, `lage/` Lagen im Spielplan, z. B. `xxcha-aufbau.webp`. Filme zum Heldenauftritt: `bilder/film/held-<fraktion>.mp4` | Ja |
| `bilder/schaubild/bewegt/` | Ebenen der bewegten Schaubilder (Taktikaktion, Raumkampf, Invasion), erzeugt mit `tools/schaubilder/ebenen/` | Nein |
| `web/` | App-Symbol, Manifest, Offline-Speicher | Nein |
| `.github/workflows/bauen.yml` | Startet das Bauen bei jeder Änderung | Nein |

## Was bei jeder Änderung automatisch passiert
1. Kompendium aus `vorlage/` und `daten/` zusammensetzen
2. Prüfen: Schreibfehler in den YAML-Dateien, Sprungmarken, doppelte IDs, alle 30 Fraktionen
3. Webseite bauen (`index.html`, `design.css`, `app.js`)
4. **Klicktests im Browser:** Galerie, Fraktion mit allen Reitern, Suche, Tooltip, Lernpfad, Sortieren, Handy-Ansicht (Seitenbreite, Menü)
5. **Kontrastprüfung** im dunklen und hellen Modus (unter 2:1 Fehler, sonst Hinweis)
6. Kurzkarten-PDF bauen und auf GitHub Pages veröffentlichen

Schlägt Schritt 2, 4 oder 5 fehl, wird **nicht** veröffentlicht – die letzte gute Version bleibt online.

## Adressen
- Kompendium: `…/ti4-kompendium/`
- Kompendium als eine Datei: `…/ti4-kompendium/TI4_Strategie_Kompendium.html`
- Kurzkarten: `…/ti4-kompendium/TI4_Kurzkarten_A5.pdf`
