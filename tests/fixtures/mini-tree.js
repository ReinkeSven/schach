// Small opening tree used by unit tests (independent of the real content).
export default {
  text: 'Startstellung',
  children: [
    {
      san: 'e4', w: 50, name: 'Königsbauernspiel', text: 'Zentrum besetzen.',
      children: [
        {
          san: 'e5', w: 60, name: 'Offene Spiele', text: 'Symmetrisch.',
          children: [
            {
              san: 'Nf3', w: 90, text: 'Greift e5 an.',
              children: [
                {
                  san: 'Nc6', w: 80, text: 'Deckt e5.',
                  children: [
                    {
                      san: 'Bc4', w: 40, name: 'Italienisch', opening: true, summary: 'Läufer auf f7.', text: 'Zielt auf f7.',
                      children: [
                        { san: 'Bc5', w: 60, text: 'Giuoco Piano.', children: [{ san: 'c3', w: 70, text: 'Bereitet d4 vor.' }, { san: 'd3', w: 30, text: 'Ruhig.' }] },
                        { san: 'Nf6', w: 40, text: 'Zweispringer.', children: [{ san: 'd3', w: 100, text: 'Deckt e4.' }] },
                      ],
                    },
                    { san: 'Bb5', w: 60, name: 'Spanisch', opening: true, summary: 'Druck auf c6.', text: 'Greift den Verteidiger an.', children: [{ san: 'a6', w: 100, text: 'Stellt die Frage.' }] },
                  ],
                },
              ],
            },
          ],
        },
        { san: 'c5', w: 40, name: 'Sizilianisch', opening: true, summary: 'Asymmetrisch.', text: 'Kampf um d4.', children: [{ san: 'Nf3', w: 100, text: 'Entwickeln.' }] },
      ],
    },
    { san: 'd4', w: 50, name: 'Damenbauernspiel', text: 'Auch Zentrum.' },
  ],
};
