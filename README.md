# TI4 Strategie-Kompendium

Fan-Kompendium zu Twilight Imperium 4 (Grundspiel, Prophezeiung der Könige, Codex, Thunder's Edge) – 30 Fraktionen, für Einsteiger erklärt und mit Quellen geprüft.
Kein offizielles Produkt. Twilight Imperium © Fantasy Flight Games / Asmodee.

## Ordner

| Ordner / Datei | Inhalt | Selbst ändern? |
|---|---|---|
| `daten/fraktionen/*.yaml` | Eine Datei pro Fraktion: Name, Etiketten, Eckdaten, Kurz erklärt, Heimatsystem, Stärkeprofil, Geschichte, Fraktionstechnologien | **Ja** – siehe `ÄNDERN.md` |
| `daten/quellen_kurz.json` | Kurztext „Aus den Quellen“ auf den Kurzkarten | Ja |
| `vorlage/` | Aufbau, Design, Grundlagen-Kapitel und die übrigen Fraktionsabschnitte als HTML | Nein (über Copilot) |
| `tools/` | Bau-Skripte | Nein |
| `web/` | App-Symbol, Manifest, Offline-Speicher | Nein |
| `.github/workflows/bauen.yml` | Startet das Bauen bei jeder Änderung | Nein |

## Was automatisch passiert

Bei jeder Änderung auf GitHub setzt `tools/bauen.py` das Kompendium aus `vorlage/` und `daten/` zusammen, prüft es, veröffentlicht es auf GitHub Pages und baut das Kurzkarten-PDF neu.
Findet die Prüfung einen Fehler (z. B. einen Schreibfehler in einer YAML-Datei), wird **nicht** veröffentlicht – die alte Version bleibt online, und unter **Actions** steht, welche Datei und Zeile betroffen ist.

Adressen nach dem Bauen:
- Kompendium: `…/ti4-kompendium/`
- Kompendium zum Herunterladen: `…/ti4-kompendium/TI4_Strategie_Kompendium.html`
- Kurzkarten: `…/ti4-kompendium/TI4_Kurzkarten_A5.pdf`
