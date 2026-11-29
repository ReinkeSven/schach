// Italienische Partie: 1.e4 e5 2.Sf3 Sc6 3.Lc4
export default {
  san: 'Bc4', w: 40, name: 'Italienische Partie', opening: true, side: 'w',
  text: 'Der Läufer geht auf seine aktivste Diagonale und zielt direkt auf f7, den schwächsten Punkt im schwarzen Lager (nur der König deckt ihn). Gleichzeitig kontrolliert er d5 und erschwert Schwarz damit den Befreiungszug …d5. Weiß ist jetzt bereit zu rochieren.',
  summary: 'Eine der ältesten Eröffnungen überhaupt (schon im 16. Jahrhundert in Italien gespielt) und ideal für den Wiedereinstieg: Weiß entwickelt schnell, rochiert früh und richtet seine Figuren auf den Punkt f7. Schwarz hat drei Hauptantworten: 3…Lc5 (Giuoco Piano, das "ruhige Spiel"), 3…Sf6 (Zweispringerspiel, schärfer und aktiver) und das passive 3…Le7. Heute wird meist die ruhige Variante mit c3 und d3 gespielt, die auch auf Großmeisterniveau sehr beliebt ist.',
  plan: 'In der ruhigen Hauptvariante (c3, d3, Rochade, Te1) baut Weiß sich langsam auf und hat zwei Pläne: Erstens den Bauernvorstoß d3-d4 im richtigen Moment, um das Zentrum zu öffnen, wenn Weiß besser entwickelt ist. Zweitens das Manöver Sb1-d2-f1-g3, mit dem der Springer auf den Königsflügel kommt und dort Druck auf f5 und h5 macht. Typisch sind auch a4 (um Platz am Damenflügel zu gewinnen und …b5 zu verhindern) und Lc4-b3, damit der Läufer nicht von …d5 oder …b5 mit Tempo angegriffen wird. Schwarz spielt meist ähnlich: …d6, Rochade, …a6 und …La7, später …Se7-g6.',
  children: [
    {
      san: 'Bc5', w: 55, name: 'Giuoco Piano',
      text: 'Schwarz spiegelt die weiße Idee: Der Läufer zielt seinerseits auf f2 und kontrolliert d4. Das ist der natürlichste Zug: Er entwickelt eine Figur, bereitet die Rochade vor und kämpft um das Zentrum. "Giuoco Piano" heißt "ruhiges Spiel".',
      children: [
        {
          san: 'c3', w: 60,
          text: 'Der wichtigste Plan von Weiß: c3 bereitet d4 vor. Dann hätte Weiß zwei Bauern im Zentrum und der schwarze Läufer auf c5 würde mit Tempo angegriffen. Nachteil: Der Springer kann nicht mehr nach c3, er wird später über d2 entwickelt.',
          children: [
            {
              san: 'Nf6', w: 75,
              text: 'Schwarz entwickelt den Springer mit Gegenangriff auf e4. Das ist wichtig, denn so muss Weiß sich entscheiden: e4 decken (mit d3, der ruhige Weg) oder mit d4 sofort ins Zentrum stoßen (der scharfe Weg).',
              children: [
                {
                  san: 'd3', w: 65, name: 'Giuoco Pianissimo',
                  text: 'Der moderne, ruhige Ansatz ("Pianissimo" heißt "sehr leise"): d3 deckt e4 und öffnet die Diagonale für den Läufer c1. Weiß verzichtet zunächst auf d4 und baut sich solide auf. Das ist heute die Hauptvariante, auch in der Weltspitze. Der Vorstoß d3-d4 kommt später, wenn er besser vorbereitet ist.',
                  children: [
                    {
                      san: 'd6', w: 55,
                      text: 'Schwarz macht dasselbe: d6 stützt e5 und öffnet die Diagonale für den Läufer c8. Die Stellung ist symmetrisch und ruhig. Beide Seiten rochieren als Nächstes. Möglich ist auch sofort 5…O-O oder 5…a6.',
                      children: [
                        {
                          san: 'O-O', w: 100,
                          text: 'Weiß rochiert kurz. Der König ist sicher, und der Turm kommt auf f1 ins Spiel, von wo er später nach e1 geht. Grundregel: In offenen Stellungen mit e4/e5 früh rochieren.',
                          children: [
                            {
                              san: 'O-O', w: 100,
                              text: 'Auch Schwarz bringt den König in Sicherheit. Beide Seiten haben jetzt Springer, Läufer und König sinnvoll platziert. Jetzt beginnt die Phase des Manövrierens, in der kleine Feinheiten entscheiden.',
                              children: [
                                {
                                  san: 'Re1', w: 100,
                                  text: 'Der Turm geht auf die e-Linie. Dort deckt er e4 zusätzlich und steht bereit, falls die e-Linie später geöffnet wird. Außerdem macht er f1 frei für das typische Springermanöver Sb1-d2-f1-g3.',
                                  children: [
                                    {
                                      san: 'a6', w: 100,
                                      text: 'Ein wichtiger kleiner Zug: Schwarz schafft dem Läufer c5 ein Rückzugsfeld auf a7. Ohne a6 könnte Weiß mit b4 oder d4 den Läufer mit Tempo verjagen, und er hätte nur b6 (wo er von a4-a5 bedroht wird). Gleichzeitig verhindert a6 Störmanöver wie Lb5 oder Sb5.',
                                      children: [
                                        {
                                          san: 'Bb3', w: 100,
                                          text: 'Weiß zieht den Läufer vorsorglich zurück. Auf c4 könnte er von …d5 oder …b5 mit Tempo angegriffen werden. Auf b3 zielt er weiter auf f7, steht aber geschützt. Diese Art von "vorbeugendem Zug" ist typisch für ruhige Stellungen.',
                                          children: [
                                            {
                                              san: 'Ba7', w: 100,
                                              text: 'Schwarz macht es genauso: Der Läufer zieht vorsorglich nach a7 zurück, wo ihn d3-d4 nicht mehr mit Tempo trifft. Er zielt weiterhin auf f2. Typischer Plan für Weiß jetzt: Sb1-d2-f1-g3, h3 gegen …Lg4, und im richtigen Moment d4. Schwarz plant …Se7-g6 und eventuell …Le6, um den starken weißen Läufer abzutauschen.',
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
                      san: 'O-O', w: 30,
                      text: 'Schwarz rochiert sofort und hält sich die Option …d5 offen. Mit …d5 würde Schwarz selbst aktiv im Zentrum werden. Weiß antwortet am besten mit der Rochade oder mit Lb3 vorbeugend.',
                      children: [
                        {
                          san: 'O-O', w: 100,
                          text: 'Weiß rochiert ebenfalls. Kommt jetzt …d5, tauscht Weiß mit exd5 Sxd5 und hat bequemes Spiel mit Te1 und Druck auf e5. Die Stellung bleibt ausgeglichen, aber Weiß behält die etwas angenehmere Struktur.',
                        },
                      ],
                    },
                  ],
                },
                {
                  san: 'd4', w: 35, name: 'Italienisch, Hauptvariante mit d4',
                  text: 'Der klassische, scharfe Weg: Weiß stößt sofort ins Zentrum. e5 ist angegriffen, und nach dem Schlagen auf d4 will Weiß mit cxd4 ein starkes Bauernzentrum (d4 + e4) aufbauen. Das ist die Idee hinter c3.',
                  children: [
                    {
                      san: 'exd4', w: 100,
                      text: 'Schwarz muss schlagen. Würde der Läufer zurückweichen (etwa 5…Lb6), spielt Weiß dxe5 und gewinnt Raum mit Angriff auf f6. Nach exd4 ist der Bauer e4 weiterhin angegriffen, das darf Weiß nicht vergessen.',
                      children: [
                        {
                          san: 'cxd4', w: 100,
                          text: 'Weiß schlägt zurück und hat das ideale Bauernzentrum d4 + e4. Gleichzeitig wird der Läufer c5 angegriffen. Allerdings ist e4 nur scheinbar sicher: Schwarz hat Gegenspiel mit Schach auf b4 und dem Befreiungszug …d5.',
                          children: [
                            {
                              san: 'Bb4+', w: 100,
                              text: 'Der Läufer zieht mit Schach aus dem Angriff. Das ist präzise: Weiß muss reagieren und kann nicht in Ruhe e5 spielen. Weiß hat zwei Möglichkeiten: Ld2 (sicher) oder Sc3 (Bauernopfer).',
                              children: [
                                {
                                  san: 'Bd2', w: 60,
                                  text: 'Der solide Weg: Weiß blockt das Schach mit dem Läufer und bietet den Läufertausch an. Das ist ungefährlich und hält das Zentrum zusammen.',
                                  children: [
                                    {
                                      san: 'Bxd2+', w: 100,
                                      text: 'Schwarz tauscht ab. Das ist richtig, weil der Läufer auf b4 sonst nach einem späteren a3 nur Zeit verliert. Weiß schlägt mit dem Springer zurück, nicht mit der Dame, um die Entwicklung voranzubringen.',
                                      children: [
                                        {
                                          san: 'Nbxd2', w: 100,
                                          text: 'Der Springer schlägt zurück und ist damit entwickelt. Weiß hat ein schönes Zentrum mit d4 und e4. Jetzt muss Schwarz unbedingt das Zentrum angreifen, bevor Weiß mit e5 oder d5 Raum gewinnt.',
                                          children: [
                                            {
                                              san: 'd5', w: 100,
                                              text: 'Der entscheidende Befreiungszug, gut merken: Schwarz greift das Zentrum sofort an. Ohne …d5 würde Weiß mit e5 den Springer f6 vertreiben und einen großen Raumvorteil haben. Nach …d5 löst sich das Zentrum auf.',
                                              children: [
                                                {
                                                  san: 'exd5', w: 100,
                                                  text: 'Weiß schlägt. Nach dem Rücktausch hat Weiß einen sogenannten isolierten Damenbauern auf d4 (kein Nachbarbauer auf c- oder e-Linie). Er gibt Weiß aktives Figurenspiel, kann aber im Endspiel eine Schwäche werden.',
                                                  children: [
                                                    {
                                                      san: 'Nxd5', w: 100,
                                                      text: 'Schwarz schlägt mit dem Springer zurück, der auf d5 hervorragend steht (er kann von keinem Bauern vertrieben werden). Typisch geht es weiter mit Db3 (Druck auf d5 und b7) Sce7 und O-O O-O. Die Stellung ist ausgeglichen: Weiß hat aktive Figuren, Schwarz das bessere Endspiel wegen des isolierten Bauern.',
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
                                  san: 'Nc3', w: 40,
                                  text: 'Der scharfe Weg: Weiß opfert den Bauern e4, um schneller zu entwickeln und anzugreifen. Das ist alte Theorie aus dem 19. Jahrhundert. Gegen genaue Verteidigung reicht es nicht zum Vorteil, aber praktisch ist es gefährlich.',
                                  children: [
                                    {
                                      san: 'Nxe4', w: 100,
                                      text: 'Schwarz nimmt den Bauern. Das ist mutig, aber richtig: Wer ein Gambit ablehnt, steht oft passiv. Jetzt muss Schwarz allerdings genau verteidigen, denn sein König steht noch in der Mitte.',
                                      children: [
                                        {
                                          san: 'O-O', w: 100,
                                          text: 'Weiß rochiert und ignoriert, dass der Springer c3 zweimal angegriffen ist. Die Idee: Nimmt Schwarz auf c3, öffnen sich Linien gegen den schwarzen König. Nach der Rochade droht Weiß Te1 mit Fesselung auf der e-Linie.',
                                          children: [
                                            {
                                              san: 'Bxc3', w: 100,
                                              text: 'Schwarz schlägt den Springer, um den Druck auf e4 zu verringern. Jetzt hat Weiß die Wahl: 9.bxc3 (solide) oder das berühmte 9.d5 (Møller-Angriff), ein Spezialgebiet mit viel Theorie.',
                                              children: [
                                                {
                                                  san: 'bxc3', w: 100,
                                                  text: 'Weiß schlägt zurück und hat die halboffene b-Linie sowie Druck auf der e-Linie für den Bauern. Schwarz antwortet am besten mit 9…d5!, gibt den Bauern teilweise zurück und vollendet die Entwicklung. Danach steht Schwarz gut, Weiß hat aktive Figuren als Entschädigung.',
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
          san: 'b4', w: 15, name: 'Evans-Gambit',
          text: 'Das Evans-Gambit, ein Klassiker der Romantik: Weiß opfert den b-Bauern, um mit c3 und d4 mit Tempo das Zentrum aufzubauen. Der Läufer c5 wird abgelenkt, und Weiß gewinnt Zeit. Kasparov hat es noch 1995 erfolgreich gegen Anand gespielt.',
          children: [
            {
              san: 'Bxb4', w: 85,
              text: 'Schwarz nimmt das Opfer an. Das ist die prinzipielle Antwort. Jetzt will Weiß mit c3 den Läufer mit Tempo verjagen und dann d4 spielen.',
              children: [
                {
                  san: 'c3', w: 100,
                  text: 'Mit Tempo: Der Läufer muss weg, und Weiß bereitet d4 vor. Genau hier zeigt sich die Idee des Gambits. Weiß bekommt das Zentrum, Schwarz hat einen Bauern mehr.',
                  children: [
                    {
                      san: 'Ba5', w: 70,
                      text: 'Der Läufer bleibt auf der Diagonale a5-e1 und hält Druck auf c3. Das ist der aktivste Rückzug. Solider ist 5…Le7, das dem Läufer weniger zutraut, aber weniger Risiko eingeht.',
                      children: [
                        {
                          san: 'd4', w: 100,
                          text: 'Weiß greift sofort im Zentrum an. Der Bauer e5 ist angegriffen, und Weiß will die Linien öffnen, solange der schwarze König noch in der Mitte steht.',
                          children: [
                            {
                              san: 'exd4', w: 100,
                              text: 'Schwarz schlägt und hat jetzt zwei Bauern mehr. Weiß hat dafür einen großen Entwicklungsvorsprung und offene Linien.',
                              children: [
                                {
                                  san: 'O-O', w: 100,
                                  text: 'Weiß rochiert und bringt den Turm ins Spiel. Für die beiden Bauern hat Weiß starken Angriff: Drohungen wie Db3 (Druck auf f7) und e5 liegen in der Luft. Schwarz verteidigt am besten mit …Sge7 oder …d6 und gibt Material notfalls zurück, um aufzuholen.',
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                    {
                      san: 'Be7', w: 30,
                      text: 'Der solide Rückzug: Der Läufer deckt den Königsflügel und kann nicht mehr angegriffen werden. Schwarz plant, den Mehrbauern mit ruhiger Entwicklung zu halten. Weiß spielt d4 und hat für den Bauern Zentrum und Initiative, aber weniger direkten Angriff als nach 5…La5.',
                    },
                  ],
                },
              ],
            },
            {
              san: 'Bb6', w: 15,
              text: 'Schwarz lehnt das Gambit ab. Das ist völlig in Ordnung: Der Läufer bleibt aktiv auf der Diagonale nach f2. Weiß hat mit b4 dann etwas Raum am Damenflügel gewonnen und spielt oft a4, um den Läufer mit a5 zu bedrängen.',
            },
          ],
        },
        {
          san: 'd3', w: 25,
          text: 'Weiß spielt sofort den ruhigen Aufbau mit d3 und lässt c3 für später. Meist führt das per Zugumstellung zu denselben Stellungen wie in der Pianissimo-Variante. Zugumstellung heißt: andere Zugreihenfolge, gleiche Stellung.',
          children: [
            {
              san: 'Nf6', w: 100,
              text: 'Schwarz entwickelt mit Angriff auf e4, das aber durch d3 gedeckt ist. Nach c3 sind wir wieder in der Pianissimo-Variante. Weiß kann auch Sc3 spielen, weil c3 noch frei ist; das ist der Hauptunterschied zu c3-Aufbauten.',
              children: [
                {
                  san: 'c3', w: 100,
                  text: 'Jetzt ist die Stellung identisch mit der Hauptvariante 4.c3 Sf6 5.d3. Merke dir: Viele Eröffnungen führen über verschiedene Zugfolgen zur selben Stellung. Wichtig ist, die Stellung zu verstehen, nicht nur die Reihenfolge.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      san: 'Nf6', w: 35, name: 'Zweispringerspiel',
      text: 'Schwarz greift sofort e4 an, statt den Läufer zu entwickeln. Das ist aktiver als 3…Lc5, lässt aber 4.Sg5 zu, das f7 doppelt angreift. Viele Schwarzspieler mögen das Zweispringerspiel, weil es zu offenem, taktischem Spiel führt.',
      children: [
        {
          san: 'd3', w: 55,
          text: 'Die ruhige, moderne Antwort: Weiß deckt e4 und spielt positionell. Das ist ungefährlich, aber solide. Die Stellungen ähneln dann oft dem Giuoco Pianissimo.',
          children: [
            {
              san: 'Bc5', w: 50,
              text: 'Schwarz stellt den Läufer aktiv auf c5. Nach c3 d6 entsteht die Stellung aus der Pianissimo-Variante per Zugumstellung. Das ist der häufigste Weg.',
              children: [
                {
                  san: 'c3', w: 100,
                  text: 'Weiß bereitet wie üblich d4 vor und schafft dem Läufer c4 ein Rückzugsfeld über b3-c2. Gleichzeitig nimmt c3 dem schwarzen Springer das Feld d4.',
                  children: [
                    {
                      san: 'd6', w: 100,
                      text: 'Damit ist die Stellung aus 3…Lc5 4.c3 Sf6 5.d3 d6 erreicht. Es folgt typischerweise O-O, O-O, Te1, a6 und Lb3. Die Pläne findest du in der Pianissimo-Variante beschrieben.',
                    },
                  ],
                },
              ],
            },
            {
              san: 'Be7', w: 50,
              text: 'Die bescheidenere Entwicklung: Der Läufer steht auf e7 sicher und deckt den Königsflügel. Schwarz plant …d6 und Rochade, eine solide, etwas passive Aufstellung ähnlich wie in der Spanischen Partie.',
              children: [
                {
                  san: 'O-O', w: 100,
                  text: 'Weiß rochiert. Auf Le7 gibt es keinen direkten Angriff, also bringt Weiß erst einmal den König in Sicherheit.',
                  children: [
                    {
                      san: 'O-O', w: 100,
                      text: 'Schwarz rochiert ebenfalls. Beide Könige stehen sicher, das Spiel wird positionell.',
                      children: [
                        {
                          san: 'Re1', w: 100,
                          text: 'Der Turm deckt e4 und macht f1 für den Springer frei. Weiß plant c3, Sbd2-f1-g3 und später d4.',
                          children: [
                            {
                              san: 'd6', w: 100,
                              text: 'Schwarz stützt e5 und öffnet die Diagonale für den Läufer c8. Ein typischer Plan für Schwarz ist jetzt …Sa5, um den starken Läufer c4 abzutauschen, oder …Le6, um ihn zu neutralisieren.',
                              children: [
                                {
                                  san: 'c3', w: 100,
                                  text: 'Weiß gibt dem Läufer das Rückzugsfeld c2 und bereitet d4 vor. Die Stellung ist ausgeglichen und reich an Manövern. Weiß spielt oft a4 und Lb3, dann Sbd2-f1-g3.',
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
          san: 'Ng5', w: 35, name: 'Zweispringerspiel, Springerangriff',
          text: 'Der direkte Angriff: Springer und Läufer greifen f7 doppelt an, und f7 ist nur vom König gedeckt. Schwarz muss sofort reagieren. Das sieht nach einem Regelverstoß aus (dieselbe Figur zweimal, bevor alle entwickelt sind), ist aber konkret begründet.',
          children: [
            {
              san: 'd5', w: 100,
              text: 'Die beste Verteidigung: Schwarz blockiert die Diagonale des Läufers auf f7. Der Bauer d5 ist zwar angegriffen, aber er gewinnt Zeit. Andere Züge wie …De7 sind passiv, und nach falschen Zügen droht Sxf7 mit Gabel auf Dame und Turm.',
              children: [
                {
                  san: 'exd5', w: 100,
                  text: 'Weiß schlägt. Jetzt ist der Läufer auf c4 wieder auf f7 gerichtet, falls der Bauer d5 weggeht. Und hier kommt der wichtigste Punkt dieser Variante: Wie schlägt Schwarz zurück?',
                  children: [
                    {
                      san: 'Na5', w: 85,
                      text: 'Richtig! Schwarz schlägt nicht zurück, sondern greift den Läufer an. Das kostet einen Bauern, aber Schwarz gewinnt Zeit und vermeidet die gefährlichen Angriffe nach 5…Sxd5. Diese Variante ist die Hauptlinie und für Schwarz gut spielbar.',
                      children: [
                        {
                          san: 'Bb5+', w: 100,
                          text: 'Der Läufer weicht mit Schach aus. Er hält damit zunächst den Mehrbauern auf d5 und zwingt Schwarz zu einer Antwort.',
                          children: [
                            {
                              san: 'c6', w: 100,
                              text: 'Schwarz blockt mit dem Bauern und greift gleichzeitig d5 an. Schwarz gibt den Bauern bewusst her, um schnelle Entwicklung zu bekommen. Das ist der Preis für den frühen Angriff von Weiß.',
                              children: [
                                {
                                  san: 'dxc6', w: 100,
                                  text: 'Weiß schlägt und hält den Mehrbauern. Der Läufer auf b5 hängt jetzt allerdings auch.',
                                  children: [
                                    {
                                      san: 'bxc6', w: 100,
                                      text: 'Schwarz schlägt zurück und greift den Läufer mit Tempo an. Schwarz ist einen Bauern hinten, hat aber deutlich bessere Entwicklung: Der weiße Springer auf g5 steht abseits, und Schwarz wird mit Tempo auf ihn spielen.',
                                      children: [
                                        {
                                          san: 'Be2', w: 100,
                                          text: 'Der Läufer zieht sich zurück und deckt den Königsflügel. Weiß hat einen Bauern mehr, muss aber jetzt einige Züge lang vorsichtig verteidigen.',
                                          children: [
                                            {
                                              san: 'h6', w: 100,
                                              text: 'Schwarz verjagt den Springer mit Tempo. Das ist der Lohn für den geopferten Bauern: Weiß muss wieder Zeit investieren.',
                                              children: [
                                                {
                                                  san: 'Nf3', w: 100,
                                                  text: 'Der Springer kehrt zurück. Weiß hat jetzt den gleichen Springer dreimal gezogen. Schwarz nutzt das für weiteren Raumgewinn.',
                                                  children: [
                                                    {
                                                      san: 'e4', w: 100,
                                                      text: 'Schwarz verjagt den Springer erneut. Jeder Tempogewinn zählt in dieser Variante.',
                                                      children: [
                                                        {
                                                          san: 'Ne5', w: 100,
                                                          text: 'Der Springer steht auf e5 zentral, aber etwas unsicher. Schwarz spielt meist …Ld6 oder …Dc7 und hat für den Bauern gute Kompensation durch Raum und Entwicklung. Weiß muss sich mit d4 und Rochade konsolidieren. Theoretisch ist die Stellung etwa ausgeglichen.',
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
                      san: 'Nxd5', w: 15,
                      text: 'Der natürliche Rückschlag, aber ein ernster Fehler, den man aus Klubpartien kennt. Der Springer auf d5 steht ungedeckt im Visier des Läufers c4, und f7 ist schwach. Weiß hat jetzt zwei gefährliche Angriffe: das Springeropfer Sxf7 (Fried Liver) oder den Zentrumsvorstoß d4 (Lolli). Beide bringen Weiß klaren Vorteil.',
                      children: [
                        {
                          san: 'Nxf7', w: 55, name: 'Fried-Liver-Angriff',
                          text: 'Der berühmte Fried-Liver-Angriff ("gebratene Leber") und laut Engine die stärkste Fortsetzung: Weiß opfert den Springer auf f7, um den schwarzen König ins Zentrum zu ziehen. Dame und Läufer zielen dann gemeinsam auf den Springer d5, der gefesselt ist.',
                          children: [
                            {
                              san: 'Kxf7', w: 100,
                              text: 'Schwarz nimmt den Springer an (sonst verliert er Dame oder Turm durch die Gabel). Jetzt steht der König auf f7 und muss den gefesselten Springer d5 verteidigen.',
                              children: [
                                {
                                  san: 'Qf3+', w: 100,
                                  text: 'Schach mit gleichzeitigem Angriff auf d5. Der Springer ist doppelt angegriffen (Dame und Läufer), und der König muss ihn decken.',
                                  children: [
                                    {
                                      san: 'Ke6', w: 100,
                                      text: 'Der König muss nach vorn, um d5 zu halten, mitten ins Zentrum. Ein gefährlicher Ort, aber die einzige Möglichkeit, die Figur nicht sofort zurückzugeben.',
                                      children: [
                                        {
                                          san: 'Nc3', w: 100,
                                          text: 'Weiß greift den gefesselten Springer d5 ein drittes Mal an. Schwarz deckt mit …Scb4 oder …Se7, aber der König steht auf e6 sehr unsicher. Für die Figur hat Weiß starken Angriff, in der Praxis gewinnt Weiß hier sehr oft. Für Schwarz die Lehre: Nach 4.Sg5 d5 5.exd5 immer 5…Sa5 spielen!',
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
                          san: 'd4', w: 45,
                          text: 'Der Lolli-Angriff: Weiß öffnet das Zentrum, während der schwarze König noch in der Mitte steht, ohne eine Figur zu opfern. Nach …exd4 folgt O-O mit Te1+, und Schwarz kommt kaum zur Rochade. Laut Engine etwas schwächer als das Springeropfer, aber für Weiß klar vorteilhaft und leichter zu spielen.',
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
      san: 'Be7', w: 10, name: 'Ungarische Verteidigung',
      text: 'Ein bescheidener, sehr solider Zug: Schwarz verhindert alle Angriffe auf f7 von vornherein und stellt den Läufer defensiv auf. Nachteil: Der Läufer ist passiv, und Weiß kann mit d4 das Zentrum übernehmen.',
      children: [
        {
          san: 'd4', w: 100,
          text: 'Gegen passive Aufstellungen ist die beste Antwort fast immer, das Zentrum zu besetzen. Weiß greift e5 an und gewinnt Raum.',
          children: [
            {
              san: 'd6', w: 60,
              text: 'Schwarz hält e5, statt zu tauschen. Das führt zu einer engen, aber stabilen Stellung. Weiß kann mit d5 Raum gewinnen.',
              children: [
                {
                  san: 'd5', w: 100,
                  text: 'Weiß gewinnt Raum und vertreibt den Springer c6. Schwarz hat weniger Platz für seine Figuren. Weiß plant c4, Sc3 und einen Angriff am Damenflügel.',
                  children: [
                    {
                      san: 'Nb8', w: 100,
                      text: 'Der Springer zieht sich zurück, um später über d7 wieder ins Spiel zu kommen. Weiß hat einen klaren Raumvorteil. Typisch geht es weiter mit Ld3, c4 und Sc3. Schwarz spielt …Sf6, …O-O und später …c6 oder …f5, um sich Luft zu verschaffen.',
                    },
                  ],
                },
              ],
            },
            {
              san: 'exd4', w: 40,
              text: 'Schwarz gibt das Zentrum auf. Weiß schlägt mit dem Springer zurück und hat freies Spiel. Die Stellung ähnelt dann der Schottischen Partie, nur dass Weiß den Läufer schon auf c4 hat.',
              children: [
                {
                  san: 'Nxd4', w: 100,
                  text: 'Der Springer steht im Zentrum hervorragend. Weiß hat mehr Raum und bessere Entwicklung. Schwarz spielt …Sf6 und …O-O, muss aber aufpassen, dass Weiß nicht mit e5 den Springer vertreibt.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
