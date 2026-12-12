// Links explanations to the "Grundlagen" chapters by keywords, so every move points back to
// the principle it applies. Order = chapter order; at most `max` links.
const RULES = [
  ['zentrum', /Zentrum/],
  ['entwicklung', /entwickel|Entwicklung|Tempo/],
  ['koenigssicherheit', /Rochade|rochier|Königssicherheit/],
  ['f7', /(?<![a-h\d])f[72](?!\d)/],
  ['werte', /Läuferpaar|Abtausch|Qualität|Materialgewinn/],
  ['bauernstruktur', /Bauernstruktur|Doppelbauer|isoliert|Isolani|Bauernkette|Minoritätsangriff|rückständig|Bauernmehrheit|halboffen/],
  ['taktik', /Fesselung|fesselt|gefesselt|Gabel|Doppelangriff|Abzug|Spieß/],
];

export function principlesFor(text, { max = 3 } = {}) {
  return RULES.filter(([, re]) => re.test(text)).map(([id]) => id).slice(0, max);
}
