# Eröffnungstrainer

Schacheröffnungen interaktiv lernen, geschrieben für Wiedereinsteiger: Zu jedem Zug gibt es eine ausführliche Erklärung (Idee, Drohungen, typische Fehler), im Training spielst du eine Seite und die App antwortet mit echten Theoriezügen. Weichst du ab, bewertet Stockfish deinen Zug.

Läuft komplett im Browser als PWA auf GitHub Pages, ohne Server und ohne Account. Der Fortschritt bleibt lokal im Browser.

## Funktionen

- **Partie mit Kommentar**: Du spielst eine Eröffnung gegen einen Gegner, der Theoriezüge wählt und danach mit Stockfish weiterspielt (optional mit typischen Klubfehlern und Fallen). Jeder Zug beider Seiten wird bewertet und erklärt: Einstufung nach Gewinnwahrscheinlichkeit, erkannte Motive (hängende Figur, Gabel, Fesselung, Abzug, Matt, f7, Zeitverlust, frühe Dame, Rochaderecht, Schwächungen, Bauernstruktur), Widerlegung und besserer Zug zum Durchklicken, Vergleich mit der Theorie, Bewertungskurve. Optional formuliert Claude daraus einen Trainerkommentar (eigener API-Schlüssel, siehe unten)
- **Lernpfad**: jede Eröffnung als Weiß und als Schwarz in vier Stufen, die sich nacheinander freischalten: Idee und Plan (lesen plus Quiz), Hauptvariante (Idee lesen, Zug finden), Varianten und Fallen, Prüfung ohne Tipps. Kurze Lektionen, XP und Tagesserie
- **Übungstypen**: Idee → Zug (die Erklärung ist gegeben, der Zug geschwärzt), Theoriezug finden plus „Warum?“ (Multiple Choice), „Was droht?“ (Figur und Zielfeld antippen, vorberechnet mit Stockfish per Nullzug), „Bestrafe den Fehler“ (14 klassische Fallen, jede Zeile mit Stockfish geprüft), Plan-Fragen. In allen Übungen lassen sich Züge mit ↶ zurücknehmen; für die Wiederholungsplanung zählt nur der erste Versuch. Andere Züge, die laut Stockfish gleich gut sind, werden bei den Fallen akzeptiert
- **Sandbox**: freies Analysebrett für beide Seiten mit Vor/Zurück, Stockfish live mit drei Varianten und Bewertungsbalken, „Was droht?“, Theorie-Erklärungen solange man im Buch bleibt, FEN laden/kopieren, Übergang zum Spiel gegen Stockfish
- **Zurücknehmen und Rückblick im Training**: ↶ nimmt den eigenen Zug samt Gegnerantwort zurück, ◀ ▶ (oder Pfeiltasten) blättern durch die gespielten Stellungen, „Ab hier neu spielen“ setzt an einer früheren Stellung an
- **Mini-Brett am Text**: Auf dem Handy öffnet jede antippbare Notation ein kleines Brett direkt unter dem Absatz, mit Pfeilen, Zugfolgen zum Durchklicken und dem Zug in Worten („Der schwarze Läufer zieht von c8 nach g4“). Auf breiten Bildschirmen zeigt das große Brett daneben dasselbe
- **Plan-Diagramme**: zu jeder Eröffnung eine typische Mittelspielstellung mit den Plänen beider Seiten als farbigen Pfeilen (data/plans.js), einzeln antippbar
- **Notation im Fließtext**: Bauernzüge wie „spielt h3“ oder „mit c3 und d4“, Manöver in Worten („Springer über d2 und f1 nach g3“) und Züge tief in der Hauptvariante werden erkannt
- **Prinzip-Verweise**: jede Erklärung verlinkt auf die Grundlagen-Kapitel, die sie berührt (Zentrum, Entwicklung, Königssicherheit, f7, Material, Bauernstruktur, Taktik)
- **Grundlagen**: neun kurze Kapitel zum Auffrischen (Notation, Zentrum, Entwicklung, Rochade, f7, Materialwerte, Bauernstrukturen, taktische Motive, wie man Eröffnungen lernt)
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
data/traps.js, data/quiz.js Fallen und Plan-Fragen für den Lernpfad
data/plans.js               Plan-Diagramme je Eröffnung
data/generated/threats.js   vorberechnete Drohungen (scripts/gen-threats.mjs)
src/core/                   reine Logik ohne DOM, vollständig unit-getestet
  tree.js                   Index über den Baum (IDs = Zugfolge, FEN, Validierung)
  trainer.js                Trainingslogik (Pfad, Buchzüge, gewichtete Gegnerwahl, Zurücknehmen)
  exercises.js, lesson.js   Übungsgeneratoren, Lektionen, Stufen und Freischaltung
  threats.js, sandbox.js    Nullzug-Drohungen, Zugverlauf mit Cursor und Buchstatus
  gamify.js, principle-links.js   Tagesserie, Verweise auf Grundlagen-Kapitel
  describe.js               Züge, Felder und Manöver in Worten
  motifs.js, commentary.js  Motiv-Erkennung und regelbasierter Zugkommentar
  opponent.js, llm.js       Gegner (Buch, Fallen, Klubfehler), Claude-Anbindung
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
npm run check:traps    # jede Fallen-Lösung mit Stockfish gegen die besten Züge prüfen
npm run gen:threats    # Drohungen neu berechnen (nach Änderungen am Eröffnungsbaum)
npm install && npm run vendor   # Bibliotheken aktualisieren
```

Die Inhaltstests prüfen unter anderem: Jeder Zug ist legal und kanonisch notiert, hat eine Erklärung mit mindestens 80 Zeichen und ein Gewicht; Eröffnungen haben Zusammenfassung, Plan und genug Tiefe; Texte nutzen deutsche Notation.

### Eine Eröffnung ergänzen

1. Neue Datei in `data/lines/`, Knotenformat siehe Kommentar in `data/openings.js`
2. In `data/openings.js` an der passenden Stelle einhängen (Platzhalter mit `stub: true` ersetzen)
3. `npm test` und `npm run check:lines`

## Claude-Kommentare und API-Schlüssel

Die Trainerkommentare ruft die App direkt im Browser bei api.anthropic.com ab, mit dem Schlüssel, den der Nutzer in der Ansicht „Partie“ eingibt. Der Schlüssel liegt nur im localStorage des Browsers (`schach.claudeKey`) und ist nie Teil des Repositorys. Der Test `tests/no-secrets.test.js` schlägt fehl, sobald irgendwo im Repository etwas wie ein API-Schlüssel auftaucht. Claude bekommt nur die Stockfish-Fakten und die erkannten Motive und soll ausschließlich daraus formulieren. Bereits erzeugte Kommentare werden lokal zwischengespeichert.

## Hosting

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root. Die Gewichte im Baum sind grobe Schätzungen der Popularität auf Klubniveau, keine Datenbankstatistik.

## Lizenzen

Eigener Code und Inhalte: Reinke. Eingebundene Bibliotheken: chess.js (BSD-2-Clause), cm-chessboard (MIT), Stockfish.js (GPL-3.0, siehe `vendor/stockfish/COPYING.txt`). Da Stockfish unter GPL-3.0 steht, gilt diese für die Weitergabe der App als Ganzes.
