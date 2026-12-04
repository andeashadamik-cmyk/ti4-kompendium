# So änderst du selbst etwas

## Ablauf auf GitHub
1. Ordner `daten` → `fraktionen` öffnen und die Fraktion anklicken, z. B. `sardakk.yaml`.
2. Rechts oben auf das **Stift-Symbol** klicken.
3. Den Wert ändern.
4. Rechts oben **Commit changes…** → **Commit changes**.
5. Unter **Actions** wird der Lauf nach 3–5 Minuten grün – dann ist die Änderung online, auch im Kurzkarten-PDF.

## Was du in einer Fraktionsdatei ändern kannst

| Feld | Beispiel | Wirkt auf |
|---|---|---|
| `name` | `Die Sol-Föderation` | Überschrift, Kurzkarte, Tooltips |
| `schwierigkeit` | `Leicht`, `Mittel` oder `Schwer` | Etikett, Galerie-Filter, Kurzkarte |
| `spielstil` | Liste von Etiketten | Etiketten, Galerie, Kurzkarte |
| `eckdaten` | Heimat, Massenprodukte, Start-Technologie, Quantensprung | Kopfzeile, Kurzkarte |
| `kurz_erklaert` | Text | „Kurz erklärt für Einsteiger“, Kurzkarte |
| `heimat` → `planeten` | `ressourcen: 3`, `einfluss: 2` | Heimatsystem-Tabelle, Summe, Kurzkarte |
| `wert_pruefen: true` | am Planeten | zeigt „Wert prüfen“; Zeile löschen = belegt |
| `staerkeprofil` | `Mobilität: 7.5` (0–10) | Netzdiagramm, „Stark in/Schwächer in“, Galerie-Sortierung, Kurzkarte |
| `geschichte` | `text`, `sicher: true/false`, `wiki` | Geschichte der Fraktion |
| `fraktionstechnologien` | Kartentext, Bedeutung, Tipp, `empfehlung: ja / situativ / nein`, Wann, Warum, `quelle: true` | Technologie-Karten, Tooltips, Kurzkarte |

**Noch nicht automatisch:** Name und Schwierigkeit stehen zusätzlich in der Übersichtstabelle, der Seitenleiste und Kapitel 4. Diese Stellen liegen in `vorlage/index.html` – dafür Copilot fragen.

## Schreibregeln (YAML)
- **Einrückung** nur mit Leerzeichen, nie mit der Tab-Taste.
- **Zahlen** ohne Anführungszeichen: `7` oder `7.5` (Punkt, kein Komma).
- **Text mit Doppelpunkt** in einfache Anführungszeichen: `hinweis: 'Gut: viel Einfluss.'`
- **Lange Texte** stehen nach `>-` eingerückt über mehrere Zeilen – einfach weiterschreiben.
- **ja/nein-Felder:** `true` oder `false`.

## Beispiel: offenen Planetenwert bestätigen
Vorher:
```yaml
  - planet: Quinarra
    ressourcen: 3
    einfluss: 1
    wert_pruefen: true
```
Nachher:
```yaml
  - planet: Quinarra
    ressourcen: 3
    einfluss: 1
```

## Wenn der Lauf rot wird
Unter **Actions** den roten Lauf anklicken → Schritt „Prüfen, Webseite und Kurzkarten bauen“. Dort steht z. B.:
```
FEHLER: yin.yaml: Schreibfehler in Zeile 3 (found character '\t' …)
FEHLER: argent.yaml: schwierigkeit „Einfach“ unbekannt – erlaubt: Leicht, Mittel, Schwer
FEHLER: Klicktest „Suche“: keine Treffer für „Wurmloch“
```
Bei YAML-Fehlern: Datei öffnen, Zeile korrigieren, speichern. Bei Klicktest-Fehlern: Meldung an Copilot schicken. Bis dahin bleibt die letzte gute Version online.
