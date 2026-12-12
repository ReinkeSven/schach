// "Bestrafe den Fehler": the opponent has just made a typical mistake; the user finds the
// punishment. Every line is checked with Stockfish (npm run check:traps).
//   opening  id of the opening in data/openings.js the trap belongs to
//   color    side the user plays
//   moves    position before the user's first move (English SAN from the start, mistake last)
//   line     user move, opponent reply, user move, … (English SAN)
//   hint     nudge shown on request
//   text     explanation shown after solving (German notation)
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const SP = 'e4 e5 Nf3 Nc6 Bb5';
const SI = 'e4 c5';
const DG = 'd4 d5 c4';

export default [
  // Italienisch
  {
    id: 'fried-liver', opening: IT, color: 'w', title: 'Fried-Liver-Angriff',
    moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5', line: ['Nxf7', 'Kxf7', 'Qf3+', 'Ke6', 'Nc3'],
    hint: 'Der Punkt f7 ist nur noch vom König gedeckt, und der Springer auf d5 hängt an der Fesselung durch Lc4.',
    text: 'Nach 5…Sxd5? schlägt Weiß mit 6.Sxf7! auf f7 zu: Der König muss nehmen, 7.Df3+ zwingt ihn nach e6 ins Zentrum, weil sonst der Springer d5 fällt, und 8.Sc3 greift den gefesselten Springer ein drittes Mal an. Der schwarze König steht mitten im Brett, Weiß hat einen gefährlichen Angriff. Ebenso stark ist 6.d4!, das Lolli-Angriff heißt. Die Lehre für Schwarz: Nach 4.Sg5 d5 5.exd5 ist 5…Sa5 der richtige Zug, nicht das Zurückschlagen mit dem Springer.',
  },
  {
    id: 'blackburne-shilling', opening: IT, color: 'b', title: 'Blackburne-Shilling-Falle',
    moves: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5', line: ['Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+', 'Be2', 'Nf3#'],
    hint: 'Der Springer e5 und der Bauer g2 sind beide nur schwach gedeckt. Ein Damenzug greift beides an.',
    text: '3…Sd4 ist eigentlich ein zweifelhafter Zug, aber 4.Sxe5? fällt in die Falle: 4…Dg5! greift den Springer e5 und den Bauern g2 gleichzeitig an. Nimmt Weiß gierig 5.Sxf7, folgt 5…Dxg2 6.Tf1 Dxe4+ 7.Le2 Sf3# matt: Der weiße König ist von seinen eigenen Figuren eingesperrt. Richtig wäre für Weiß 4.Sxd4 exd4 5.O-O gewesen. Die Lehre: Ein Bauerngewinn ist nur gut, wenn danach keine Doppelangriffe drohen.',
  },
  {
    id: 'legal', opening: IT, color: 'w', title: 'Seekadettenmatt (Légal)',
    moves: 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5', line: ['Nxe5', 'Bxd1', 'Bxf7+', 'Ke7', 'Nd5#'],
    hint: 'Die Fesselung des Springers f3 ist nur scheinbar. Was passiert, wenn Schwarz die Dame nimmt?',
    text: 'Nach 5…Lh5? (besser 5…Lxf3) ist die Fesselung unecht: 6.Sxe5! opfert scheinbar die Dame. Nimmt Schwarz sie mit 6…Lxd1??, folgt 7.Lxf7+ Ke7 8.Sd5# matt. Nimmt Schwarz stattdessen den Springer mit 6…Sxe5, gewinnt Weiß mit 7.Dxh5 Sxc4 8.Db5+ und Dxc4 mindestens einen Bauern. Die Lehre: Eine Fesselung an die Dame ist keine echte Fesselung. Der Springer darf ziehen, wenn das Damenopfer zum Matt führt.',
  },
  {
    id: 'early-ng5', opening: IT, color: 'b', title: 'Voreiliges Sg5',
    moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5', line: ['Qxg5'],
    hint: 'Schau dir die Diagonale von d8 nach g5 an. Ist sie frei?',
    text: 'Gegen 3…Lc5 ist 4.Sg5? ein Fehler: Weil der Bauer e7 schon nach e5 gezogen ist, ist die Diagonale d8-g5 offen und 4…Dxg5 gewinnt einfach den Springer. Gegen 3…Sf6 funktioniert Sg5, gegen 3…Lc5 nicht. Die Lehre: Prüfe vor jedem Angriffszug, ob die angreifende Figur selbst gedeckt ist.',
  },
  // Spanisch
  {
    id: 'noahs-ark', opening: SP, color: 'b', title: 'Arche-Noah-Falle',
    moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4', line: ['c5', 'Qd5', 'Be6', 'Qc6+', 'Bd7', 'Qd5', 'c4'],
    hint: 'Der Läufer b3 hat kaum Felder. Vertreibe die Dame mit Tempo und sperre den Läufer ein.',
    text: 'Nach 8.Dxd4? schnappt die Falle zu: 8…c5! vertreibt die Dame mit Tempo, 9.Dd5 Le6 10.Dc6+ Ld7 11.Dd5 c4! und der Läufer auf b3 ist von den Bauern a6, b5 und c4 eingemauert. Schwarz gewinnt eine ganze Figur. Statt 8.Dxd4? spielt Weiß besser 8.c3 oder 8.Ld5. Die Lehre: In Spanisch ist der Läufer auf b3 nach …a6 und …b5 gefährdet, …c5-c4 kann ihn fangen.',
  },
  {
    id: 'exchange-grab', opening: SP, color: 'b', title: 'Bauernraub in der Abtauschvariante',
    moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5', line: ['Qd4', 'Nf3', 'Qxe4+'],
    hint: 'Ein Damenzug greift den Springer e5 und den Bauern e4 gleichzeitig an.',
    text: 'In der Abtauschvariante droht Weiß nach dem Läufertausch noch gar nicht, e5 zu gewinnen: 5.Sxe5? scheitert an 5…Dd4!, einer Gabel gegen Springer e5 und Bauer e4. Nach 6.Sf3 Dxe4+ hat Schwarz den Bauern zurück und dazu das Läuferpaar. Ebenso gut ist 5…Dg5. Darum spielt Weiß in der Abtauschvariante 5.O-O und droht erst danach Sxe5.',
  },
  {
    id: 'tarrasch-steinitz', opening: SP, color: 'w', title: 'Tarrasch-Falle',
    moves: 'e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O Be7 Re1 O-O', line: ['Bxc6', 'Bxc6', 'dxe5', 'dxe5', 'Qxd8', 'Raxd8', 'Nxe5'],
    hint: 'Schwarz hat zu früh rochiert. Nach einem Abtausch auf c6 und einem Damentausch steht e5 ohne Schutz da.',
    text: 'In der Steinitz-Verteidigung darf Schwarz e5 nicht so leicht aufgeben. Nach 7…O-O? gewinnt Weiß mit 8.Lxc6 Lxc6 9.dxe5 dxe5 10.Dxd8 Taxd8 11.Sxe5 einen Bauern. Schlägt Schwarz dann 11…Lxe4?, kommt 12.Sxe4 Sxe4 13.Sd3 f5 14.f3 Lc5+ 15.Sxc5 Sxc5 16.Lg5 mit Figurengewinn. Siegbert Tarrasch gewann so gegen Georg Marco. Die Lehre: Erst klären, ob e5 gehalten werden kann, dann rochieren.',
  },
  // Sizilianisch
  {
    id: 'siberian', opening: SI, color: 'b', title: 'Sibirische Falle (Morra-Gambit)',
    moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3', line: ['Nd4', 'Nxd4', 'Qh2#'],
    hint: 'Die Dame c7 und der Springer g4 zielen gemeinsam auf h2. Wer deckt h2 noch?',
    text: 'Im Smith-Morra-Gambit ist 9.h3?? ein Fehler: 9…Sd4! greift die Dame an und lenkt den Springer f3 ab, der h2 verteidigt. Nach 10.Sxd4 Dh2# ist es matt, und die Dame ist auch nach jedem anderen Zug verloren. Die Lehre: Bevor man einen angreifenden Springer mit h3 verjagt, prüfen, welche eigenen Figuren das Feld h2 decken.',
  },
  {
    id: 'dragon-ng4', opening: SI, color: 'b', title: 'Drachen: das Loch auf e3',
    moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Bc4 Bg7 Be3', line: ['Ng4'],
    hint: 'Der Läufer e3 ist nur von der Dame gedeckt, und der Läufer g7 schaut auf d4.',
    text: 'Ohne f3 ist Le3 in der Drachenvariante ungenau: 7…Sg4! greift den Läufer e3 an. Nach 8.Dxg4?? Lxd4 fällt der Springer d4, nach 8.Lb5+ Kf8 holt Schwarz sich das Läuferpaar. Genau deshalb spielt Weiß im Jugoslawischen Angriff zuerst f3: Der Bauer nimmt dem Springer das Feld g4.',
  },
  {
    id: 'sveshnikov-d6', opening: SI, color: 'w', title: 'Sweschnikow: das Loch auf d6',
    moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 a6', line: ['Nd6+', 'Bxd6', 'Qxd6'],
    hint: 'Schwarz hat …d6 vergessen. Welches Feld ist jetzt ein Loch im schwarzen Lager?',
    text: 'In der Sweschnikow-Variante ist 6…d6 Pflicht, denn nach 6…a6? springt Weiß mit 7.Sd6+! auf das Loch: Nach 7…Lxd6 8.Dxd6 hat Schwarz den wichtigen dunkelfeldrigen Läufer verloren, kann nicht rochieren und hat schwache dunkle Felder. Ziehst du dagegen mit 7.Sa3 zurück, hat Schwarz alles erreicht. Die Lehre: Nach …e5 ist d6 im Sizilianer ein Schlüsselfeld und muss besetzt oder gedeckt sein.',
  },
  {
    id: 'morra-nb5', opening: SI, color: 'w', title: 'Morra-Gambit: Damentausch mit Gabel',
    moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 e5 dxe5', line: ['Qxd8+', 'Nxd8', 'Nb5'],
    hint: 'Nach einem Damentausch mit Schach ist das Feld c7 sehr schwach.',
    text: 'Gegen 7.e5 ist 7…dxe5? ein Fehler: 8.Dxd8+ Sxd8 9.Sb5! droht Sc7+ mit Gabel gegen König und Turm, und der Springer d8 kann c7 nicht decken. Schwarz muss mit 9…Tb8 den Turm aus der Ecke ziehen, verliert damit Zeit und kann den Damenflügel kaum noch entwickeln. Weiß hat für den geopferten Bauern mehr als genug Spiel. Richtig ist 7…Sxe5 oder 7…Sg4. Die Lehre: Nach einem Damentausch zählen Gabelfelder wie c7 doppelt, weil der König sie nicht mehr bequem decken kann.',
  },
  // Damengambit
  {
    id: 'elephant', opening: DG, color: 'b', title: 'Elefantenfalle',
    moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5', line: ['Nxd5', 'Bxd8', 'Bb4+', 'Qd2', 'Bxd2+', 'Kxd2', 'Kxd8'],
    hint: 'Der Springer f6 ist nur scheinbar gefesselt. Nimm auf d5 und gib die Dame mit Schach zurück.',
    text: 'Weiß glaubt, der Springer f6 sei an die Dame gefesselt, und schlägt 6.Sxd5?. Doch 6…Sxd5! 7.Lxd8 Lb4+ zwingt 8.Dd2 Lxd2+ 9.Kxd2 Kxd8: Schwarz hat eine Figur mehr. Die Lehre: Eine Fesselung an die Dame ist keine echte Fesselung, wenn man die Dame mit Schach zurückgewinnen kann.',
  },
  {
    id: 'qga-b5', opening: DG, color: 'w', title: 'Angenommenes Damengambit: Bauern festhalten?',
    moves: 'd4 d5 c4 dxc4 e3 b5', line: ['a4', 'c6', 'axb5', 'cxb5', 'Qf3'],
    hint: 'Die Bauernkette b5-c4 hat eine Wurzel. Greife sie an.',
    text: 'Mit 3…b5? will Schwarz den Gambitbauern festhalten. 4.a4! greift die Kette an, nach 4…c6 5.axb5 cxb5 6.Df3! ist der Turm a8 über die lange Diagonale angegriffen, und Schwarz verliert Material. Die Lehre: Im angenommenen Damengambit gibt Schwarz den Bauern c4 normalerweise zurück und spielt auf freie Entwicklung.',
  },
  {
    id: 'lasker-albin', opening: DG, color: 'b', title: 'Lasker-Falle (Albins Gegengambit)',
    moves: 'd4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4', line: ['exf2+', 'Ke2', 'fxg1=N+'],
    hint: 'Der Bauer e3 ist schon tief im weißen Lager. Wie weit kommt er mit Schach?',
    text: 'Nach 6.Lxb4?? schlägt Schwarz mit 6…exf2+ und nach 7.Ke2 wandelt er mit 7…fxg1=S+! in einen Springer um. Eine Dame wäre schlechter, weil Weiß dann mit Lb5+ die schwarze Dame auf d8 gewinnt. Nach dem Springerschach gewinnt Schwarz nach 8.Ke1 Dh4+ oder 8.Txg1 Lg4+ Material. Die Lehre: Bauern auf der vorletzten Reihe sind gefährlich, und manchmal ist der Springer die beste Umwandlung.',
  },
];
