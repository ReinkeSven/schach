# Eröffnungstrainer

Schacheröffnungen interaktiv lernen, geschrieben für Wiedereinsteiger: Zu jedem Zug gibt es eine ausführliche Erklärung (Idee, Drohungen, typische Fehler), im Training spielst du eine Seite und die App antwortet mit echten Theoriezügen. Weichst du ab, bewertet Stockfish deinen Zug.

Läuft komplett im Browser als PWA auf GitHub Pages, ohne Server und ohne Account. Der Fortschritt bleibt lokal im Browser.

## Funktionen

- **Grundlagen**: sieben kurze Kapitel zum Auffrischen (Notation, Zentrum, Entwicklung, Rochade, f7, Materialwerte, wie man Eröffnungen lernt)
- **Entdecken**: der Eröffnungsbaum ab Zug 1, mit Erklärung zu jedem Zug, Fortsetzungen samt Häufigkeit und Pfeilen auf dem Brett. Züge außerhalb der Datenbank werden von Stockfish eingeordnet
- **Lernen**: Hauptvariante einer Eröffnung Zug für Zug mit Zusammenfassung und Mittelspielplänen
- **Training**: Eröffnung und Farbe wählen, der Gegner wählt gewichtet nach Häufigkeit und bevorzugt Varianten, die fällig sind (Spaced Repetition, vereinfachtes SM-2). Tipp-Funktion, Engine-Bewertung bei Fehlern
- **Bilder zu den Erklärungen**: Pfeile und Markierungen auf dem Brett, für 85 Schlüsselstellungen von Hand gesetzt (grün Plan, rot Drohung, gelb wichtiges Feld), sonst automatisch aus dem Text abgeleitet. Felder, Manöver und Zugfolgen im Text sind antippbar: Felder leuchten auf, Zugfolgen werden auf dem Brett vorgespielt
- **Weiterspielen** gegen Stockfish in vier Stärken ab jeder Stellung
- **Fortschritt** pro Eröffnung und Farbe

Inhalt Etappe 1: Italienisch, Spanisch, Sizilianisch, Damengambit (ca. 300 Stellungen). Französisch, Caro-Kann, Skandinavisch, Pirc, Russisch, Schottisch, Königsgambit, Wiener, Londoner System, Indische Verteidigungen, Englisch und Réti sind kurz vorgestellt und werden ausgebaut.

## Struktur

```
index.html, css/, icons/, manifest.webmanifest, sw.js   App-Shell und PWA
data/openings.js            Eröffnungsbaum (Wurzel), data/lines/*.js je Eröffnung
data/principles.js          Grundlagen-Kapitel
data/drawings.js            handgesetzte Pfeile/Markierungen je Stellung
src/core/                   reine Logik ohne DOM, vollständig unit-getestet
  tree.js                   Index über den Baum (IDs = Zugfolge, FEN, Validierung)
  trainer.js                Trainingslogik (Pfad, Buchzüge, gewichtete Gegnerwahl)
  srs.js, progress.js       Spaced Repetition und Speicherung
  engine-client.js          UCI-Client für Stockfish im Web Worker
  evaluation.js             UCI-Parsing, Bewertungstexte
  annotations.js            Felder/Züge im Text erkennen und auflösen, Brettmarkierungen
  notation.js, router.js, text.js
src/ui/                     Views und DOM (Vanilla JS, ES-Module, kein Build-Schritt)
vendor/                     chess.js, cm-chessboard, Stockfish 17.1 lite (eingecheckt)
tests/                      Unit-Tests (node:test) inkl. Inhaltsprüfungen
scripts/                    vendor.mjs, check-lines.mjs (Engine-Check), e2e.py (Browser-Test)
```

## Entwicklung

```bash
npm test               # Unit- und Inhaltstests (Node 20+, keine Installation nötig)
npm run serve          # lokal unter http://localhost:8080
npm run e2e            # End-to-End-Test in Headless Chrome (Python + Playwright)
npm run check:lines    # alle Buchzüge mit Stockfish prüfen (Bericht)
npm run report:annotations   # Zugfolgen im Text, die sich nicht aufs Brett bringen lassen
npm install && npm run vendor   # Bibliotheken aktualisieren
```

Die Inhaltstests prüfen unter anderem: Jeder Zug ist legal und kanonisch notiert, hat eine Erklärung mit mindestens 80 Zeichen und ein Gewicht; Eröffnungen haben Zusammenfassung, Plan und genug Tiefe; Texte nutzen deutsche Notation.

### Eine Eröffnung ergänzen

1. Neue Datei in `data/lines/`, Knotenformat siehe Kommentar in `data/openings.js`
2. In `data/openings.js` an der passenden Stelle einhängen (Platzhalter mit `stub: true` ersetzen)
3. `npm test` und `npm run check:lines`

## Hosting

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root. Die Gewichte im Baum sind grobe Schätzungen der Popularität auf Klubniveau, keine Datenbankstatistik.

## Lizenzen

Eigener Code und Inhalte: Reinke. Eingebundene Bibliotheken: chess.js (BSD-2-Clause), cm-chessboard (MIT), Stockfish.js (GPL-3.0, siehe `vendor/stockfish/COPYING.txt`). Da Stockfish unter GPL-3.0 steht, gilt diese für die Weitergabe der App als Ganzes.
