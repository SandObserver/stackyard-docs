/* Reapply on every load. A reload replaces the document and drops the zoom. */
function applyZoom(frame: HTMLIFrameElement) {
  try {
    const root = frame.contentDocument?.documentElement;
    if (root) root.style.zoom = frame.dataset.zoom ?? '';
  } catch {}
}

for (const frame of document.querySelectorAll<HTMLIFrameElement>('.wpv__card iframe[data-zoom]')) {
  frame.addEventListener('load', () => applyZoom(frame));
  applyZoom(frame);
}

function fitCards(mat: HTMLElement) {
  const cards = [...mat.querySelectorAll<HTMLElement>('.wpv__card')];
  const style = getComputedStyle(mat);
  const room = mat.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const widths = cards.map((card) => parseFloat(card.style.width));
  cards.forEach((card, i) => {
    const k = Math.min(1, room / widths[i]);
    card.style.zoom = k < 1 ? String(k) : '';
  });
}

const fit = new ResizeObserver((entries) => entries.forEach((e) => fitCards(e.target as HTMLElement)));
for (const mat of document.querySelectorAll<HTMLElement>('.wpv__mat')) fit.observe(mat);
