// "Grundlagen": refresher chapters for players returning to chess after a long break.
// Optional `fen` shows an illustrative position next to the chapter.
export default [
  {
    id: 'notation',
    title: 'Notation auffrischen',
    paragraphs: [
      'Das Brett hat Linien von a bis h (von links nach rechts aus Sicht von Weiß) und Reihen von 1 bis 8 (Weiß startet auf den Reihen 1 und 2). Jedes Feld hat damit einen eindeutigen Namen, zum Beispiel e4 oder f7.',
      'Figuren werden mit ihrem Anfangsbuchstaben geschrieben: K = König, D = Dame, T = Turm, L = Läufer, S = Springer. Bauern bekommen keinen Buchstaben, bei ihnen steht nur das Zielfeld. "Sf3" heißt also: ein Springer zieht nach f3. "e4" heißt: ein Bauer zieht nach e4.',
      'Ein "x" bedeutet Schlagen (Lxc6: Läufer schlägt auf c6), "+" ist Schach, "#" ist Matt. O-O ist die kurze Rochade (zum Königsflügel), O-O-O die lange (zum Damenflügel).',
      'Züge werden paarweise nummeriert: "1.e4 e5 2.Sf3 Sc6" heißt, Weiß spielt e4, Schwarz e5, dann Weiß Sf3 und Schwarz Sc6. Steht ein Schwarzzug allein, schreibt man ihn mit Auslassungspunkten: "2…Sc6".',
    ],
  },
  {
    id: 'zentrum',
    title: 'Prinzip 1: Das Zentrum',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    draw: ['y:d4', 'y:e4', 'y:d5', 'y:e5', 'b:e4-d5', 'b:e5-d4'],
    paragraphs: [
      'Die vier Felder d4, e4, d5 und e5 sind das Zentrum. Figuren im Zentrum haben die größte Reichweite: Ein Springer auf e4 kontrolliert acht Felder, ein Springer auf h1 nur zwei. Wer das Zentrum beherrscht, kann seine Figuren schnell auf beide Flügel bringen, der Gegner dagegen muss Umwege gehen.',
      'Deshalb beginnen fast alle Eröffnungen mit einem Zentrumsbauern (1.e4 oder 1.d4) oder mit einer Figur, die das Zentrum beeinflusst (1.Sf3, 1.c4). Zentrum besetzen ist dabei nicht dasselbe wie Zentrum kontrollieren: Auch ein Läufer auf b2 oder ein Bauer auf c4 kann das Zentrum von der Seite unter Beschuss nehmen. Moderne Eröffnungen wie Sizilianisch oder die Indischen Verteidigungen leben genau von dieser Idee.',
      'Eine Faustregel für Wiedereinsteiger: Wenn du nicht weißt, was du ziehen sollst, frage dich, welcher Zug am meisten für die Kontrolle der Felder d4, e4, d5 und e5 tut.',
    ],
  },
  {
    id: 'entwicklung',
    title: 'Prinzip 2: Entwicklung und Tempo',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    draw: ['g:g8-f6', 'g:f8-c5', 'b:c4-f7'],
    paragraphs: [
      '"Entwickeln" heißt: die Figuren von ihren Startfeldern auf aktive Felder bringen. In der Eröffnung sind das vor allem Springer und Läufer. Erst Springer, dann Läufer ist eine alte, meist gute Faustregel, weil der beste Platz der Springer (f3, c3 bzw. f6, c6) früh feststeht, während der Läufer noch warten kann, bis klar ist, wo er am besten steht.',
      'Jeder Zug ist ein Tempo. Wer dieselbe Figur zweimal zieht, ohne guten Grund, verschenkt ein Tempo, und der Gegner bringt in der Zeit eine weitere Figur ins Spiel. Typische Tempoverluste: die Dame früh herausholen (sie wird von kleineren Figuren mit Tempogewinn verjagt), viele Bauernzüge am Rand (a- und h-Bauern), oder eine Figur auf ein Feld stellen, von dem sie mit einem Bauernzug vertrieben werden kann.',
      'Ein guter Gradmesser nach etwa zehn Zügen: Sind alle Leichtfiguren entwickelt, ist der König rochiert und sind die Türme verbunden (keine eigene Figur mehr zwischen ihnen auf der Grundreihe)? Dann ist die Eröffnung gelungen.',
    ],
  },
  {
    id: 'koenigssicherheit',
    title: 'Prinzip 3: Königssicherheit und Rochade',
    fen: 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 b - - 2 6',
    draw: ['b:f2', 'b:g2', 'b:h2', 'b:f7', 'b:g7', 'b:h7'],
    paragraphs: [
      'Im Zentrum steht der König gefährlich, sobald Linien geöffnet werden. Die Rochade bringt ihn hinter eine Bauernmauer in Sicherheit und aktiviert gleichzeitig einen Turm. Rochiere in offenen Stellungen früh, in der Regel zwischen Zug 5 und 10.',
      'Nach der Rochade gilt: Die Bauern vor dem König (bei kurzer Rochade f2, g2, h2 bzw. f7, g7, h7) möglichst nicht ohne Grund ziehen. Jeder Bauernzug dort schafft Löcher, in die gegnerische Figuren eindringen können. Ein typischer Ausnahmefall ist h3 bzw. h6, um einen Läufer von g4 bzw. g5 fernzuhalten oder dem König ein Luftloch gegen Grundreihenmatt zu geben.',
      'Haben beide Seiten zu verschiedenen Seiten rochiert (einer kurz, einer lang), wird es fast immer scharf: Beide stürmen mit den Bauern auf den gegnerischen König zu, und wer schneller ist, gewinnt. Das sieht man zum Beispiel im Drachen-Sizilianer.',
    ],
  },
  {
    id: 'f7',
    title: 'Der Schwachpunkt f7 (und f2)',
    fen: 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4',
    draw: ['r:f7-e8', 'b:c4-f7', 'y:f7'],
    paragraphs: [
      'In der Grundstellung ist f7 nur vom König gedeckt (bei Weiß entsprechend f2). Deshalb zielen viele Angriffe der ersten Züge genau dorthin, am bekanntesten das Schäfermatt: 1.e4 e5 2.Lc4 Sc6 3.Dh5 Sf6?? 4.Dxf7#. Das Diagramm zeigt die Mattstellung.',
      'Die Lehre daraus ist nicht, selbst früh die Dame zu bringen (gegen genaue Verteidigung verliert man damit Zeit), sondern f7 im Blick zu behalten. Sobald ein Läufer auf c4 und eine Dame oder ein Springer in Richtung f7 zielen, musst du prüfen, ob f7 noch ausreichend gedeckt ist. Gegen 3.Dh5 hätte zum Beispiel 3…g6 oder 3…De7 gereicht.',
      'Die Italienische Partie und das Zweispringerspiel drehen sich stark um diesen Punkt. Nach der Rochade ist f7 zusätzlich vom Turm gedeckt und das Problem weitgehend gelöst, ein weiterer Grund für frühe Rochade.',
    ],
  },
  {
    id: 'werte',
    title: 'Materialwerte und Abtausch',
    paragraphs: [
      'Die klassischen Richtwerte: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9. Zwei Läufer zusammen (das Läuferpaar) sind in offenen Stellungen oft etwas mehr wert als Läufer und Springer, weil sie gemeinsam Felder beider Farben beherrschen. Ein Turm gegen eine Leichtfigur nennt man "die Qualität".',
      'Diese Werte sind Faustregeln. In der Eröffnung zählt Zeit oft mehr als Material: Ein Gambit opfert einen Bauern für schnellere Entwicklung oder offene Linien gegen den König. Ob sich das lohnt, hängt davon ab, ob man die gewonnene Zeit in Druck umsetzen kann, bevor der Gegner aufholt.',
      'Bevor du schlägst oder einen Abtausch zulässt, zähle Angreifer und Verteidiger auf dem Feld. Wenn eine Figur öfter angegriffen als gedeckt ist, hängt sie. Das ist im Wiedereinstieg der häufigste Grund, eine Partie zu verlieren, viel öfter als fehlendes Eröffnungswissen.',
    ],
  },
  {
    id: 'lernen',
    title: 'Wie man Eröffnungen sinnvoll lernt',
    paragraphs: [
      'Züge auswendig zu lernen ohne zu verstehen, warum, funktioniert schlecht: Spätestens wenn der Gegner abweicht, weiß man nicht weiter. Diese App erklärt deshalb bei jedem Zug die Idee dahinter. Lies die Erklärungen auch dann, wenn du den Zug richtig hattest.',
      'Achte auf die Bauernstruktur, die am Ende einer Eröffnung entsteht. Sie bestimmt die Pläne im Mittelspiel: welche Seite am Damenflügel oder am Königsflügel angreift, welche Felder schwach sind, welche Figuren gut oder schlecht stehen. Die Zusammenfassung jeder Eröffnung beschreibt deshalb auch den typischen Mittelspielplan.',
      'Empfohlene Reihenfolge: Erst im Modus "Lernen" die Hauptvariante durchgehen, dann im Modus "Entdecken" die Abzweigungen ansehen, dann trainieren. Im Training wählt der Gegner bevorzugt Varianten, die du noch nicht sicher kannst. Kehre an den folgenden Tagen zurück, wenn Stellungen wieder fällig sind: Kurze, verteilte Wiederholung bringt viel mehr als eine lange Sitzung.',
    ],
  },
];
