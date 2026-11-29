// Minimal DOM helpers. Text is always inserted as text nodes (no innerHTML).

/**
 * h('button', { class: 'primary', onclick }, 'Text', childNode, [more], null)
 * Attributes starting with "on" become event listeners; boolean false/null are skipped.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === false || value === null || value === undefined) continue;
    if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, value);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function setChildren(el, ...children) {
  el.replaceChildren();
  append(el, children);
}

/** Splits a text into paragraphs on blank lines. */
export const paragraphs = (text) => text.split(/\n\s*\n/).map((p) => h('p', {}, p));
