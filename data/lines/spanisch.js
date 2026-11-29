// Spanische Partie (Ruy López): 1.e4 e5 2.Sf3 Sc6 3.Lb5
export default {
  san: 'Bb5', w: 50, name: 'Spanische Partie', opening: true, side: 'w',
  text: 'Der Läufer greift den Springer c6 an, den wichtigsten Verteidiger von e5. Das ist keine direkte Drohung (dazu gleich mehr), sondern langfristiger Druck: Weiß stört die schwarze Kontrolle über das Zentrum. Gleichzeitig ist der Weg für die Rochade frei.',
  summary: 'Die Spanische Partie (international "Ruy López", nach einem spanischen Priester des 16. Jahrhunderts) gilt als die königliche Eröffnung nach 1.e4 e5. Weiß übt subtilen, langanhaltenden Druck auf e5 aus. Die Stellungen sind strategisch reich: Es geht weniger um schnelle Taktik als um gute Figurenaufstellung und Pläne. Schwarz antwortet meist mit 3…a6 (Morphy-Verteidigung) oder dem hochsoliden 3…Sf6 (Berliner Verteidigung), mit der Kramnik 2000 Kasparov entthronte.',
  plan: 'In der geschlossenen Hauptvariante baut Weiß das Zentrum mit c3 und d4 auf, spielt h3 (gegen …Lg4, das den Springer f3 fesseln würde) und manövriert den Springer über d2 und f1 nach g3. Der Läufer steht auf b3 oder c2 und zielt auf den Königsflügel. Weiß plant oft einen Angriff am Königsflügel oder den Vorstoß d4-d5 mit Raumgewinn. Schwarz hat Raum am Damenflügel (…b5, …c5) und spielt dort. Typische schwarze Pläne: …Sa5 und …c5 (Tschigorin), …Sb8-d7 (Breyer) oder …Lb7 mit …Te8 (Saizew). Es sind lange Manöverpartien mit viel Spiel für beide Seiten.',
  children: [
    {
      san: 'a6', w: 70, name: 'Morphy-Verteidigung',
      text: 'Schwarz stellt den Läufer sofort zur Rede. Benannt nach Paul Morphy. Wichtig zu verstehen: Lxc6 dxc6 und dann Sxe5 gewinnt keinen Bauern, weil …Dd4 die Gabel auf e5 und e4 bringt und Schwarz den Bauern zurückgewinnt. Deshalb ist a6 kein Bauernverlust.',
      children: [
        {
          san: 'Ba4', w: 85,
          text: 'Der Läufer zieht zurück und hält die Fesselung des Springers c6 aufrecht (der Läufer zielt durch c6 auf den König e8). Weiß behält den Läufer für den langfristigen Druck, statt ihn abzutauschen.',
          children: [
            {
              san: 'Nf6', w: 90,
              text: 'Schwarz entwickelt mit Angriff auf e4. Das ist der natürliche Zug. Weiß muss e4 nicht sofort decken, das ist eine wichtige Feinheit der Spanischen Partie.',
              children: [
                {
                  san: 'O-O', w: 100,
                  text: 'Weiß rochiert und lässt e4 hängen. Warum? Nach …Sxe4 kommt Te1 oder d4 mit Angriff im Zentrum, und Weiß bekommt den Bauern meist zurück, während der schwarze König noch in der Mitte steht. Der weiße Turm wird gleich auf die e-Linie kommen.',
                  children: [
                    {
                      san: 'Be7', w: 75, name: 'Geschlossene Spanische Partie',
                      text: 'Die Hauptvariante: Schwarz entwickelt den Läufer bescheiden und bereitet die Rochade vor. Der Bauer e4 wird nicht genommen. Die Stellung bleibt geschlossen und strategisch.',
                      children: [
                        {
                          san: 'Re1', w: 100,
                          text: 'Der Turm deckt e4. Jetzt droht übrigens Lxc6 dxc6 Sxe5, denn nach Te1 funktioniert die Gabel …Dd4 nicht mehr so gut, weil e4 gedeckt ist. Schwarz muss also auf e5 achten.',
                          children: [
                            {
                              san: 'b5', w: 100,
                              text: 'Schwarz vertreibt den Läufer und beseitigt damit die Drohung auf c6 und e5 endgültig. Der Bauernvorstoß gewinnt auch Raum am Damenflügel. Nachteil: Die Bauern a6 und b5 können später Angriffsziele für a4 werden.',
                              children: [
                                {
                                  san: 'Bb3', w: 100,
                                  text: 'Der Läufer geht auf die Diagonale a2-g8, wo er weiterhin auf f7 zielt. Er ist in der Spanischen Partie eine der wichtigsten weißen Figuren, daher versucht Schwarz oft, ihn mit …Sa5 abzutauschen.',
                                  children: [
                                    {
                                      san: 'd6', w: 65,
                                      text: 'Schwarz stützt e5 und öffnet die Diagonale für den Läufer c8. Das ist der klassische Weg. Die Alternative 7…O-O bereitet das Marshall-Gambit vor.',
                                      children: [
                                        {
                                          san: 'c3', w: 100,
                                          text: 'Weiß bereitet d4 vor und gibt dem Läufer b3 das Rückzugsfeld c2. Gegen …Sa5 ist das wichtig, denn der Läufer kann dann nach c2 ausweichen und bleibt erhalten.',
                                          children: [
                                            {
                                              san: 'O-O', w: 100,
                                              text: 'Schwarz rochiert. Damit haben beide Seiten ihre Grundentwicklung abgeschlossen. Die Ausgangsstellung der geschlossenen Spanischen Partie ist erreicht.',
                                              children: [
                                                {
                                                  san: 'h3', w: 100,
                                                  text: 'Ein typischer, wichtiger Vorbereitungszug: h3 verhindert …Lg4, das den Springer f3 fesseln und damit den Druck auf d4 schwächen würde. Erst danach spielt Weiß d4. Jetzt hat Schwarz drei klassische Pläne zur Auswahl.',
                                                  children: [
                                                    {
                                                      san: 'Na5', w: 40, name: 'Tschigorin-Verteidigung',
                                                      text: 'Der Tschigorin-Plan: Schwarz greift den starken Läufer b3 an und will mit …c5 Raum am Damenflügel gewinnen. Der Springer steht auf a5 zwar am Rand, kommt aber später über c4 oder c6 zurück.',
                                                      children: [
                                                        {
                                                          san: 'Bc2', w: 100,
                                                          text: 'Der Läufer weicht nach c2 aus, hier hilft das vorher gespielte c3. Auf c2 zielt er auf den schwarzen Königsflügel (h7) und bleibt eine wertvolle Angriffsfigur.',
                                                          children: [
                                                            {
                                                              san: 'c5', w: 100,
                                                              text: 'Schwarz gewinnt Raum und übt Druck auf d4 aus. Typisch folgt …Dc7, um e5 zu halten, und …Sc6, um den Springer zurückzuholen.',
                                                              children: [
                                                                {
                                                                  san: 'd4', w: 100,
                                                                  text: 'Weiß besetzt das Zentrum. Danach folgt meist …Dc7 und Sbd2. Weiß hat zwei Pläne: mit d5 das Zentrum schließen und am Königsflügel angreifen (Sf1-g3, Sh2-g4), oder mit dxc5 die d-Linie öffnen. Klassische Manöverstellung mit Chancen für beide.',
                                                                },
                                                              ],
                                                            },
                                                          ],
                                                        },
                                                      ],
                                                    },
                                                    {
                                                      san: 'Nb8', w: 30, name: 'Breyer-Verteidigung',
                                                      text: 'Der Breyer-Plan sieht zunächst seltsam aus: Der Springer geht zurück auf sein Ausgangsfeld. Die Idee: Er kommt über d7 neu ins Spiel, wo er e5 stützt und c7 für einen Bauern frei lässt. Danach kann der Läufer auf b7 die lange Diagonale nutzen.',
                                                      children: [
                                                        {
                                                          san: 'd4', w: 100,
                                                          text: 'Weiß besetzt das Zentrum, während der schwarze Springer umgruppiert. Weiß hat dafür etwas Zeit gewonnen.',
                                                          children: [
                                                            {
                                                              san: 'Nbd7', w: 100,
                                                              text: 'Der Springer ist auf d7 angekommen und stützt e5. Es folgt typischerweise Sbd2 Lb7 Lc2 Te8 Sf1 Lf8. Schwarz steht sehr solide und kann später mit …c5 oder …d5 im Zentrum aktiv werden. Die Breyer-Verteidigung ist auch auf Weltklasseniveau beliebt.',
                                                            },
                                                          ],
                                                        },
                                                      ],
                                                    },
                                                    {
                                                      san: 'Bb7', w: 30, name: 'Saizew-Verteidigung',
                                                      text: 'Der Saizew-Plan: Der Läufer geht auf die lange Diagonale und übt Druck auf e4 aus. Zusammen mit …Te8 und …Lf8 entsteht starker Gegendruck gegen das weiße Zentrum.',
                                                      children: [
                                                        {
                                                          san: 'd4', w: 100,
                                                          text: 'Weiß besetzt das Zentrum. Der Druck auf e4 durch den Läufer b7 wird jetzt spürbar.',
                                                          children: [
                                                            {
                                                              san: 'Re8', w: 100,
                                                              text: 'Schwarz verstärkt den Druck auf e4 und macht f8 für den Läufer frei. Achtung: Hier ist Sg5 für Weiß eine Idee (Druck auf f7), weshalb Weiß oft auch Sbd2 oder a4 spielt. Die Saizew-Variante führt zu scharfen, theoriereichen Stellungen.',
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
                                      san: 'O-O', w: 35,
                                      text: 'Schwarz rochiert zuerst und lässt d6 weg. Damit kann der d-Bauer später in einem Zug nach d5, das bereitet das berühmte Marshall-Gambit vor. Weiß muss sich entscheiden: c3 zulassen oder mit a4 oder h3 ausweichen (Anti-Marshall).',
                                      children: [
                                        {
                                          san: 'c3', w: 70,
                                          text: 'Weiß spielt den normalen Zug und erlaubt das Marshall-Gambit. Viele Spitzenspieler vermeiden das, weil die Theorie sehr tief ist.',
                                          children: [
                                            {
                                              san: 'd5', w: 100, name: 'Marshall-Angriff',
                                              text: 'Das Marshall-Gambit: Schwarz opfert einen Bauern für schnelle Entwicklung und Angriff auf den weißen König. Frank Marshall soll es jahrelang für eine Partie gegen Capablanca aufgespart haben.',
                                              children: [
                                                {
                                                  san: 'exd5', w: 100,
                                                  text: 'Weiß nimmt das Opfer an. Ablehnen ist möglich, aber die Annahme ist prinzipiell.',
                                                  children: [
                                                    {
                                                      san: 'Nxd5', w: 100,
                                                      text: 'Schwarz schlägt mit dem Springer zurück, der zentral steht. Der Bauer e5 ist jetzt allerdings ungedeckt.',
                                                      children: [
                                                        {
                                                          san: 'Nxe5', w: 100,
                                                          text: 'Weiß nimmt den Bauern e5. Damit hat Weiß einen Bauern mehr. Schwarz hat aber alle Figuren bereit für den Angriff.',
                                                          children: [
                                                            {
                                                              san: 'Nxe5', w: 100,
                                                              text: 'Schwarz tauscht die Springer ab. Weiß muss mit dem Turm zurückschlagen, der danach exponiert auf e5 steht und von schwarzen Figuren mit Tempo angegriffen werden kann. Genau davon lebt das Gambit.',
                                                              children: [
                                                                {
                                                                  san: 'Rxe5', w: 100,
                                                                  text: 'Der Turm schlägt zurück und steht nun exponiert auf e5. Weiß hat einen Bauern mehr.',
                                                                  children: [
                                                                    {
                                                                      san: 'c6', w: 100,
                                                                      text: 'Die moderne Hauptvariante: Schwarz stützt den Springer d5 und öffnet der Dame den Weg. Es folgt typisch d4 Ld6 Te1 Dh4 g3 Dh3 mit starkem Druck auf den weißen König. Schwarz hat für den Bauern dauerhafte Initiative. Theoretisch hält Weiß die Stellung, aber nur mit genauer Kenntnis.',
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
                                          san: 'h3', w: 30, name: 'Anti-Marshall',
                                          text: 'Ein Anti-Marshall-System: Weiß verzichtet zunächst auf c3 und verhindert …Lg4. Kommt jetzt …d5, steht der Bauer e4 durch exd5 und d3/Sc3 besser gedeckt als im Marshall. Weiß spielt oft d3 und später c3 oder a4.',
                                          children: [
                                            {
                                              san: 'Bb7', w: 100,
                                              text: 'Schwarz stellt den Läufer auf die lange Diagonale und übt Druck auf e4 aus. Weiß deckt mit d3 und erhält eine ruhige, ausgeglichene Stellung ohne die Marshall-Theorie.',
                                              children: [
                                                {
                                                  san: 'd3', w: 100,
                                                  text: 'Weiß deckt e4 solide. Es geht positionell weiter, oft mit Sbd2, c3 und a4 gegen den schwarzen Damenflügel. Ein guter Weg für alle, die keine Gambit-Theorie lernen wollen.',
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
                      san: 'Nxe4', w: 25, name: 'Offene Spanische Partie',
                      text: 'Schwarz nimmt den Bauern e4. Das ist die aktive, offene Variante. Schwarz bekommt freies Figurenspiel, muss aber genau spielen, weil Weiß sofort im Zentrum angreift.',
                      children: [
                        {
                          san: 'd4', w: 100,
                          text: 'Weiß öffnet das Zentrum, solange der schwarze König noch in der Mitte steht. Der Bauer e5 ist angegriffen, und Weiß will mit Te1 Druck auf den Springer e4 machen.',
                          children: [
                            {
                              san: 'b5', w: 100,
                              text: 'Schwarz vertreibt zuerst den Läufer. Sonst hätte Weiß mit d5 oder dxe5 und Te1 starken Druck auf c6 und e4. Merke: Der Läufer muss weg, bevor Schwarz im Zentrum agiert.',
                              children: [
                                {
                                  san: 'Bb3', w: 100,
                                  text: 'Der Läufer zieht auf die Diagonale nach f7. Jetzt greift er indirekt auch d5 an.',
                                  children: [
                                    {
                                      san: 'd5', w: 100,
                                      text: 'Schwarz stützt den Springer e4 und besetzt das Zentrum. Gleichzeitig blockiert der Bauer die Diagonale des Läufers b3.',
                                      children: [
                                        {
                                          san: 'dxe5', w: 100,
                                          text: 'Weiß schlägt und gewinnt den Bauern zurück. Jetzt hat Weiß einen Bauern auf e5, Schwarz einen Springer auf e4. Die Bauernstruktur ist typisch für die offene Variante.',
                                          children: [
                                            {
                                              san: 'Be6', w: 100,
                                              text: 'Schwarz deckt d5 und vollendet die Entwicklung. Weiß spielt meist c3 oder Sbd2 und versucht, den Springer e4 zu vertreiben. Schwarz hat aktive Figuren, Weiß das etwas bessere Endspiel dank des Bauern e5. Die Stellung ist ausgeglichen.',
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
          san: 'Bxc6', w: 15, name: 'Abtauschvariante',
          text: 'Weiß tauscht den Läufer gegen den Springer. Das gibt Schwarz das Läuferpaar, aber verdoppelt die schwarzen Bauern auf der c-Linie. Im Endspiel hat Weiß damit eine bessere Bauernstruktur. Bobby Fischer spielte diese Variante gern.',
          children: [
            {
              san: 'dxc6', w: 100,
              text: 'Schwarz schlägt zum Zentrum hin zurück. Die d-Linie öffnet sich, der Läufer c8 bekommt freie Bahn. Schwarz hat jetzt das Läuferpaar, aber Doppelbauern auf c6 und c7.',
              children: [
                {
                  san: 'O-O', w: 100,
                  text: 'Weiß rochiert. Damit wird Sxe5 zu einer echten Drohung: Nach Sxe5 Dd4 Sf3 Dxe4 käme Te1 mit Tempo auf die Dame, und Weiß hätte gefährliche Initiative auf der e-Linie. Schwarz deckt e5 deshalb meist sofort.',
                  children: [
                    {
                      san: 'f6', w: 100,
                      text: 'Schwarz deckt e5 mit dem Bauern. Das sieht unschön aus (der Springer verliert f6), ist aber der Hauptzug: Die Struktur ist solide, und der Läufer c8 bleibt frei.',
                      children: [
                        {
                          san: 'd4', w: 100,
                          text: 'Weiß öffnet das Zentrum. Das Ziel: möglichst viele Figuren tauschen und ins Endspiel kommen, wo die weiße Bauernmehrheit am Königsflügel (4 gegen 3) wertvoll ist.',
                          children: [
                            {
                              san: 'exd4', w: 100,
                              text: 'Schwarz tauscht im Zentrum. Halten mit …Lg4 ist auch möglich, aber der Tausch ist einfacher.',
                              children: [
                                {
                                  san: 'Nxd4', w: 100,
                                  text: 'Der Springer steht zentral. Schwarz muss jetzt aktiv werden, sonst bekommt Weiß ein angenehmes Endspiel.',
                                  children: [
                                    {
                                      san: 'c5', w: 100,
                                      text: 'Schwarz vertreibt den Springer und bereitet den Damentausch vor. Die Doppelbauern kommen dabei sinnvoll ins Spiel.',
                                      children: [
                                        {
                                          san: 'Nb3', w: 100,
                                          text: 'Der Springer zieht sich zurück und greift dabei den Bauern c5 an. Schwarz kann ihn am einfachsten decken, indem er die Damen tauscht: Nach dem Tausch fehlt Weiß die Dame, um weiter Druck zu machen.',
                                          children: [
                                            {
                                              san: 'Qxd1', w: 100,
                                              text: 'Schwarz bietet den Damentausch an. Ohne Damen ist der schwarze König in der Mitte sicher, und das Läuferpaar kompensiert die Bauernstruktur.',
                                              children: [
                                                {
                                                  san: 'Rxd1', w: 100,
                                                  text: 'Ein typisches Spanisch-Abtausch-Endspiel: Weiß hat die bessere Bauernstruktur (die Mehrheit am Königsflügel kann einen Freibauern bilden), Schwarz hat das Läuferpaar. Die Stellung ist ausgeglichen, aber Weiß spielt risikolos auf Gewinn. Gut für Spieler, die Endspiele mögen.',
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
      san: 'Nf6', w: 30, name: 'Berliner Verteidigung',
      text: 'Die Berliner Verteidigung: Schwarz ignoriert den Läufer und greift e4 an. Lange galt sie als passiv, bis Kramnik sie 2000 im WM-Kampf gegen Kasparov einsetzte. Seitdem ist sie eine der solidesten Verteidigungen überhaupt ("Berliner Mauer").',
      children: [
        {
          san: 'O-O', w: 100,
          text: 'Weiß rochiert und lässt e4 hängen, wie in vielen Spanisch-Varianten. Weiß bekommt den Bauern zurück, weil der schwarze König noch in der Mitte steht.',
          children: [
            {
              san: 'Nxe4', w: 100,
              text: 'Schwarz nimmt den Bauern. Jetzt muss Weiß den Springer e4 unter Druck setzen und gleichzeitig das Zentrum öffnen.',
              children: [
                {
                  san: 'd4', w: 85,
                  text: 'Der Hauptzug: Weiß öffnet das Zentrum. Der Springer e4 steht jetzt etwas wackelig, und Weiß droht mit Te1 oder dxe5.',
                  children: [
                    {
                      san: 'Nd6', w: 100,
                      text: 'Der Springer zieht zurück und greift den Läufer b5 an. So wird Weiß gezwungen, sich zu entscheiden.',
                      children: [
                        {
                          san: 'Bxc6', w: 100,
                          text: 'Weiß tauscht. Der Läufer würde nach dem Rückzug Zeit verlieren, und so öffnet Weiß die Stellung.',
                          children: [
                            {
                              san: 'dxc6', w: 100,
                              text: 'Schwarz schlägt zum Zentrum zurück und öffnet die d-Linie. Gleich werden die Damen getauscht.',
                              children: [
                                {
                                  san: 'dxe5', w: 100,
                                  text: 'Weiß gewinnt den Bauern zurück und vertreibt den Springer. Jetzt öffnet sich die d-Linie für den Damentausch.',
                                  children: [
                                    {
                                      san: 'Nf5', w: 100,
                                      text: 'Der Springer geht nach f5, wo er gut steht und später über e7 oder h4 umgruppieren kann. Jetzt tauscht Weiß die Damen.',
                                      children: [
                                        {
                                          san: 'Qxd8+', w: 100,
                                          text: 'Damentausch mit Schach. Damit entsteht das berühmte Berliner Endspiel. Schwarz kann nicht mehr rochieren.',
                                          children: [
                                            {
                                              san: 'Kxd8', w: 100,
                                              text: 'Das Berliner Endspiel: Schwarz hat das Läuferpaar und keine Schwächen, aber der König steht auf d8 und kann nicht rochieren. Weiß hat die Bauernmehrheit am Königsflügel (der Bauer e5 ist wichtig) und etwas mehr Raum. Typisch folgt Sc3, h3 und Td1+. Die Stellung gilt als sehr solide für Schwarz, Weiß hat leichten Druck.',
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
                  san: 'Re1', w: 15,
                  text: 'Weiß greift sofort den Springer an und vermeidet das Berliner Endspiel. Typisch folgt …Sd6 Sxe5 Le7 Lf1 Sxe5 Txe5 O-O, und Weiß hat eine ruhige Stellung mit freiem Spiel. Weniger ambitioniert, aber einfach.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
