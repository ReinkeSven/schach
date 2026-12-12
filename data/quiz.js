// Multiple-choice questions about plans and ideas ("Idee und Plan" and the exam).
//   opening   opening id (data/openings.js); side: only asked when training this colour
//   position  tree position shown on the board (English SAN path)
//   options   exactly one { correct: true }
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const SP = 'e4 e5 Nf3 Nc6 Bb5';
const SI = 'e4 c5';
const DG = 'd4 d5 c4';

export default [
  // Italienisch
  {
    id: 'it-f7', opening: IT, position: IT,
    question: 'Worauf zielt der Läufer c4 in der Italienischen Partie?',
    options: [
      { text: 'Auf f7, den Punkt, den am Anfang nur der König deckt', correct: true },
      { text: 'Auf den Bauern b7, um ihn mit Lxb7 zu gewinnen' },
      { text: 'Auf den Springer c6, um ihn später zu tauschen' },
    ],
    explanation: 'Die Diagonale c4-f7 ist die Hauptachse der Italienischen Partie. f7 ist nur vom König gedeckt, deshalb drehen sich viele Ideen (Sg5, Lxf7+, Df3) um diesen Punkt. Gleichzeitig kontrolliert der Läufer d5 und erschwert den Befreiungszug …d5.',
  },
  {
    id: 'it-c3', opening: IT, position: `${IT} Bc5 c3`,
    question: 'Was bereitet 4.c3 vor?',
    options: [
      { text: 'd2-d4: zwei Bauern im Zentrum, dabei wird der Läufer c5 mit Tempo angegriffen', correct: true },
      { text: 'Sb1-c3, um den Bauern e4 zusätzlich zu decken' },
      { text: 'Die lange Rochade' },
    ],
    explanation: 'c3 ist der Unterbau für d4. Kommt d4 durch, hat Weiß das ideale Zentrum e4 und d4, und der Läufer c5 muss weichen. Der Preis: Das Feld c3 ist für den Springer blockiert, er wird später über d2 entwickelt.',
  },
  {
    id: 'it-pianissimo-plan', opening: IT, side: 'w', position: `${IT} Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7`,
    question: 'Welcher Plan ist für Weiß in dieser ruhigen Stellung typisch?',
    options: [
      { text: 'Springer über d2 und f1 nach g3, im richtigen Moment d3-d4', correct: true },
      { text: 'Sofort g4 und h4 mit Bauernsturm auf den schwarzen König' },
      { text: 'Db3 und Schlagen auf b7' },
    ],
    explanation: 'Im Giuoco Pianissimo manövriert Weiß langsam: Sb1-d2-f1-g3 bringt den Springer an den Königsflügel, h3 verhindert …Lg4, und d3-d4 öffnet das Zentrum, wenn Weiß besser steht. Ein Bauernsturm vor dem eigenen rochierten König wäre selbstmörderisch.',
  },
  {
    id: 'it-ng5', opening: IT, side: 'b', position: `${IT} Nf6 Ng5`,
    question: 'Weiß hat 4.Sg5 gespielt. Was droht, und was ist die Hauptantwort?',
    options: [
      { text: 'Sxf7 mit Gabel gegen Dame und Turm; Schwarz antwortet 4…d5', correct: true },
      { text: 'Sxh7 mit Königsangriff; Schwarz antwortet 4…g6' },
      { text: 'Lxf7+ mit Königsjagd; Schwarz antwortet 4…Kf8' },
    ],
    explanation: 'Springer g5 und Läufer c4 greifen f7 zweimal an, gedeckt ist er nur vom König. 4…d5 sperrt die Läuferdiagonale. Nach 5.exd5 ist 5…Sa5 die Hauptvariante; 5…Sxd5? erlaubt den Fried-Liver-Angriff.',
  },
  {
    id: 'it-big-centre', opening: IT, side: 'b', position: `${IT} Bc5 c3 Nf6 d4 exd4 cxd4`,
    question: 'Weiß hat das Idealzentrum e4 und d4. Was macht Schwarz jetzt?',
    options: [
      { text: '7…Lb4+ mit Tempo und danach …d5 oder …Sxe4 gegen das Zentrum', correct: true },
      { text: '7…Lb6 und abwarten, bis Weiß sich festlegt' },
      { text: '7…O-O, denn die Königssicherheit geht vor' },
    ],
    explanation: 'Gegen ein breites Bauernzentrum muss man sofort Druck machen, sonst rollt es mit d5 oder e5 nach vorn und vertreibt die Springer. Das Läuferschach gewinnt Zeit, danach greift Schwarz e4 und d4 direkt an.',
  },
  // Spanisch
  {
    id: 'sp-idea', opening: SP, position: SP,
    question: 'Warum spielt Weiß 3.Lb5, obwohl Lxc6 und Sxe5 noch gar nicht funktioniert?',
    options: [
      { text: 'Der Springer c6 deckt e5; Weiß baut langfristigen Druck auf, der nach Rochade und d4 konkret wird', correct: true },
      { text: 'Weiß will sofort mit Lxc6 und Sxe5 einen Bauern gewinnen' },
      { text: 'Der Läufer soll später über c6 nach a8 durchziehen' },
    ],
    explanation: 'In der Spanischen Partie greift Weiß den Verteidiger von e5 an. Sofort Lxc6 und Sxe5 scheitert an …Dd4 (Gabel gegen e5 und e4). Erst nach der Rochade und d4 wird der Druck echt.',
  },
  {
    id: 'sp-h3', opening: SP, side: 'w', position: `${SP} a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3`,
    question: 'Wozu dient 9.h3 in der geschlossenen Spanischen Partie?',
    options: [
      { text: 'Es verhindert …Lg4, das den Springer f3 fesseln und d4 erschweren würde', correct: true },
      { text: 'Es bereitet g4 und einen Bauernsturm gegen den schwarzen König vor' },
      { text: 'Es bereitet den Turmlift Te1-e3-h3 vor' },
    ],
    explanation: 'Weiß will d4 spielen. Mit …Lg4 würde Schwarz den Springer f3 fesseln, der d4 deckt. h3 nimmt dem Läufer das Feld, danach kann d4 in Ruhe kommen.',
  },
  {
    id: 'sp-chigorin', opening: SP, side: 'b', position: `${SP} a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5`,
    question: 'Was ist die Idee von 9…Sa5 (Tschigorin)?',
    options: [
      { text: 'Den starken Läufer b3 vertreiben und mit …c5 Raum am Damenflügel gewinnen', correct: true },
      { text: 'Den Springer über c4 nach b2 führen, um den Turm a1 anzugreifen' },
      { text: 'Den Bauern e4 angreifen, der jetzt nicht mehr gedeckt ist' },
    ],
    explanation: 'Der Läufer b3 zielt auf f7 und ist Weiß’ beste Figur. Nach …Sa5 muss er nach c2, und …c5 bringt Schwarz Raum und Druck auf d4. Später kehrt der Springer oft über c6 oder c4 zurück.',
  },
  {
    id: 'sp-exchange', opening: SP, side: 'w', position: `${SP} a6 Bxc6`,
    question: 'Warum gibt Weiß in der Abtauschvariante den Läufer für den Springer?',
    options: [
      { text: 'Schwarz bekommt einen Doppelbauern; im Endspiel ist die weiße Bauernmehrheit am Königsflügel ein Trumpf', correct: true },
      { text: 'Um danach sofort den Bauern e5 zu gewinnen' },
      { text: 'Weil der Läufer sonst von …b5 und …c5 gefangen würde' },
    ],
    explanation: 'Nach 4…dxc6 hat Schwarz am Damenflügel vier Bauern, von denen zwei auf der c-Linie stehen, Weiß hat am Königsflügel vier gegen drei. Im Endspiel kann Weiß daraus einen Freibauern machen, Schwarz nicht. Dafür hat Schwarz das Läuferpaar. Den Bauern e5 gewinnt Weiß mit 5.Sxe5? nicht: 5…Dd4!',
  },
  {
    id: 'sp-berlin', opening: SP, side: 'w', position: `${SP} Nf6`,
    question: 'Nach 3…Sf6 (Berliner Verteidigung) spielt Weiß meist 4.O-O. Was ist mit dem Bauern e4?',
    options: [
      { text: 'Nach 4…Sxe4 holt Weiß ihn mit d4 oder Te1 zurück', correct: true },
      { text: 'Er geht dauerhaft verloren, Weiß spielt das als Gambit' },
      { text: 'Schwarz darf ihn nicht nehmen, sonst folgt Lxc6 und Sxe5 mit Figurengewinn' },
    ],
    explanation: 'e4 ist nur scheinbar ungedeckt. Nach 4…Sxe4 5.d4 oder 5.Te1 bekommt Weiß den Bauern zurück. In der Hauptvariante 5.d4 Sd6 6.Lxc6 dxc6 7.dxe5 Sf5 8.Dxd8+ Kxd8 entsteht das berühmte Berliner Endspiel.',
  },
  {
    id: 'sp-marshall', opening: SP, side: 'b', position: `${SP} a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5`,
    question: 'Was gibt Schwarz im Marshall-Angriff mit 8…d5 und wofür?',
    options: [
      { text: 'Einen Bauern, für schnelle Entwicklung und Angriff gegen den weißen König', correct: true },
      { text: 'Eine Figur für zwei Bauern und die offene e-Linie' },
      { text: 'Nichts: …d5 gewinnt sofort den Bauern e4' },
    ],
    explanation: 'Nach 9.exd5 Sxd5 10.Sxe5 Sxe5 11.Txe5 hat Weiß einen Bauern mehr, aber Schwarz bringt mit …c6, …Ld6 und …Dh4 alle Figuren gegen den weißen König. Der Angriff ist so gefährlich, dass viele Weißspieler ihn mit 8.h3 oder 8.a4 (Anti-Marshall) vermeiden.',
  },
  // Sizilianisch
  {
    id: 'si-idea', opening: SI, position: SI,
    question: 'Warum spielt Schwarz 1…c5 statt 1…e5?',
    options: [
      { text: 'Er kämpft von der Seite um d4 und bekommt nach …cxd4 zwei Zentrumsbauern gegen einen', correct: true },
      { text: 'Er will die Dame über a5 schnell ins Spiel bringen' },
      { text: 'Er bereitet die lange Rochade vor' },
    ],
    explanation: 'Nach 2.Sf3 und 3.d4 cxd4 4.Sxd4 tauscht Schwarz einen Flügelbauern gegen einen Zentrumsbauern. Er behält d- und e-Bauern für später und hat die halboffene c-Linie. Dafür bekommt Weiß Entwicklungsvorsprung.',
  },
  {
    id: 'si-d5', opening: SI, side: 'b', position: `${SI} Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3`,
    question: 'Welches Feld ist für Schwarz im offenen Sizilianer besonders wichtig?',
    options: [
      { text: 'd5: Gelingt …d5 ohne Nachteile, ist Schwarz meist ausgeglichen', correct: true },
      { text: 'h5: Mit …h5 sichert Schwarz seinen Königsflügel' },
      { text: 'e4: Schwarz gewinnt den Bauern e4 mit …Dc7 nebst …Sxe4' },
    ],
    explanation: 'Der Befreiungszug …d5 tauscht den letzten weißen Zentrumsbauern und öffnet das Spiel für die schwarzen Figuren. Weiß versucht daher, d5 mit Sc3, Lc4 oder Le3 zu kontrollieren.',
  },
  {
    id: 'si-najdorf', opening: SI, side: 'b', position: `${SI} Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6`,
    question: 'Was ist der Sinn von 5…a6 in der Najdorf-Variante?',
    options: [
      { text: 'Es nimmt Weiß das Feld b5 und bereitet …e5 oder …b5 vor', correct: true },
      { text: 'Es bereitet …Ta7 und den Turm auf der siebten Reihe vor' },
      { text: 'Es macht dem Läufer f8 die Diagonale frei' },
    ],
    explanation: 'a6 ist ein vielseitiger Wartezug: Kein Springer und kein Läufer kann mehr nach b5, …e5 wird möglich, ohne dass Sdb5 lästig wird, und …b5 bringt Raum am Damenflügel. Schwarz entscheidet erst danach über seinen Aufbau.',
  },
  {
    id: 'si-yugoslav', opening: SI, side: 'w', position: `${SI} Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6`,
    question: 'Jugoslawischer Angriff gegen den Drachen: Was ist der typische weiße Plan?',
    options: [
      { text: 'Lange Rochade, dann Lh6 gegen den Läufer g7 und h4-h5 auf der h-Linie', correct: true },
      { text: 'Kurze Rochade und Spiel am Damenflügel mit a4-a5' },
      { text: 'Sd4-f5 und sofortiger Tausch auf g7' },
    ],
    explanation: 'Der Läufer g7 ist das Herz der schwarzen Stellung. Le3 und Dd2 bereiten Lh6 vor, um ihn zu tauschen, h4-h5 öffnet die h-Linie. Schwarz greift gleichzeitig am Damenflügel an, und wer schneller ist, gewinnt oft.',
  },
  {
    id: 'si-sveshnikov', opening: SI, position: `${SI} Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5`,
    question: 'In der Sweschnikow-Variante hat Schwarz ein Loch auf d5 und einen rückständigen Bauern d6. Was bekommt er dafür?',
    options: [
      { text: 'Aktive Figuren, nach Lxf6 gxf6 das Läuferpaar und Gegenspiel mit …f5', correct: true },
      { text: 'Einen dauerhaften Mehrbauern' },
      { text: 'Eine bequeme lange Rochade' },
    ],
    explanation: 'Schwarz nimmt strukturelle Schwächen in Kauf. Dafür steht der Springer na3 abseits, Schwarz hat Raum am Damenflügel und mit …f5 Druck gegen e4. Typisch für moderne Eröffnungen: Dynamik gegen Struktur.',
  },
  // Damengambit
  {
    id: 'dg-gambit', opening: DG, position: DG,
    question: 'Ist 2.c4 ein echtes Gambit?',
    options: [
      { text: 'Nein: Nach 2…dxc4 holt Weiß den Bauern meist bequem zurück, etwa mit e3 und Lxc4', correct: true },
      { text: 'Ja: Weiß opfert den Bauern dauerhaft für Angriff' },
      { text: 'Ja, denn Schwarz kann den Bauern mit …b5 immer halten' },
    ],
    explanation: 'Der Bauer c4 ist kaum zu halten. Versucht Schwarz es mit …b5, folgen a4 und Df3 mit Materialgewinn. Deshalb gibt Schwarz im angenommenen Damengambit den Bauern zurück und nutzt die gewonnene Zeit für die Entwicklung.',
  },
  {
    id: 'dg-c8', opening: DG, side: 'b', position: `${DG} e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3`,
    question: 'Was ist das Hauptproblem von Schwarz im abgelehnten Damengambit?',
    options: [
      { text: 'Der Läufer c8 steht hinter dem Bauern e6 eingesperrt', correct: true },
      { text: 'Der schwarze König ist nach der Rochade unsicher' },
      { text: 'Der Springer f6 findet keine guten Felder' },
    ],
    explanation: 'e6 hält d5 stabil, sperrt aber den Damenläufer ein. Schwarz löst das mit …b6 und …Lb7 (Tartakower), mit …Se4 und Figurentausch (Lasker) oder mit den Befreiungszügen …c5 und …e5.',
  },
  {
    id: 'dg-minority', opening: DG, side: 'w', position: `${DG} e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3`,
    question: 'Abtauschvariante: Welcher weiße Plan ist typisch?',
    options: [
      { text: 'Minoritätsangriff: b4-b5, um auf c6 eine Schwäche zu erzeugen', correct: true },
      { text: 'Den Läufer d3 gegen den Springer f6 tauschen, um Material zu gewinnen' },
      { text: 'Mit Db3 und Sxd5 sofort den Bauern d5 gewinnen' },
    ],
    explanation: 'Weiß hat am Damenflügel zwei Bauern (a, b) gegen drei (a, b, c). Mit b4-b5 und bxc6 entsteht ein schwacher Bauer auf c6 oder ein Isolani auf d5, den Weiß dann belagert. Der Bauer d5 ist durch c6 gedeckt, ein sofortiger Gewinn klappt nicht.',
  },
  {
    id: 'dg-iqp', opening: DG, position: `${DG} dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6`,
    question: 'Im angenommenen Damengambit bekommt Weiß oft einen isolierten Damenbauern auf d4. Was gilt dafür?',
    options: [
      { text: 'Er gibt Weiß aktives Spiel und das Feld e5, kann aber im Endspiel schwach werden', correct: true },
      { text: 'Er ist immer ein Vorteil, deshalb strebt Weiß das Endspiel an' },
      { text: 'Er ist immer ein Nachteil, deshalb tauscht Weiß sofort die Damen' },
    ],
    explanation: 'Der Isolani ist ein zweischneidiger Trumpf: Im Mittelspiel unterstützt er Springer auf e5 und c5 und hält offene Linien für Angriff. Werden viele Figuren getauscht, bleibt ein Bauer übrig, den keine Nachbarn schützen. Darum vermeidet die Seite mit dem Isolani Abtäusche.',
  },
];
