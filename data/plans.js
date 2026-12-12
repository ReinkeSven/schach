// Plan diagrams: for each opening one typical middlegame position with the main plans of
// both sides drawn as arrows, like the diagrams in a chess book.
//   position  tree position shown (English SAN path); text refers to this position
//   plans     { side: 'w'|'b', title, draw: shapes (see data/drawings.js), text }
// Colours: White's plans green, Black's blue, important squares yellow, threats red.
const IT = 'e4 e5 Nf3 Nc6 Bc4';
const SP = 'e4 e5 Nf3 Nc6 Bb5';
const SI = 'e4 c5';
const DG = 'd4 d5 c4';

export default {
  [IT]: {
    position: `${IT} Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7`,
    caption: 'Giuoco Pianissimo nach 10…La7: die typische ruhige Stellung',
    plans: [
      {
        side: 'w', title: 'Springer an den Königsflügel', draw: ['b1-d2', 'd2-f1', 'f1-g3', 'y:f5', 'y:h5'],
        text: 'Auf c3 steht der eigene Bauer, also braucht der Springer b1 einen anderen Weg: Der Springer geht über d2 und f1 nach g3. Von dort kontrolliert er f5 und h5 und hilft beim Angriff auf den schwarzen König. Damit …Lg4 den Springer f3 nicht fesseln kann, spielt Weiß vorher oft h3.',
      },
      {
        side: 'w', title: 'Zentrum öffnen mit d3-d4', draw: ['d3-d4', 'y:e5', 'b:e1-e5'],
        text: 'Ist der Aufbau fertig, öffnet Weiß mit dem Vorstoß d3-d4 das Zentrum. Wer besser entwickelt ist, profitiert von offenen Linien, und der Turm e1 steht dann schon auf der e-Linie.',
      },
      {
        side: 'w', title: 'Raum am Damenflügel mit a4', draw: ['a2-a4', 'y:b5'],
        text: 'Mit a4 verhindert Weiß …b5, das den Läufer b3 bedrängen und Schwarz Raum geben würde. Später kann a4-a5 den Läufer a7 einsperren.',
      },
      {
        side: 'b', title: 'Schwarz: Springer nach g6', draw: ['b:c6-e7', 'b:e7-g6', 'y:f4'],
        text: 'Schwarz spiegelt die weiße Idee: Der Springer geht von c6 über e7 nach g6. Dort deckt er den Königsflügel und schaut auf f4.',
      },
      {
        side: 'b', title: 'Schwarz: den starken Läufer tauschen', draw: ['b:c8-e6', 'r:b3-f7'],
        text: 'Der Läufer b3 zielt auf f7 und ist die beste weiße Figur. Mit …Le6 bietet Schwarz den Tausch an. Nach Lxe6 fxe6 bekommt Schwarz die halboffene f-Linie.',
      },
    ],
  },
  [SP]: {
    position: `${SP} a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3`,
    caption: 'Geschlossene Spanische Partie nach 9.h3: Schwarz wählt jetzt seinen Plan',
    plans: [
      {
        side: 'w', title: 'Zentrum mit d4', draw: ['d2-d4', 'y:e5', 'y:g4'],
        text: 'c3 und h3 waren die Vorbereitung, als Nächstes folgt d4: zwei Bauern im Zentrum und Druck auf e5. Das Feld g4 ist dank h3 für den schwarzen Läufer gesperrt, …Lg4 würde sonst den Springer f3 fesseln.',
      },
      {
        side: 'w', title: 'Springer über d2 nach g3', draw: ['b1-d2', 'd2-f1', 'f1-g3', 'y:f5'],
        text: 'Wie in der Italienischen Partie geht der Springer über d2 und f1 nach g3. Weil der Turm schon auf e1 steht, ist f1 frei. Der Läufer zieht sich bei Bedarf nach c2 zurück und zielt weiter auf den Königsflügel.',
      },
      {
        side: 'w', title: 'Raum gewinnen mit d4-d5', draw: ['d4-d5', 'y:c6', 'y:e6'],
        text: 'Steht der Bauer auf d4, kann Weiß im richtigen Moment mit d4-d5 vorrücken. Das gewinnt Raum und nimmt dem Springer c6 sein Feld. Danach wird oft am Königsflügel angegriffen.',
      },
      {
        side: 'b', title: 'Tschigorin: …Sa5 und …c5', draw: ['b:c6-a5', 'b:c7-c5', 'r:a5-b3'],
        text: 'Der Springer vertreibt den starken Läufer: 9…Sa5 10.Lc2 c5. Damit gewinnt Schwarz Raum am Damenflügel und drückt auf d4. Später kehrt der Springer oft über c6 oder c4 zurück.',
      },
      {
        side: 'b', title: 'Breyer: Springer über b8 nach d7', draw: ['b:c6-b8', 'b:b8-d7', 'b:c7-c5'],
        text: 'Ein paradoxer Rückzug: Mit 9…Sb8 und danach …Sb8-d7 macht Schwarz den c-Bauern frei und deckt e5 mit dem Springer. Die schwarze Stellung bleibt sehr solide.',
      },
    ],
  },
  [SI]: {
    position: `${SI} Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3`,
    caption: 'Najdorf, Englischer Angriff: beide Seiten greifen auf verschiedenen Flügeln an',
    plans: [
      {
        side: 'w', title: 'Lange Rochade und Bauernsturm', draw: ['d1-d2', 'e1-c1', 'g2-g4', 'g4-g5'],
        text: 'Weiß spielt Dd2 und rochiert lang, dann rücken die Bauern mit g4 und g5 gegen den schwarzen König vor. Der Bauer f3 stützt g4 und nimmt dem Springer f6 das Feld e4.',
      },
      {
        side: 'w', title: 'Das Loch auf d5', draw: ['c3-d5', 'y:d5', 'b3-d2'],
        text: 'Nach …e5 kann kein schwarzer Bauer mehr d5 angreifen. Weiß will dort einen Springer verankern (Sc3-d5) und tauscht dafür gern den Springer f6 ab, der d5 verteidigt.',
      },
      {
        side: 'b', title: 'Gegenangriff am Damenflügel', draw: ['b:b7-b5', 'b:b5-b4', 'r:b4-c3'],
        text: 'Schwarz antwortet mit …b5 und …b4: Der Bauer vertreibt den Springer c3, der d5 und e4 deckt. Bei weißer langer Rochade geht es dabei direkt gegen den König.',
      },
      {
        side: 'b', title: 'Befreiung mit …d5', draw: ['b:d6-d5', 'y:d5'],
        text: 'Gelingt …d5 ohne Nachteile, ist das Loch beseitigt und Schwarz steht mindestens gleich. Um dieses eine Feld dreht sich die ganze Stellung.',
      },
      {
        side: 'b', title: 'Druck auf der c-Linie', draw: ['b:a8-c8', 'r:c8-c3'],
        text: 'Der Turm kommt nach c8 auf die halboffene c-Linie. Typisch ist später ein Qualitätsopfer auf c3, das die weiße Königsstellung aufreißt.',
      },
    ],
  },
  [DG]: {
    position: `${DG} e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3`,
    caption: 'Abtauschvariante (Karlsbader Struktur): die Bauernstruktur bestimmt die Pläne',
    plans: [
      {
        side: 'w', title: 'Minoritätsangriff', draw: ['a1-b1', 'b2-b4', 'b4-b5', 'y:c6'],
        text: 'Weiß hat am Damenflügel zwei Bauern gegen drei und greift trotzdem genau dort an: Der Turm geht nach b1, dann schiebt Weiß b4 und b5 vor. Nach dem Tausch auf c6 bleibt Schwarz ein schwacher Bauer auf c6 oder d5.',
      },
      {
        side: 'w', title: 'Aufbau mit Dc2 und Sf3', draw: ['g1-f3', 'd1-c2', 'y:h7'],
        text: 'Der Springer g1 geht nach f3, die Dame nach c2. Zusammen mit dem Läufer d3 zielt sie auf h7. Danach rochiert Weiß kurz und beginnt den Minoritätsangriff.',
      },
      {
        side: 'b', title: 'Schwarz: Läufer c8 aktivieren', draw: ['b:c8-f5', 'r:f5-d3'],
        text: 'Sonst ist der Läufer c8 das Sorgenkind im Damengambit, hier ist seine Diagonale offen. Mit …Lf5 bietet Schwarz den Tausch gegen den starken Läufer d3 an.',
      },
      {
        side: 'b', title: 'Schwarz: Figurenspiel am Königsflügel', draw: ['b:f6-e4', 'b:b8-d7', 'y:e4'],
        text: 'Mit …Se4 tauscht Schwarz Figuren und entlastet seine Stellung, …Sbd7 und …O-O folgen. Weil Weiß am Damenflügel spielt, sucht Schwarz seine Chancen am anderen Flügel.',
      },
    ],
  },
};
