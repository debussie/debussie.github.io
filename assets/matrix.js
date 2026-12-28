(() => {
  'use strict';
  const panel = document.querySelector('#interactive');
  if (!panel) return;
  // Published matrices in their original row and column order. Credits below.
  const examples = {
    'zarankiewicz-14-19': {
      data: [
        '0100001101010100111', '0111010001110010001', '0001101011001010101',
        '1011010110011001111', '0101100000011110010', '1010001100101110001',
        '1010101001010011010', '0100000111101011010', '0111101100100001100',
        '0010110001101100110', '1001100111110100000', '0000011010110111100',
        '1101011001001101000', '1100111010100000011'
      ],
      credit: '<a href="https://doi.org/10.5281/zenodo.23637633">Oleg Fedorenko’s 14 × 19 witness</a>, reproduced in <a href="https://doi.org/10.5281/zenodo.24666330">Kenny Choi’s appendix</a>'
    },
    'zarankiewicz-16-17': {
      data: [
        '11111111000000001', '00000000111111111', '10101010010101011', '01010101101010101',
        '11001100001100110', '00110011110011000', '10011001011001100', '01100110100110010',
        '11110000000011110', '00001111111100000', '10100101010110100', '01011010101001010',
        '11000011001111000', '00111100110000110', '10010110011010010', '01101001100101100'
      ],
      credit: '<a href="https://doi.org/10.5281/zenodo.24627356">Kenny Choi’s Walsh construction</a>'
    }
  };
  if (!Object.hasOwn(examples, panel.dataset.slug)) return;
  const {data, credit} = examples[panel.dataset.slug];
  const cols = Array.from(data[0], (_, i) => i);
  const rowIds = data.map((_, i) => i);
  const shared = rows => cols.filter(j => rows.every(i => data[i][j] === '1'));
  const groups = [[], [], []];
  for (let i = 0; i < data.length; i++) {
    for (let j = i + 1; j < data.length; j++) {
      for (let k = j + 1; k < data.length; k++) {
        const triple = [i, j, k];
        groups[shared(triple).length].push(triple);
      }
    }
  }
  const n = groups.reduce((sum, g) => sum + g.length, 0);
  const amount = data.join('').split('1').length - 1;
  const numbers = indices => indices.map(i => i + 1).join(', ');
  const first = [2, 5, 11];
  let picked = first.slice();
  const cursor = [0, 0, 0];
  panel.innerHTML = `
    <style>
      #interactive .mx {container-type:inline-size; color:#122f41; text-align:left; margin:0; padding:0}
      #interactive .mx * {box-sizing:border-box}
      #interactive .mx p {font:inherit; margin:0}
      #interactive .mx button {font:inherit; cursor:pointer; color:#005d59; background:none; border:0; padding:0; margin:0; border-radius:4px}
      #interactive .mx button:focus-visible {outline:2px solid #b95a1d; outline-offset:2px; position:relative; z-index:1}
      #interactive .mx-pane {display:grid; grid-template-columns:minmax(0,1.8fr) minmax(202px,1fr); gap:clamp(16px,3cqw,30px); align-items:center; background:#eef7f5; padding:clamp(12px,3cqw,28px); border-radius:6px}
      #interactive .mx-grid {min-width:0; display:grid; gap:2px; background:#fff; padding:clamp(4px,1.1cqw,12px); border:1px solid #c8dfd9; border-radius:5px; font-family:Menlo,Consolas,monospace; font-size:clamp(10px,1.6cqw,12px)}
      #interactive .mx-grid .mx-line {width:100%; display:grid; grid-template-columns:1.6em repeat(${cols.length},minmax(0,1fr)); align-items:center; justify-items:center; min-height:25px; line-height:1; padding:0 3px; gap:0}
      #interactive .mx-grid .mx-label {color:#456365; min-height:19px}
      #interactive .mx-grid .mx-line span {display:grid; place-items:center; height:100%; width:100%}
      #interactive .mx-grid .mx-line b {font-weight:500}
      #interactive .mx-line i {display:block; width:32%; max-width:6px; aspect-ratio:1; background:#d5e4e3; border-radius:50%}
      #interactive .mx-line .mx-one {background:#36767a; border-radius:2px; width:69%; max-width:15px}
      #interactive .mx-grid button:hover {background:#e0f0ed}
      #interactive .mx-grid button[aria-pressed=true] {background:#006a67; color:white}
      #interactive .mx-grid button[aria-pressed=true]:hover {background:#0a494f}
      #interactive .mx-grid button[aria-pressed=true] i {background:#66a6a1}
      #interactive .mx-grid button[aria-pressed=true] .mx-one {background:white}
      #interactive .mx-grid .mx-line span.mx-match {background:#fae7b7; color:#653605; font-weight:700}
      #interactive .mx-grid button[aria-pressed=true] .mx-match .mx-one {background:#653605; border-radius:50%; box-shadow:0 0 0 1px #fae7b7}
      #interactive .mx-side {font-size:15px; line-height:1.45; min-width:0}
      #interactive .mx-side strong {display:block; font:normal clamp(23px,3.8cqw,30px)/1.15 Georgia,serif; letter-spacing:-.025em; margin-bottom:8px}
      #interactive .mx-side .mx-result {font-size:14px; color:#39575b; margin-bottom:16px}
      #interactive .mx-side .mx-reset {font-size:14px; font-weight:500; text-decoration:underline; text-underline-offset:3px; min-height:36px}
      #interactive .mx-side .mx-labels {display:flex; justify-content:space-between; gap:10px; font-weight:500; font-size:13px; margin:18px 0 4px; padding-top:15px; border-top:1px solid #c3dad6; color:#365759}
      #interactive .mx-side .mx-count {display:grid; width:100%; min-height:37px; align-items:center; grid-template-columns:2em 1fr 3em; font-variant-numeric:tabular-nums; font-size:14px}
      #interactive .mx-count:hover {background:#d7ebe6}
      #interactive .mx-count b {display:block; background:#ccdedb; border-radius:2px}
      #interactive .mx-count i {display:block; min-width:2px; height:8px; background:#006a67; border-radius:2px}
      #interactive .mx-count span:last-child {text-align:right}
      #interactive .mx-side .mx-tip {font-size:13px; line-height:1.45; color:#415e60; margin-top:5px}
      #interactive .mx figcaption {display:block; color:#425563; margin-top:14px; font-size:14px; line-height:1.55}
      #interactive .mx figcaption a {color:#006a67; text-decoration:underline; text-underline-offset:3px}
      @container (max-width:630px) {
        #interactive .mx-pane {grid-template-columns:1fr; gap:16px}
        #interactive .mx-grid .mx-line {min-height:28px}
        #interactive .mx-side {display:grid; grid-template-columns:1fr auto; align-items:start; gap:4px 8px}
        #interactive .mx-side > * {grid-column:1/-1}
        #interactive .mx-side .mx-result {grid-column:1; margin:0 0 6px}
        #interactive .mx-side .mx-reset {grid-column:2; grid-row:1; min-height:30px}
        #interactive .mx-side .mx-labels {margin:8px 0 0; padding-top:10px}
      }
      @container (max-width:340px) {
        #interactive .mx-pane {padding:7px}
        #interactive .mx-grid {font-size:9px}
      }
    </style>
    <figure class="mx" aria-label="Interactive ${data.length} by ${cols.length} binary matrix">
      <div class="mx-pane">
        <div class="mx-grid" role="group" aria-label="Select three matrix rows" aria-describedby="mx-help">
          <div class="mx-line mx-label" aria-hidden="true"><b></b>${cols.map(j => `<span>${j+1}</span>`).join('')}</div>
          ${rowIds.map(i => `<button type="button" class="mx-line" aria-label="Row ${i+1}. Ones in columns ${numbers(shared([i]))}">
            <b>${i+1}</b>${cols.map(j => `<span><i class="${data[i][j]==='1' ? 'mx-one' : ''}"></i></span>`).join('')}
          </button>`).join('')}
        </div>
        <div class="mx-side">
          <div class="mx-result" role="status" aria-atomic="true"></div>
          <p id="mx-help">Choose three rows. A new selection replaces the oldest row. Squares mark ones. Gold marks columns where all three entries are one.</p>
          <button type="button" class="mx-reset">Reset</button>
          <div class="mx-labels"><span>Shared columns</span><span>Row triples</span></div>
          ${groups.map((g, i) => `<button type="button" class="mx-count" aria-label="${g.length} triples share ${i} ${i===1?'column':'columns'}. Show an example">
            <span>${i}</span><b><i style="width:${g.length*100/n}%"></i></b><span>${g.length}</span></button>`).join('')}
          <p class="mx-tip">Choose a bar to try an example.</p>
        </div>
      </div>
      <figcaption>This matrix contains ${amount} ones. None of its ${n} row triples shares three columns of ones, so no all-one 3 × 3 submatrix occurs. This checks the lower bound. The paper addresses the upper bound.<br>
        Interactive rendering of ${credit} (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). The entries are unchanged.</figcaption>
    </figure>`;
  const buttons = panel.querySelectorAll('.mx-grid button');
  const lines = [...panel.querySelectorAll('.mx-line')].map(line => [...line.querySelectorAll('span')]);
  const result = panel.querySelector('.mx-result');
  function update() {
    const common = picked.length === 3 ? shared(picked) : [];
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
  panel.querySelectorAll('.mx-count').forEach((button,i) => button.addEventListener('click', () => {
    const g = groups[i];
    const next = () => g[cursor[i]++ % g.length].slice();
    const previous = picked.slice().sort((a,b) => a-b).join();
    picked = next();
    if (picked.join() === previous) picked = next();
    update();
  }));
  panel.querySelector('.mx-reset').addEventListener('click', () => {
    picked = first.slice();
    cursor.fill(0);
    update();
  });
  update();
})();
