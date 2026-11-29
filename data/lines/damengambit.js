// Damengambit: 1.d4 d5 2.c4
export default {
  san: 'c4', w: 75, name: 'Damengambit', opening: true, side: 'w',
  text: 'Weiß bietet den c-Bauern an, um den schwarzen d-Bauern vom Zentrum abzulenken. Es ist kein echtes Gambit: Nimmt Schwarz auf c4, bekommt Weiß den Bauern meist leicht zurück (etwa mit e3 und Lxc4). Der eigentliche Zweck ist, den Bauern d5 unter Druck zu setzen und mit e4 das ganze Zentrum zu übernehmen.',
  summary: 'Die klassische Eröffnung nach 1.d4 d5 und eine der solidesten überhaupt. Weiß greift das schwarze Zentrum mit dem c-Bauern an. Schwarz hat drei Hauptwege: das Damengambit abgelehnt mit 2…e6 (Schwarz hält d5 mit einem Bauern), die Slawische Verteidigung mit 2…c6 (ebenfalls Halten, aber ohne den Läufer c8 einzusperren) und das Damengambit angenommen mit 2…dxc4 (Schwarz gibt das Zentrum vorübergehend auf und spielt auf freies Figurenspiel). Die Stellungen sind positionell und eignen sich gut, um strategisches Denken zu lernen.',
  plan: 'Im abgelehnten Damengambit hat Weiß mehr Raum und leichten Druck. Typische weiße Pläne: der Minoritätsangriff (nach dem Tausch cxd5 exd5 rücken die weißen b- und a-Bauern vor, um am Damenflügel eine Schwäche auf c6 zu erzeugen), Druck auf der halboffenen c-Linie mit Tc1, oder das Zentrum mit e4 öffnen. Schwarz hat ein Hauptproblem: den Läufer c8, der hinter dem Bauern e6 eingesperrt ist. Schwarz löst es mit …b6 und …Lb7 (Tartakower), mit dem Befreiungszug …e5 oder …c5, oder mit dem Abtauschmanöver …Se4 (Lasker). Im angenommenen Damengambit hat Weiß oft einen isolierten Damenbauern auf d4: aktive Figuren für Weiß, Schwäche im Endspiel.',
  children: [
    {
      san: 'e6', w: 45, name: 'Damengambit abgelehnt',
      text: 'Schwarz deckt d5 mit dem e-Bauern. Das ist der solideste Weg: Schwarz hält das Zentrum und öffnet die Diagonale für den Läufer f8. Der Nachteil: Der Läufer c8 ist jetzt hinter e6 eingesperrt. Dieses Problem begleitet Schwarz durch die ganze Eröffnung.',
      children: [
        {
          san: 'Nc3', w: 100,
          text: 'Weiß entwickelt und erhöht den Druck auf d5. Der Springer c3 und der Bauer c4 greifen d5 jetzt zweimal an.',
          children: [
            {
              san: 'Nf6', w: 100,
              text: 'Schwarz deckt d5 zum zweiten Mal und entwickelt. Damit ist d5 ausreichend gedeckt. Jetzt kann Weiß den Springer f6 mit Lg5 fesseln.',
              children: [
                {
                  san: 'Bg5', w: 55,
                  text: 'Der klassische Zug: Der Läufer fesselt den Springer f6 an die Dame. Der Springer ist ein Verteidiger von d5, also erhöht Weiß indirekt den Druck auf das Zentrum.',
                  children: [
                    {
                      san: 'Be7', w: 100,
                      text: 'Schwarz löst die Fesselung, indem der Läufer zwischen Springer und Dame zieht. Jetzt kann der Springer f6 wieder frei ziehen. Gleichzeitig ist die Rochade vorbereitet.',
                      children: [
                        {
                          san: 'e3', w: 100,
                          text: 'Weiß öffnet die Diagonale für den Läufer f1 und stützt d4. Der Läufer c1 ist schon draußen (auf g5), deshalb kann Weiß jetzt e3 spielen, ohne ihn einzusperren. Das ist ein wichtiger Unterschied zu Schwarz.',
                          children: [
                            {
                              san: 'O-O', w: 100,
                              text: 'Schwarz rochiert. Der König steht sicher, und Schwarz überlegt nun, wie er den Läufer c8 ins Spiel bringt.',
                              children: [
                                {
                                  san: 'Nf3', w: 100,
                                  text: 'Weiß entwickelt den Springer auf sein bestes Feld. Weiß hat jetzt eine harmonische Aufstellung und bereitet Ld3 oder Tc1 vor.',
                                  children: [
                                    {
                                      san: 'h6', w: 65,
                                      text: 'Schwarz stellt den Läufer g5 zur Rede. Weiß muss entscheiden: tauschen (Lxf6) oder zurückziehen (Lh4). Der kleine Zug h6 gibt dem schwarzen König später auch ein Luftloch.',
                                      children: [
                                        {
                                          san: 'Bh4', w: 100,
                                          text: 'Der Läufer zieht zurück und hält die Fesselung aufrecht. Jetzt hat Schwarz zwei Hauptpläne: …b6 (Tartakower) oder …Se4 (Lasker).',
                                          children: [
                                            {
                                              san: 'b6', w: 50, name: 'Tartakower-Variante',
                                              text: 'Die Tartakower-Variante: Schwarz bereitet …Lb7 vor und löst so das Problem des Läufers c8. Auf b7 steht er auf der langen Diagonale und unterstützt später …c5. Eine der solidesten Varianten überhaupt, oft auf WM-Niveau gespielt.',
                                              children: [
                                                {
                                                  san: 'Be2', w: 100,
                                                  text: 'Weiß entwickelt ruhig und bereitet die Rochade vor. Alternativen sind Ld3 oder sofort cxd5.',
                                                  children: [
                                                    {
                                                      san: 'Bb7', w: 100,
                                                      text: 'Der Läufer steht auf der langen Diagonale und hat sein Problem gelöst. Typisch folgt Lxf6 Lxf6 cxd5 exd5. Danach spielt Schwarz …c5, um hängende Bauern (c5 und d5 nebeneinander, ohne Bauern auf den Nachbarlinien) zu bekommen: dynamisch, aber auch angreifbar. Ausgeglichen.',
                                                    },
                                                  ],
                                                },
                                              ],
                                            },
                                            {
                                              san: 'Ne4', w: 50, name: 'Lasker-Verteidigung',
                                              text: 'Die Lasker-Verteidigung: Schwarz befreit sich durch Abtausch. Der Springer greift den Läufer h4 nicht an, aber er bietet den Tausch der Läufer und später der Springer an. Weniger Figuren bedeuten weniger Platzprobleme für Schwarz.',
                                              children: [
                                                {
                                                  san: 'Bxe7', w: 100,
                                                  text: 'Weiß tauscht die Läufer. Ein Rückzug würde Zeit kosten, und der Springer e4 steht sonst stark.',
                                                  children: [
                                                    {
                                                      san: 'Qxe7', w: 100,
                                                      text: 'Die Dame schlägt zurück und steht aktiv auf e7. Jetzt ist ein Figurenpaar getauscht, und Schwarz hat mehr Platz.',
                                                      children: [
                                                        {
                                                          san: 'cxd5', w: 100,
                                                          text: 'Weiß tauscht im Zentrum. Jetzt muss Schwarz den Springer e4 klären, denn nach dem Rückschlag auf d5 steht er ungedeckt und Weiß könnte ihn mit Sxe4 abtauschen.',
                                                          children: [
                                                            {
                                                              san: 'Nxc3', w: 100,
                                                              text: 'Schwarz tauscht auch die Springer. Weiß muss mit dem Bauern zurückschlagen und bekommt dabei eine etwas veränderte Bauernstruktur mit c3 und d4.',
                                                              children: [
                                                                {
                                                                  san: 'bxc3', w: 100,
                                                                  text: 'Weiß schlägt mit dem Bauern zurück und bekommt die halboffene b-Linie. Die Bauern c3 und d4 stehen solide.',
                                                                  children: [
                                                                    {
                                                                      san: 'exd5', w: 100,
                                                                      text: 'Schwarz schlägt zurück. Jetzt ist die Diagonale des Läufers c8 frei. Schwarz hat eine solide, etwas passive Stellung, Weiß leichten Raumvorteil und Druck auf der b-Linie. Weiß plant Db3 und c4, Schwarz …c5 oder …Le6. Sehr solide für Schwarz.',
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
                                      san: 'Nbd7', w: 35, name: 'Orthodoxe Verteidigung',
                                      text: 'Die Orthodoxe Verteidigung: Schwarz entwickelt den letzten Springer und bereitet …c6 und …dxc4 mit dem Befreiungszug …e5 vor. Der Springer d7 deckt e5 und f6.',
                                      children: [
                                        {
                                          san: 'Rc1', w: 100,
                                          text: 'Der Turm geht auf die c-Linie. Wenn sich die c-Linie öffnet, steht er dort ideal. Das ist ein typischer Wartezug: Weiß wartet mit Ld3, bis Schwarz auf c4 schlägt.',
                                          children: [
                                            {
                                              san: 'c6', w: 100,
                                              text: 'Schwarz stärkt d5 und bereitet …dxc4 mit anschließendem …Sd5 vor. Der Bauer c6 schließt die c-Linie.',
                                              children: [
                                                {
                                                  san: 'Bd3', w: 100,
                                                  text: 'Weiß entwickelt den Läufer. Jetzt schlägt Schwarz auf c4, weil Weiß mit dem Läufer zurückschlagen muss und damit ein Tempo verliert (der Läufer zieht zweimal).',
                                                  children: [
                                                    {
                                                      san: 'dxc4', w: 100,
                                                      text: 'Schwarz schlägt und gewinnt ein Tempo, weil der Läufer d3 jetzt noch einmal ziehen muss.',
                                                      children: [
                                                        {
                                                          san: 'Bxc4', w: 100,
                                                          text: 'Weiß schlägt zurück. Der Läufer steht aktiv auf c4. Jetzt kommt das berühmte Befreiungsmanöver.',
                                                          children: [
                                                            {
                                                              san: 'Nd5', w: 100,
                                                              text: 'Das Capablanca-Befreiungsmanöver: Der Springer bietet den Tausch an, nach Lxe7 Dxe7 sind zwei Figurenpaare getauscht, und Schwarz kann mit …e5 den Läufer c8 befreien. Ein klassisches Beispiel dafür, wie man ein Raumproblem durch Tauschen löst.',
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
                  san: 'cxd5', w: 30, name: 'Abtauschvariante',
                  text: 'Die Abtauschvariante: Weiß tauscht sofort auf d5. Das klärt die Bauernstruktur und öffnet zwar die Diagonale für den Läufer c8, aber Weiß bekommt einen klaren Plan: den Minoritätsangriff am Damenflügel.',
                  children: [
                    {
                      san: 'exd5', w: 100,
                      text: 'Schwarz schlägt mit dem e-Bauern zurück. Damit ist der Läufer c8 befreit, aber die Bauernstruktur gibt Weiß einen langfristigen Plan.',
                      children: [
                        {
                          san: 'Bg5', w: 100,
                          text: 'Weiß fesselt den Springer f6 und entwickelt den Läufer, bevor er mit e3 eingesperrt würde. Das ist eine wichtige Reihenfolge in allen Damengambit-Systemen.',
                          children: [
                            {
                              san: 'Be7', w: 100,
                              text: 'Schwarz löst die Fesselung, indem der Läufer zwischen Springer und Dame zieht, und bereitet die Rochade vor. Damit ist die Entwicklung am Königsflügel fast abgeschlossen.',
                              children: [
                                {
                                  san: 'e3', w: 100,
                                  text: 'Weiß öffnet die Diagonale für den Läufer f1 und stützt d4. Der Läufer wird nach d3 gehen, wo er auf den schwarzen Königsflügel zielt.',
                                  children: [
                                    {
                                      san: 'c6', w: 100,
                                      text: 'Schwarz stützt d5 und schafft der Dame Platz auf c7 oder b6. Jetzt entsteht die typische Karlsbader Struktur.',
                                      children: [
                                        {
                                          san: 'Bd3', w: 100,
                                          text: 'Die Karlsbader Struktur: Weiß spielt Dc2, Sge2 oder Sf3, kurze Rochade und dann den Minoritätsangriff mit b4-b5, um auf c6 eine Schwäche zu schaffen. Schwarz spielt am Königsflügel (…Se4, …f5) oder mit Figuren gegen den weißen König.',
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
                  san: 'Bf4', w: 15,
                  text: 'Ein modernes System: Der Läufer geht nach f4 statt g5. Er fesselt nicht, steht aber aktiv und kontrolliert e5 und c7. Weiß spielt e3 und oft c5 oder Tc1.',
                  children: [
                    {
                      san: 'Be7', w: 100,
                      text: 'Schwarz entwickelt den Läufer und bereitet die Rochade vor. Gegen Lf4 ist auch …c5 oder …Lb4 möglich.',
                      children: [
                        {
                          san: 'e3', w: 100,
                          text: 'Weiß stützt d4 und öffnet die Diagonale für den Läufer f1. Schwarz rochiert und spielt …c5 oder …c6 mit …Sbd7. Ruhige, positionelle Stellungen.',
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
      san: 'c6', w: 30, name: 'Slawische Verteidigung',
      text: 'Die Slawische Verteidigung: Schwarz deckt d5 mit dem c-Bauern statt mit dem e-Bauern. Der große Vorteil: Der Läufer c8 bleibt frei und kann nach f5 oder g4. Der Nachteil: Der Springer kann nicht mehr nach c6.',
      children: [
        {
          san: 'Nf3', w: 100,
          text: 'Weiß entwickelt den Springer. Sofort Sc3 ist auch möglich, aber Sf3 ist flexibler.',
          children: [
            {
              san: 'Nf6', w: 100,
              text: 'Schwarz entwickelt den Springer und deckt d5 zusätzlich. Gleichzeitig kontrolliert er e4, sodass Weiß dort nicht so leicht vorstoßen kann.',
              children: [
                {
                  san: 'Nc3', w: 100,
                  text: 'Weiß erhöht den Druck auf d5. Jetzt ist der typische Moment für …dxc4, weil Weiß den Bauern nicht sofort mit e3 und Lxc4 zurückgewinnen kann.',
                  children: [
                    {
                      san: 'dxc4', w: 100,
                      text: 'Schwarz nimmt auf c4. Im Gegensatz zum angenommenen Damengambit kann Schwarz den Bauern mit …b5 halten, weil c6 den b-Bauern stützt. Deshalb muss Weiß jetzt etwas gegen …b5 tun.',
                      children: [
                        {
                          san: 'a4', w: 100,
                          text: 'Weiß verhindert …b5 und will den Bauern c4 mit e3 und Lxc4 zurückgewinnen. Der Nachteil: Das Feld b4 wird geschwächt.',
                          children: [
                            {
                              san: 'Bf5', w: 100,
                              text: 'Der slawische Läufer kommt aktiv nach f5, bevor Weiß e4 spielen kann. Das ist der große Vorteil der Slawischen Verteidigung. Typisch folgt e3 e6 Lxc4 Lb4 O-O O-O. Weiß hat das Zentrum, Schwarz gute Figuren. Sehr solide.',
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
      san: 'dxc4', w: 25, name: 'Damengambit angenommen',
      text: 'Schwarz nimmt den Bauern. Er versucht nicht, ihn zu halten (das gelingt meist nicht), sondern nutzt die Zeit, die Weiß zum Zurückgewinnen braucht, für die eigene Entwicklung und Gegenangriff mit …c5.',
      children: [
        {
          san: 'Nf3', w: 60,
          text: 'Die ruhige Hauptvariante: Weiß entwickelt und verhindert …e5. Den Bauern c4 gewinnt Weiß mit e3 und Lxc4 bequem zurück.',
          children: [
            {
              san: 'Nf6', w: 100,
              text: 'Schwarz entwickelt den Springer und verhindert e4. Damit kann Weiß das Zentrum nicht sofort vollständig besetzen.',
              children: [
                {
                  san: 'e3', w: 100,
                  text: 'Weiß öffnet die Diagonale für den Läufer f1, der gleich auf c4 zurückschlägt. Der Bauer c4 kann von Schwarz nicht gehalten werden.',
                  children: [
                    {
                      san: 'e6', w: 100,
                      text: 'Schwarz öffnet die Diagonale für den Läufer f8 und bereitet …c5 vor, den typischen Gegenschlag im angenommenen Damengambit.',
                      children: [
                        {
                          san: 'Bxc4', w: 100,
                          text: 'Weiß gewinnt den Bauern zurück. Materiell ist alles ausgeglichen, Weiß hat mehr im Zentrum.',
                          children: [
                            {
                              san: 'c5', w: 100,
                              text: 'Schwarz greift das Zentrum an. Das ist der typische Gegenschlag: Schwarz will den Bauern d4 tauschen oder isolieren.',
                              children: [
                                {
                                  san: 'O-O', w: 100,
                                  text: 'Weiß rochiert. Schwarz spielt meist …a6, um …b5 mit Tempo auf den Läufer c4 vorzubereiten.',
                                  children: [
                                    {
                                      san: 'a6', w: 100,
                                      text: 'Schwarz bereitet …b5 vor. Typisch folgt De2 oder a4. Nach einem Tausch auf d4 bekommt Weiß oft einen isolierten Damenbauern: aktive Figuren und Angriffschancen für Weiß, ein langfristiges Ziel für Schwarz.',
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
          san: 'e4', w: 40,
          text: 'Der direkte Weg: Weiß besetzt sofort das ganze Zentrum. Das ist ambitioniert, gibt Schwarz aber Ziele: Schwarz greift das Zentrum sofort mit …e5 oder …Sf6 an.',
          children: [
            {
              san: 'e5', w: 50,
              text: 'Schwarz schlägt sofort im Zentrum zurück. Der Bauer d4 ist angegriffen, und Schwarz will verhindern, dass Weiß mit e4 und d4 ein breites Zentrum hält.',
              children: [
                {
                  san: 'Nf3', w: 100,
                  text: 'Weiß entwickelt den Springer und deckt d4 indirekt. Den Bauern c4 holt sich Weiß im nächsten Zug mit dem Läufer zurück.',
                  children: [
                    {
                      san: 'exd4', w: 100,
                      text: 'Schwarz tauscht im Zentrum und behält vorerst einen Bauern mehr. Weiß bekommt dafür schnelle Entwicklung und freie Linien.',
                      children: [
                        {
                          san: 'Bxc4', w: 100,
                          text: 'Weiß gewinnt den Bauern zurück und entwickelt den Läufer. Der Bauer d4 bleibt vorerst stehen, Weiß holt ihn später zurück. Weiß hat Entwicklungsvorsprung und Druck auf f7.',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              san: 'Nf6', w: 50,
              text: 'Schwarz greift e4 mit dem Springer an. Weiß muss reagieren: decken (Sc3) oder mit Raumgewinn vorstoßen (e5).',
              children: [
                {
                  san: 'e5', w: 100,
                  text: 'Weiß vertreibt den Springer mit Raumgewinn. Der Bauer e5 nimmt Schwarz das Feld f6 und d6 und engt die schwarzen Figuren ein.',
                  children: [
                    {
                      san: 'Nd5', w: 100,
                      text: 'Der Springer steht zentral auf d5 und kann von keinem weißen Bauern mehr vertrieben werden. Weiß holt jetzt den Bauern c4 zurück.',
                      children: [
                        {
                          san: 'Bxc4', w: 100,
                          text: 'Weiß gewinnt den Bauern zurück und greift den Springer d5 an. Schwarz spielt …Sb6 oder …e6. Weiß hat Raum, Schwarz plant …c5 und …Sc6 gegen das Zentrum.',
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
