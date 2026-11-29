// Small text helpers for German prose containing move numbers ("1.e4", "16. Jahrhundert").

/**
 * First sentence of a text. A period ends a sentence when it is followed by whitespace
 * (or the end) and the word before it is not a bare number like "16." (ordinal).
 */
export function firstSentence(text) {
  const re = /[.!?]["')]?(?=\s|$)/g;
  let m;
  while ((m = re.exec(text))) {
    const before = text.slice(0, m.index);
    const lastWord = before.split(/\s/).at(-1);
    if (text[m.index] === '.' && /^\d+$/.test(lastWord)) continue;
    return text.slice(0, m.index + m[0].length);
  }
  return text;
}
