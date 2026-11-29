// Sizilianische Verteidigung: 1.e4 c5
export default {
  san: 'c5', w: 35, name: 'Sizilianische Verteidigung', opening: true, side: 'b',
  text: 'Schwarz kämpft um das Feld d4, aber von der Seite, mit dem c-Bauern statt mit dem e-Bauern. Das schafft sofort ein Ungleichgewicht: Die Stellung wird asymmetrisch. Schwarz will später den c-Bauern gegen den weißen d-Bauern tauschen und so ein Zentrumsbauern-Übergewicht bekommen (zwei Zentrumsbauern d und e gegen einen).',
  summary: 'Die beliebteste Antwort auf 1.e4, sowohl im Klub als auch in der Weltspitze. Schwarz verzichtet auf das symmetrische 1…e5 und spielt auf Gewinn: Die Stellungen sind unausgeglichen und oft sehr scharf. Nach 2.Sf3 und 3.d4 entsteht das "offene Sizilianisch": Weiß hat Entwicklungsvorsprung und Angriffschancen am Königsflügel, Schwarz die halboffene c-Linie und das bessere Zentrum für später. Wer keine Lust auf viel Theorie hat, spielt als Weiß die Alapin-Variante 2.c3 oder das geschlossene System 2.Sc3.',
  plan: 'Im offenen Sizilianer (nach d4 cxd4 Sxd4) gilt: Weiß greift am Königsflügel an, oft mit f3/f4, g4, h4 oder mit Bauernsturm nach langer Rochade. Schwarz spielt am Damenflügel: Druck auf der halboffenen c-Linie (Turm nach c8, Dame nach c7), Bauernvorstoß …b5-b4, um den Springer c3 zu vertreiben, und Figurenopfer auf c3. Sehr typisch ist das schwarze Feld d5: Wenn Schwarz …d5 durchsetzen kann, ist er meist ausgeglichen. Weiß versucht deshalb, d5 zu kontrollieren (Springer c3, Läufer e3/c4). Bei verschiedenseitigen Rochaden gewinnt oft der, dessen Angriff schneller ist.',
  children: [
    {
      san: 'Nf3', w: 75,
      text: 'Der Hauptzug: Weiß entwickelt und bereitet d4 vor. Nach d4 cxd4 Sxd4 öffnet Weiß das Zentrum und bekommt Entwicklungsvorsprung. Schwarz wählt jetzt, welche Struktur er will: …d6, …Sc6 oder …e6.',
      children: [
        {
          san: 'd6', w: 45,
          text: 'Der häufigste Zug: d6 kontrolliert e5 und bereitet …Sf6 vor, ohne dass der Springer von e5 vertrieben werden kann. Außerdem wird die Diagonale für den Läufer c8 frei. Das führt zu Najdorf, Drachen oder Klassisch.',
          children: [
            {
              san: 'd4', w: 100,
              text: 'Weiß öffnet das Zentrum. Das ist das "offene Sizilianisch". Weiß bietet den d-Bauern gegen den c-Bauern an und bekommt dafür freies Figurenspiel.',
              children: [
                {
                  san: 'cxd4', w: 100,
                  text: 'Schwarz tauscht. Damit ist die typische sizilianische Struktur angelegt: Schwarz hat zwei Zentrumsbauern (d und e), Weiß nur einen (e). Langfristig ist das ein Vorteil für Schwarz, kurzfristig hat Weiß mehr Raum und Tempo.',
                  children: [
                    {
                      san: 'Nxd4', w: 100,
                      text: 'Der Springer schlägt zurück und steht zentral. Jetzt hat Weiß Entwicklungsvorsprung. Schwarz greift sofort e4 an, um Weiß zu Sc3 zu zwingen.',
                      children: [
                        {
                          san: 'Nf6', w: 100,
                          text: 'Schwarz entwickelt mit Angriff auf e4. Weiß muss e4 decken, und der natürliche Zug Sc3 nimmt dem c-Bauern das Feld c3 (Weiß kann dann nicht mehr c4 spielen, um d5 zu kontrollieren, ohne Umweg).',
                          children: [
                            {
                              san: 'Nc3', w: 100,
                              text: 'Weiß deckt e4 und entwickelt. Das ist die Grundstellung des offenen Sizilianers mit …d6. Jetzt kommt die wichtigste Entscheidung für Schwarz: a6 (Najdorf), g6 (Drachen) oder Sc6 (Klassisch).',
                              children: [
                                {
                                  san: 'a6', w: 55, name: 'Najdorf-Variante',
                                  text: 'Die Najdorf-Variante, Lieblingswaffe von Fischer und Kasparov. Der kleine Zug a6 hat viele Funktionen: Er verhindert Sb5 und Lb5+, bereitet …b5 mit Raumgewinn am Damenflügel vor und hält Schwarz flexibel, ob er später …e5 oder …e6 spielt.',
                                  children: [
                                    {
                                      san: 'Be3', w: 35, name: 'Najdorf, Englischer Angriff',
                                      text: 'Der Englische Angriff, heute der populärste Weg: Weiß plant Le3, f3, Dd2, lange Rochade und dann den Bauernsturm g4-g5 gegen den schwarzen König. f3 verhindert dabei …Sg4, das den Läufer e3 angreifen würde.',
                                      children: [
                                        {
                                          san: 'e5', w: 70,
                                          text: 'Schwarz vertreibt den Springer und gewinnt Raum im Zentrum. Nachteil: Das Feld d5 wird schwach (kein schwarzer Bauer kann es mehr decken), und der Bauer d6 ist rückständig. Dafür hat Schwarz aktives Figurenspiel.',
                                          children: [
                                            {
                                              san: 'Nb3', w: 100,
                                              text: 'Der Springer zieht nach b3, wo er d4 und c5 kontrolliert. Von hier kann er später nach d2 oder a5. Auf f3 würde er dem f-Bauern im Weg stehen, deshalb b3.',
                                              children: [
                                                {
                                                  san: 'Be6', w: 100,
                                                  text: 'Schwarz deckt das kritische Feld d5. Das ist sehr wichtig: Wenn Weiß einen Springer auf d5 bekommt, steht Schwarz schlecht. Der Läufer auf e6 hilft auch, später …d5 durchzusetzen.',
                                                  children: [
                                                    {
                                                      san: 'f3', w: 100,
                                                      text: 'Weiß verhindert …Sg4 und bereitet g4 vor. Typisch folgt …Le7 Dd2 O-O O-O-O Sbd7 g4 b5. Beide Seiten greifen den gegnerischen König an: Weiß mit g5 am Königsflügel, Schwarz mit …b4 am Damenflügel. Ein sehr scharfes Wettrennen.',
                                                    },
                                                  ],
                                                },
                                              ],
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                    {
                                      san: 'Bg5', w: 25,
                                      text: 'Die klassische scharfe Variante: Weiß fesselt den Springer f6 an die Dame und plant f4 mit direktem Angriff. Hier gibt es berühmte Vergiftete-Bauern-Varianten mit viel Theorie.',
                                      children: [
                                        {
                                          san: 'e6', w: 100,
                                          text: 'Schwarz löst die Fesselung vorbereitend, indem er der Dame Platz macht und d5 kontrolliert. Jetzt kann der Läufer f8 entwickelt werden.',
                                          children: [
                                            {
                                              san: 'f4', w: 100,
                                              text: 'Weiß droht e5 mit Angriff auf den gefesselten Springer. Schwarz hat hier mehrere Hauptwege: …Le7 (solide), …Db6 (Vergifteter Bauer, greift b2 an) oder …Sbd7. Alle führen zu sehr scharfem Spiel, in dem genaue Theoriekenntnis wichtig ist.',
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                    {
                                      san: 'Be2', w: 25,
                                      text: 'Der ruhige, klassische Ansatz: Weiß entwickelt bescheiden und rochiert kurz. Weniger Theorie, positionelles Spiel. Gut für Weiß-Spieler, die Najdorf ohne viel Vorbereitung begegnen wollen.',
                                      children: [
                                        {
                                          san: 'e5', w: 100,
                                          text: 'Schwarz vertreibt den Springer und gewinnt Raum. Wie im Englischen Angriff entsteht die Schwäche auf d5.',
                                          children: [
                                            {
                                              san: 'Nb3', w: 100,
                                              text: 'Der Springer zieht nach b3. Weiß plant O-O, f4 oder a4 (gegen …b5) und den Kampf um d5.',
                                              children: [
                                                {
                                                  san: 'Be7', w: 100,
                                                  text: 'Schwarz entwickelt und rochiert gleich. Typisch: O-O O-O Le3 Le6. Der Kampf um d5 bestimmt das Mittelspiel. Weiß spielt oft a4, um …b5 zu verhindern, Schwarz später …b5 oder …d5 als Befreiung.',
                                                },
                                              ],
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                },
                                {
                                  san: 'g6', w: 25, name: 'Drachenvariante',
                                  text: 'Die Drachenvariante: Der Läufer kommt nach g7 auf die lange Diagonale, wo er Druck auf d4 und den weißen Damenflügel ausübt. Die schwarze Bauernkette d6-e7-f7-g6-h7 erinnert an das Sternbild Drache. Sehr aggressiv, aber gefährlich.',
                                  children: [
                                    {
                                      san: 'Be3', w: 100,
                                      text: 'Weiß entwickelt den Läufer und plant den Jugoslawischen Angriff: f3, Dd2, lange Rochade und dann h4-h5 gegen den schwarzen König.',
                                      children: [
                                        {
                                          san: 'Bg7', w: 100,
                                          text: 'Der Drachenläufer ist auf seinem Platz. Er ist die wichtigste schwarze Figur. Wenn Weiß ihn mit Lh6 abtauschen kann, wird der schwarze König schwach.',
                                          children: [
                                            {
                                              san: 'f3', w: 100,
                                              text: 'Weiß verhindert …Sg4 (Angriff auf den Läufer e3) und bereitet g4 und h4-h5 vor. Der Bauer f3 stützt auch e4.',
                                              children: [
                                                {
                                                  san: 'O-O', w: 100,
                                                  text: 'Schwarz rochiert kurz. Der König steht hinter dem starken Läufer g7, aber genau dort wird Weiß angreifen.',
                                                  children: [
                                                    {
                                                      san: 'Qd2', w: 100,
                                                      text: 'Die Dame bereitet die lange Rochade und den Läufertausch Lh6 vor. Dame und Läufer auf derselben Diagonale nennt man "Batterie".',
                                                      children: [
                                                        {
                                                          san: 'Nc6', w: 100,
                                                          text: 'Schwarz entwickelt und erhöht den Druck auf d4. Jetzt muss Weiß entscheiden: Lc4 (verhindert …d5) oder sofort O-O-O.',
                                                          children: [
                                                            {
                                                              san: 'Bc4', w: 60, name: 'Jugoslawischer Angriff',
                                                              text: 'Der Jugoslawische Angriff: Der Läufer verhindert …d5 und zielt auf f7. Es folgt meist …Ld7 O-O-O Tc8 Lb3 Se5 h4. Beide Seiten greifen den gegnerischen König an: Weiß mit h4-h5 und Lh6, Schwarz auf der c-Linie mit Qualitätsopfer auf c3. Eine der schärfsten Varianten überhaupt.',
                                                            },
                                                            {
                                                              san: 'O-O-O', w: 40,
                                                              text: 'Weiß rochiert sofort lang und erlaubt …d5. Danach gibt es scharfe Abtauschfolgen im Zentrum. Moderne Spieler wählen diesen Weg oft, um die tiefe Theorie mit Lc4 zu umgehen.',
                                                            },
                                                          ],
                                                        },
                                                      ],
                                                    },
                                                  ],
                                                },
                                              ],
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                },
                                {
                                  san: 'Nc6', w: 20, name: 'Klassische Variante',
                                  text: 'Die klassische Variante: Schwarz entwickelt einfach und erhöht den Druck auf d4. Weiß spielt meist 6.Lg5 (Richter-Rauser-Angriff), fesselt den Springer f6 und plant Dd2 mit langer Rochade. Schwarz antwortet mit …e6 und …Le7. Solide und gut verständlich.',
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          san: 'Nc6', w: 25,
          text: 'Schwarz entwickelt den Springer und hält sich offen, ob …d6, …e6 oder …e5 folgt. Weiß kann mit d4 ins offene Spiel gehen oder mit Lb5 (Rossolimo) einen positionellen Weg wählen.',
          children: [
            {
              san: 'd4', w: 65,
              text: 'Weiß öffnet das Zentrum wie im offenen Sizilianer üblich. Nach dem Tausch auf d4 steht der weiße Springer zentral, und Weiß hat Entwicklungsvorsprung.',
              children: [
                {
                  san: 'cxd4', w: 100,
                  text: 'Schwarz tauscht und bekommt die typische sizilianische Struktur: zwei schwarze Zentrumsbauern (d und e) gegen einen weißen, dazu die halboffene c-Linie.',
                  children: [
                    {
                      san: 'Nxd4', w: 100,
                      text: 'Der Springer steht zentral auf d4 und greift c6 und e6 an. Schwarz entwickelt jetzt mit Tempo auf e4, damit Weiß nicht in Ruhe c4 spielen kann.',
                      children: [
                        {
                          san: 'Nf6', w: 100,
                          text: 'Schwarz entwickelt mit Angriff auf e4. Weiß deckt mit Sc3. Würde Weiß stattdessen e5 spielen, ginge der Bauer verloren, weil der Springer c6 und die Dame e5 angreifen.',
                          children: [
                            {
                              san: 'Nc3', w: 100,
                              text: 'Weiß deckt e4 und entwickelt. Jetzt kommt der charakteristische Zug, der dieser Variante ihren Namen gibt: Schwarz vertreibt den Springer d4 mit dem e-Bauern.',
                              children: [
                                {
                                  san: 'e5', w: 100, name: 'Sweschnikow-Variante',
                                  text: 'Die Sweschnikow-Variante: Schwarz vertreibt den Springer mit Tempo. Der Preis: Das Loch auf d5 und der rückständige Bauer d6. Dafür hat Schwarz Raum und aktives Spiel. Magnus Carlsen hat diese Variante oft gespielt.',
                                  children: [
                                    {
                                      san: 'Ndb5', w: 100,
                                      text: 'Der Springer springt nach b5 und droht Sd6+. Von hier will er über a3 und c2 nach e3 oder direkt nach d5.',
                                      children: [
                                        {
                                          san: 'd6', w: 100,
                                          text: 'Schwarz verhindert Sd6+. Der Bauer d6 bleibt rückständig, aber er hält wichtige Felder.',
                                          children: [
                                            {
                                              san: 'Bg5', w: 100,
                                              text: 'Weiß fesselt den Springer f6, der d5 verteidigt. Weiß will den Springer abtauschen, um d5 für sich zu gewinnen.',
                                              children: [
                                                {
                                                  san: 'a6', w: 100,
                                                  text: 'Schwarz vertreibt den Springer b5 mit Tempo. Weil d6 und c7 gedeckt sind, bleibt ihm praktisch nur das Randfeld a3. Eine Faustregel sagt: Springer am Rand bringt Kummer und Schand.',
                                                  children: [
                                                    {
                                                      san: 'Na3', w: 100,
                                                      text: 'Der Springer steht auf a3 am Rand. Er kommt später über c2 und e3 zurück ins Spiel.',
                                                      children: [
                                                        {
                                                          san: 'b5', w: 100,
                                                          text: 'Schwarz nimmt dem Springer das Feld c4 und gewinnt Raum. Typisch geht es weiter mit Lxf6 gxf6 Sd5 f5. Schwarz hat dann eine beschädigte Bauernstruktur, aber das Läuferpaar und aktives Spiel. Weiß hat den Traumspringer auf d5. Dynamisches Gleichgewicht.',
                                                        },
                                                      ],
                                                    },
                                                  ],
                                                },
                                              ],
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              san: 'Bb5', w: 35, name: 'Rossolimo-Variante',
              text: 'Die Rossolimo-Variante: Weiß verzichtet auf das offene Spiel und droht, auf c6 abzutauschen, um Schwarz Doppelbauern zu geben. Positionell und mit wenig Theorie. Sehr beliebt bei Spielern, die die großen offenen Sizilianer meiden wollen.',
              children: [
                {
                  san: 'g6', w: 100,
                  text: 'Schwarz plant …Lg7 und eine Fianchetto-Aufstellung. Fianchetto heißt: Der Läufer wird auf die lange Diagonale (g7 oder b7) gestellt.',
                  children: [
                    {
                      san: 'O-O', w: 100,
                      text: 'Weiß rochiert und plant Te1, c3 und d4, um im Zentrum aktiv zu werden. Den Tausch auf c6 hebt Weiß sich auf, bis er strategisch am meisten bringt.',
                      children: [
                        {
                          san: 'Bg7', w: 100,
                          text: 'Der Läufer steht auf der langen Diagonale und zielt durch das Zentrum bis b2. Schwarz hat eine solide Aufstellung und rochiert als Nächstes.',
                          children: [
                            {
                              san: 'Re1', w: 100,
                              text: 'Der Turm unterstützt e4-e5. Typisch folgt …e5 (Schwarz blockiert) oder …Sf6. Weiß tauscht oft auf c6, um Schwarz Doppelbauern zu geben, und spielt dann gegen diese Schwäche.',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          san: 'e6', w: 25,
          text: 'Schwarz öffnet die Diagonale für den Läufer f8 und kontrolliert d5. Das ist flexibler als …d6: Der d-Bauer kann später in einem Zug nach d5. Führt zu Taimanow- oder Kan-Varianten.',
          children: [
            {
              san: 'd4', w: 100,
              text: 'Weiß öffnet das Zentrum. Wie in allen offenen Sizilianern tauscht Weiß den d-Bauern gegen den schwarzen c-Bauern und bekommt dafür freies Figurenspiel.',
              children: [
                {
                  san: 'cxd4', w: 100,
                  text: 'Schwarz tauscht auf d4. Die Struktur ist jetzt die typische sizilianische, mit halboffener c-Linie für Schwarz und halboffener d-Linie für Weiß.',
                  children: [
                    {
                      san: 'Nxd4', w: 100,
                      text: 'Der Springer steht zentral. Schwarz kann jetzt …Sc6 (Taimanow) oder …a6 (Kan) spielen.',
                      children: [
                        {
                          san: 'Nc6', w: 50, name: 'Taimanow-Variante',
                          text: 'Die Taimanow-Variante: Schwarz entwickelt und greift den Springer d4 an. Flexible Aufstellung mit der Dame oft auf c7.',
                          children: [
                            {
                              san: 'Nc3', w: 100,
                              text: 'Weiß entwickelt den Springer und kontrolliert d5. Das Feld d5 ist in allen Sizilianern ein Schlüsselfeld: Schafft Schwarz dort den Bauernvorstoß, ist er meist ausgeglichen.',
                              children: [
                                {
                                  san: 'Qc7', w: 100,
                                  text: 'Die Dame geht nach c7, wo sie e5 kontrolliert und auf der halboffenen c-Linie steht.',
                                  children: [
                                    {
                                      san: 'Be3', w: 100,
                                      text: 'Weiß entwickelt und plant Dd2 mit langer Rochade oder Le2 mit kurzer Rochade. Schwarz spielt …a6, …Sf6 und …Lb4 oder …Le7. Flexible Stellungen mit Spiel für beide.',
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                        {
                          san: 'a6', w: 50, name: 'Kan-Variante',
                          text: 'Die Kan-Variante (Paulsen): Schwarz verhindert Sb5 und behält maximale Flexibilität. Der Springer kann nach c6, d7 oder e7.',
                          children: [
                            {
                              san: 'Bd3', w: 100,
                              text: 'Weiß stellt den Läufer auf d3, wo er e4 deckt und auf den Königsflügel zielt. Plan: O-O, c4 (Maroczy-Bindung, kontrolliert d5) und Sc3. Schwarz spielt …Dc7, …Sf6 und …Lc5 oder …Le7.',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      san: 'c3', w: 15, name: 'Alapin-Variante',
      text: 'Die Alapin-Variante: Weiß will d4 spielen und nach …cxd4 mit cxd4 zurückschlagen, um ein klassisches Bauernzentrum zu bekommen. Wenig Theorie, sehr beliebt im Klub. Schwarz antwortet am besten mit einem sofortigen Gegenschlag auf e4.',
      children: [
        {
          san: 'd5', w: 50,
          text: 'Schwarz greift e4 sofort an. Nach exd5 Dxd5 steht die Dame zentral, und Weiß kann sie nicht mit Sc3 vertreiben, weil c3 besetzt ist. Genau deshalb funktioniert der frühe Damenzug hier.',
          children: [
            {
              san: 'exd5', w: 100,
              text: 'Weiß schlägt auf d5. Schwarz schlägt mit der Dame zurück, was hier ausnahmsweise gut ist, weil sie nicht mit Tempo verjagt werden kann.',
              children: [
                {
                  san: 'Qxd5', w: 100,
                  text: 'Die Dame steht zentral und kann nicht mit Tempo angegriffen werden (Sc3 geht nicht, der Bauer steht auf c3).',
                  children: [
                    {
                      san: 'd4', w: 100,
                      text: 'Weiß baut das Zentrum auf. Der Bauer d4 wird von c3 gestützt, genau das war die Idee hinter 2.c3. Die schwarze Dame auf d5 steht trotzdem aktiv.',
                      children: [
                        {
                          san: 'Nf6', w: 100,
                          text: 'Schwarz entwickelt den Springer und kontrolliert e4. Ein späteres …cxd4 cxd4 würde Weiß einen isolierten Bauern auf d4 geben, gegen den Schwarz dann mit Figuren spielt.',
                          children: [
                            {
                              san: 'Nf3', w: 100,
                              text: 'Weiß entwickelt. Schwarz spielt …e6 oder …Lg4. Oft entsteht nach einem Tausch auf d4 eine Stellung mit isoliertem Damenbauern für Weiß: Weiß hat aktive Figuren, Schwarz spielt gegen die Schwäche d4.',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          san: 'Nf6', w: 50,
          text: 'Schwarz greift e4 mit dem Springer an. Weiß weicht meist mit e5 aus, und es entsteht eine Struktur ähnlich der Aljechin-Verteidigung.',
          children: [
            {
              san: 'e5', w: 100,
              text: 'Weiß vertreibt den Springer mit Raumgewinn. Der Bauer e5 nimmt Schwarz die Felder d6 und f6, Schwarz muss später gegen ihn spielen.',
              children: [
                {
                  san: 'Nd5', w: 100,
                  text: 'Der Springer steht zentral auf d5. Weiß kann ihn nicht mit c4 vertreiben, weil der Bauer schon auf c3 steht.',
                  children: [
                    {
                      san: 'd4', w: 100,
                      text: 'Weiß baut das Zentrum aus und will mit cxd4 ein großes Bauernzentrum (d4 und e5) errichten. Schwarz muss sofort dagegen arbeiten.',
                      children: [
                        {
                          san: 'cxd4', w: 100,
                          text: 'Schwarz tauscht auf d4. Weiß hat jetzt die Wahl zwischen sofortigem cxd4 und Sf3, um erst zu entwickeln. Beides führt meist zur gleichen Struktur.',
                          children: [
                            {
                              san: 'Nf3', w: 100,
                              text: 'Weiß entwickelt und schlägt später auf d4 zurück. Schwarz spielt …Sc6 und …d6, um das Zentrum anzugreifen. Weiß hat Raum, Schwarz aktive Figuren gegen den vorgerückten Bauern e5.',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      san: 'Nc3', w: 10, name: 'Geschlossenes Sizilianisch',
      text: 'Das geschlossene System: Weiß verzichtet auf d4 und baut sich mit g3, Lg2, d3 und f4 auf. Der Plan ist ein langsamer Angriff am Königsflügel. Wenig Theorie, strategisch.',
      children: [
        {
          san: 'Nc6', w: 100,
          text: 'Schwarz entwickelt den Springer und kontrolliert d4. Gegen das geschlossene System will Schwarz das Feld d4 später sogar mit dem Springer besetzen.',
          children: [
            {
              san: 'g3', w: 100,
              text: 'Weiß bereitet das Fianchetto vor: Der Läufer f1 soll nach g2 auf die lange Diagonale, wo er e4 stützt und bis b7 wirkt.',
              children: [
                {
                  san: 'g6', w: 100,
                  text: 'Schwarz macht dasselbe und bereitet das eigene Fianchetto vor. Der Läufer auf g7 wird den Druck auf d4 und auf den weißen Damenflügel verstärken.',
                  children: [
                    {
                      san: 'Bg2', w: 100,
                      text: 'Der Läufer steht auf der langen Diagonale und unterstützt e4. Er ist in diesem System die wichtigste weiße Figur und wird kaum getauscht.',
                      children: [
                        {
                          san: 'Bg7', w: 100,
                          text: 'Auch der schwarze Läufer ist auf der langen Diagonale. Es folgt d3 d6 f4 mit weißem Angriff am Königsflügel (f4-f5) und schwarzem Spiel am Damenflügel (…Tb8, …b5-b4).',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
