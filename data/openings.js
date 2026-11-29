// The opening tree, starting from the initial position.
//
// Node format:
//   san       move in English SAN as produced by chess.js (validated by tests)
//   w         rough popularity weight among siblings; the trainer's opponent picks by it
//   text      explanation of the move (German notation, written for returning players)
//   name      optional name of the opening/variation reached by this move
//   opening   true for nodes selectable in "Lernen" and "Training" (need summary, plan, side)
//   side      'w' | 'b': which side typically chooses this opening (default training colour)
//   stub      true for openings that are only introduced and will be expanded later
//   children  continuations, first child = main line
import italienisch from './lines/italienisch.js';
import spanisch from './lines/spanisch.js';
import sizilianisch from './lines/sizilianisch.js';
import damengambit from './lines/damengambit.js';
import drawings from './drawings.js';

const tree = {
  text: 'Die Grundstellung. Weiß zieht zuerst und hat damit einen kleinen Vorteil (das "Anzugsrecht"). Die beliebtesten ersten Züge sind 1.e4 und 1.d4: Beide besetzen das Zentrum und öffnen Linien für Dame und Läufer. Klicke unten auf einen Zug oder ziehe direkt auf dem Brett.',
  children: [
    {
      san: 'e4', w: 45, name: 'Königsbauernspiel',
      text: 'Der populärste erste Zug. Der Bauer besetzt das Zentrumsfeld e4 und kontrolliert d5 und f5. Gleichzeitig öffnet er die Diagonalen für die Dame (nach h5) und den Läufer f1 (nach c4 oder b5). Weiß kann schon nach zwei weiteren Zügen rochieren. Bobby Fischer nannte 1.e4 "best by test".',
      children: [
        {
          san: 'e5', w: 40, name: 'Offene Spiele',
          text: 'Die klassische, symmetrische Antwort: Schwarz besetzt ebenfalls ein Zentrumsfeld und öffnet Linien für Dame und Läufer. Die so entstehenden "offenen Spiele" sind ideal, um die Grundprinzipien zu lernen: schnelle Entwicklung, Kampf um das Zentrum, Königssicherheit.',
          children: [
            {
              san: 'Nf3', w: 85,
              text: 'Der logischste Zug: Weiß entwickelt den Springer auf sein bestes Feld und greift sofort den Bauern e5 an. Schwarz muss reagieren. Der Springer kontrolliert außerdem d4 und bereitet die kurze Rochade vor.',
              children: [
                {
                  san: 'Nc6', w: 80,
                  text: 'Die natürlichste Verteidigung: Schwarz deckt e5 und entwickelt gleichzeitig eine Figur. Der Springer kontrolliert auch d4. Jetzt entscheidet Weiß über die Eröffnung: 3.Lb5 (Spanisch), 3.Lc4 (Italienisch) oder 3.d4 (Schottisch).',
                  children: [
                    spanisch,
                    italienisch,
                    {
                      san: 'd4', w: 10, name: 'Schottische Partie', stub: true,
                      text: 'Die Schottische Partie: Weiß öffnet sofort das Zentrum. Nach 3…exd4 4.Sxd4 hat Weiß freies Spiel und einen zentralen Springer. Direkter und weniger subtil als Spanisch, mit klaren Strukturen. Diese Eröffnung wird in einer späteren Ausbaustufe ausführlich behandelt.',
                    },
                  ],
                },
                {
                  san: 'Nf6', w: 12, name: 'Russische Verteidigung', stub: true,
                  text: 'Die Russische Verteidigung (Petrow): Statt e5 zu decken, greift Schwarz e4 an. Achtung, Falle: Nach 3.Sxe5 darf Schwarz nicht sofort 3…Sxe4?? spielen, wegen 4.De2 mit Gewinn der Figur oder Abzugsschach. Richtig ist 3…d6 und erst dann …Sxe4. Sehr solide, oft remislastig. Wird später ausführlich behandelt.',
                },
                {
                  san: 'd6', w: 8, name: 'Philidor-Verteidigung', stub: true,
                  text: 'Die Philidor-Verteidigung: Schwarz deckt e5 mit dem Bauern. Solide, aber passiv, weil der Läufer f8 eingeschränkt wird. Weiß bekommt mit d4 leicht mehr Raum. Wird später ausführlich behandelt.',
                },
              ],
            },
            {
              san: 'f4', w: 5, name: 'Königsgambit', stub: true,
              text: 'Das Königsgambit, die romantische Eröffnung des 19. Jahrhunderts: Weiß opfert den f-Bauern, um die f-Linie zu öffnen und das Zentrum mit d4 zu übernehmen. Sehr scharf und riskant, weil der weiße König geschwächt wird. Wird später ausführlich behandelt.',
            },
            {
              san: 'Nc3', w: 5, name: 'Wiener Partie', stub: true,
              text: 'Die Wiener Partie: Weiß entwickelt den Damenspringer und hält sich f4 offen. Ein flexibles, weniger theorielastiges System. Wird später ausführlich behandelt.',
            },
          ],
        },
        sizilianisch,
        {
          san: 'e6', w: 12, name: 'Französische Verteidigung', stub: true,
          text: 'Die Französische Verteidigung: Schwarz bereitet …d5 vor und greift e4 im nächsten Zug an. Es entstehen geschlossene Stellungen mit einer typischen Bauernkette. Der Läufer c8 ist das klassische Sorgenkind. Wird später ausführlich behandelt.',
        },
        {
          san: 'c6', w: 10, name: 'Caro-Kann-Verteidigung', stub: true,
          text: 'Die Caro-Kann-Verteidigung: Wie in der Französischen will Schwarz …d5 spielen, aber mit dem c-Bauern als Stütze. So bleibt der Läufer c8 frei. Sehr solide und bei Wiedereinsteigern beliebt. Wird später ausführlich behandelt.',
        },
        {
          san: 'd5', w: 4, name: 'Skandinavische Verteidigung', stub: true,
          text: 'Die Skandinavische Verteidigung: Schwarz greift e4 sofort an. Nach 2.exd5 Dxd5 3.Sc3 muss die Dame weichen, Schwarz verliert also ein Tempo, hat aber eine einfache, klare Struktur. Wird später ausführlich behandelt.',
        },
        {
          san: 'd6', w: 4, name: 'Pirc-Verteidigung', stub: true,
          text: 'Die Pirc-Verteidigung: Schwarz lässt Weiß das Zentrum und stellt den Läufer auf g7, um es später von der Seite anzugreifen. Eine hypermoderne Eröffnung: Kontrolle statt Besetzung des Zentrums. Wird später ausführlich behandelt.',
        },
      ],
    },
    {
      san: 'd4', w: 40, name: 'Damenbauernspiel',
      text: 'Der zweitbeliebteste erste Zug. Der Bauer besetzt d4, ist dort (anders als e4) schon von der Dame gedeckt und kontrolliert c5 und e5. Die Partien werden meist geschlossener und strategischer als nach 1.e4: Es geht mehr um Pläne und Strukturen als um schnelle Taktik.',
      children: [
        {
          san: 'd5', w: 45,
          text: 'Die klassische Antwort: Schwarz besetzt ebenfalls das Zentrum und verhindert e4. Jetzt greift Weiß meist mit 2.c4 an (Damengambit) oder spielt ein ruhiges System wie das Londoner System mit 2.Lf4.',
          children: [
            damengambit,
            {
              san: 'Bf4', w: 15, name: 'Londoner System', stub: true,
              text: 'Das Londoner System: Weiß stellt den Läufer nach f4, dann folgen e3, Sf3, c3, Ld3 und Sbd2, fast unabhängig davon, was Schwarz spielt. Wenig Theorie und solide, deshalb sehr beliebt im Klubschach. Wird später ausführlich behandelt.',
            },
          ],
        },
        {
          san: 'Nf6', w: 50, name: 'Indische Verteidigungen', stub: true,
          text: 'Die Indischen Verteidigungen: Schwarz verhindert e4, ohne sich sofort mit einem Bauern festzulegen. Je nach Fortsetzung entstehen Königsindisch (…g6, …Lg7, …d6), Nimzoindisch (…e6, …Lb4) oder Damenindisch (…e6, …b6). Werden später ausführlich behandelt.',
        },
      ],
    },
    {
      san: 'c4', w: 10, name: 'Englische Eröffnung', stub: true,
      text: 'Die Englische Eröffnung: Weiß kontrolliert d5 von der Seite. Flexibel, oft mit Zugumstellungen in andere Eröffnungen. Wird später ausführlich behandelt.',
    },
    {
      san: 'Nf3', w: 5, name: 'Réti-Eröffnung', stub: true,
      text: 'Die Réti-Eröffnung: Weiß entwickelt zuerst und entscheidet später, ob c4, d4 oder g3 folgt. Hypermodern und flexibel. Wird später ausführlich behandelt.',
    },
  ],
};

/** Attaches the hand-made drawings (data/drawings.js) to their nodes; unknown ids are an error. */
function attachDrawings(root, map) {
  const remaining = new Set(Object.keys(map));
  const walk = (node, id) => {
    if (map[id]) { node.draw = map[id]; remaining.delete(id); }
    for (const child of node.children ?? []) walk(child, id ? `${id} ${child.san}` : child.san);
  };
  walk(root, '');
  if (remaining.size > 0) throw new Error(`Markierungen für unbekannte Stellungen: ${[...remaining].join(' | ')}`);
  return root;
}

export default attachDrawings(tree, drawings);
