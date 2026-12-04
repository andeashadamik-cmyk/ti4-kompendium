# TI4 Strategie-Kompendium

Fan-Kompendium zu Twilight Imperium 4 (Grundspiel, Prophezeiung der Könige, Codex, Thunder's Edge) – 30 Fraktionen, für Einsteiger erklärt und mit Quellen geprüft.
Kein offizielles Produkt. Twilight Imperium © Fantasy Flight Games / Asmodee.

## Ordner

| Ordner / Datei | Inhalt |
|---|---|
| `quelle/` | Das Kompendium als HTML. Das Skript nimmt die Datei mit der höchsten Versionsnummer (z. B. `…_v38.html`). |
| `daten/quellen_kurz.json` | Kurztexte „Aus den Quellen“ für die Kurzkarten |
| `tools/bauen.py` | Prüft das Kompendium, baut die Webseite und das Kurzkarten-PDF |
| `tools/kurzkarten.css` | Aussehen der Kurzkarten |
| `web/` | App-Dateien: Symbol, Manifest, Offline-Speicher |
| `.github/workflows/bauen.yml` | Startet das Bauen automatisch bei jeder Änderung |

## Was automatisch passiert

Bei jeder Änderung auf GitHub:
1. Das Kompendium wird geprüft (Sprungmarken, doppelte IDs, alle 30 Fraktionen vollständig).
2. Die Webseite wird gebaut und auf GitHub Pages veröffentlicht.
3. Das Kurzkarten-PDF wird neu erzeugt (`…/TI4_Kurzkarten_A5.pdf`).
4. Die Fraktionsdaten landen als `…/daten/fraktionen.json` daneben.

Findet die Prüfung einen echten Fehler, wird **nicht** veröffentlicht – die alte Version bleibt online.

## Neue Version einspielen

1. Neue HTML (z. B. `TI4_Strategie_Kompendium_v39.html`) in den Ordner `quelle/` hochladen.
2. Alte Version dort löschen (optional – es zählt immer die höchste Nummer).
3. Nach 2–4 Minuten ist die neue Version online.
