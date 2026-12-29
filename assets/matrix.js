(() => {
  'use strict';
  const panel = document.querySelector('#interactive .mx');
  if (!panel) return;
  const buttons = [...panel.querySelectorAll('.mx-grid button')];
  const lines = [...panel.querySelectorAll('.mx-line')].map(line => [...line.querySelectorAll('span')]);
  const result = panel.querySelector('.mx-result');
  const numbers = indices => indices.map(i => i + 1).join(', ');
  const first = buttons.flatMap((b, i) => b.getAttribute('aria-pressed') === 'true' ? [i] : []);
  let picked = first.slice();
  const cursor = [0, 0, 0];

  function update() {
    const common = picked.length === 3 ? lines[0].flatMap((_, j) =>
      picked.every(i => lines[i+1][j].querySelector('.mx-one')) ? [j] : []) : [];
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(picked.includes(i))));
    lines.forEach(line => line.forEach((span,j) => span.classList.toggle('mx-match',common.includes(j))));
    const rows = picked.length ? (picked.length === 1 ? 'Row ' : 'Rows ') + numbers(picked) : 'No rows selected';
    const count = common.length;
    const label = picked.length === 3 ? count + ' shared ' + (count === 1 ? 'column' : 'columns') : picked.length + ' of 3 rows';
    const where = count ? ' · ' + (count === 1 ? 'Column ' : 'Columns ') + numbers(common) : '';
    result.innerHTML = '<strong>' + label + '</strong>' + rows + where;
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    if (picked.includes(i)) picked = picked.filter(r => r !== i);
    else picked = [...picked.slice(-2), i];
    update();
  }));
  panel.querySelectorAll('.mx-count').forEach((button,i) => {
    const group = JSON.parse(button.dataset.triples);
    button.setAttribute('aria-label', button.getAttribute('aria-label') + '. Show an example');
    button.addEventListener('click', () => {
      const next = () => group[cursor[i]++ % group.length].slice();
      const previous = picked.slice().sort((a,b) => a-b).join();
      picked = next();
      if (picked.join() === previous) picked = next();
      update();
    });
  });
  panel.querySelector('.mx-reset').addEventListener('click', () => {
    picked = first.slice();
    cursor.fill(0);
    update();
  });
  panel.querySelector('.mx-grid').setAttribute('aria-label', 'Select three matrix rows');
  panel.querySelectorAll('button').forEach(button => { button.disabled = false; });
  panel.querySelectorAll('.mx-action').forEach(el => { el.hidden = false; });
})();
