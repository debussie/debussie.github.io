(() => {
  'use strict';
  const root = document.querySelector('#interactive[data-slug="pauli-entropy-magic"]');
  if (!root) return;

  // Choi, doi:10.5281/zenodo.25722133, Theorems 1 and 3.
  // The second row of the finite-width table applies to all three sizes through 16/25.
  function width(n, a) {
    if (a <= 0.5) return 0;
    const d = 2 ** n, N = d * d - 1;
    const R = z => (1 + N * z ** (2 * a)) / (1 + N * z * z);
    let low = 0, high = 1;
    for (let k = 0; k < 80; k++) {
      const z = (low + high) / 2;
      if (a - (1 - a) * N * z * z > z ** (2 - 2 * a)) low = z;
      else high = z;
    }
    return Math.log2(R((low + high) / 2) / R(1 / (d + 1))) / (1 - a);
  }

  root.innerHTML = `
    <style>
      .pe-plot{color:#122f41;font:16px/1.5 "Helvetica Neue",Arial,sans-serif;margin:0;min-width:0}
      .pe-chart{padding:clamp(12px,3vw,26px);border:1px solid #c6dcd9;border-radius:10px;background:#fff}
      .pe-summary,.pe-size,.pe-order{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      .pe-summary{justify-content:space-between}
      .pe-size,.pe-order,.pe-value{font-size:14px;font-weight:500}
      .pe-value output{display:block;color:#006a67;font-size:clamp(24px,3.6vw,32px);font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:-.035em}
      .pe-choices{display:flex;gap:3px}
      .pe-size button{display:block;min-width:42px;height:39px;text-align:center;border-radius:5px;border:1px solid #c6dcd9;font:500 15px "Helvetica Neue",Arial,sans-serif;color:#125a58;background:white;cursor:pointer}
      .pe-size button:hover{background:#eef7f5}
      .pe-size button[aria-pressed=true]{background:#006a67;border-color:#006a67;color:white}
      .pe-plot :focus-visible{outline:2px solid #122f41;outline-offset:3px}
      .pe-canvas{display:block;width:100%;height:auto;margin:18px 0 5px;cursor:crosshair;touch-action:pan-y;user-select:none;overflow:visible}
      .pe-order{border-top:1px solid #d6e3e0;padding:14px 0 0;gap:6px 18px}
      .pe-order span{display:inline-block;min-width:8.7em;font-variant-numeric:tabular-nums}
      .pe-order input{display:block;flex:1 1 150px;appearance:auto;min-width:100px;height:32px;padding:0;margin:0;accent-color:#006a67;cursor:pointer}
      .pe-plot figcaption{margin-top:14px;display:block;font:normal 15px/1.55 "Helvetica Neue",Arial,sans-serif;color:#364e59}
      .pe-plot .pe-source{display:block;margin-top:8px;font-size:13px}
      .pe-source a{color:#006a67;text-decoration:underline;text-underline-offset:3px}
    </style>
    <figure class="pe-plot">
      <div class="pe-chart">
        <div class="pe-summary">
          <div class="pe-value">Certifying interval width
            <output id="pe-width" for="pe-input" aria-live="polite" aria-atomic="true"></output>
          </div>
          <div class="pe-size">Qubits
            <div class="pe-choices" role="group" aria-label="Number of qubits">
              <button type="button" data-n="4" aria-pressed="false">4</button>
              <button type="button" data-n="8" aria-pressed="false">8</button>
              <button type="button" data-n="16" aria-pressed="true">16</button>
            </div>
          </div>
        </div>
        <svg class="pe-canvas" role="img" aria-describedby="pe-caption"></svg>
        <label class="pe-order" for="pe-input">
          <span>Order α = <b id="pe-a"></b></span>
          <input id="pe-input" type="range" min="0.44" max="0.64" value="0.6" step="0.0005" aria-label="Rényi order α">
        </label>
      </div>
      <figcaption id="pe-caption">For a fixed Pauli frame, a purity-normalized stabilizer Rényi entropy can certify magic only if its value exceeds the maximum for stabilizer mixtures. The curve shows the width of this range in bits. It opens above order ½. Experimental precision is a separate question.
        <span class="pe-source">Numerical illustration of <a href="https://doi.org/10.5281/zenodo.25722133" target="_blank" rel="noopener noreferrer">Kenny Choi, Theorems 1 and 3</a>. Adapted under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</span>
      </figcaption>
    </figure>`;

  const get = selector => root.querySelector(selector);
  const svg = get('.pe-canvas'), slider = get('#pe-input');
  const options = root.querySelectorAll('.pe-size button');
  const left = 40;
  let n = 16, w, right, bottom, px, py;

  function mark() {
    const a = Number(slider.value), gap = width(n, a);
    const bits = (gap ? gap.toFixed(8) : '0') + ' bits';
    get('#pe-width').textContent = bits;
    get('#pe-a').textContent = a.toFixed(4).replace(/(\.\d\d)0+$/, '$1').replace(/(\.\d{3})0$/, '$1');
    slider.setAttribute('aria-valuetext', String(a) + ', width ' + bits);
    svg.setAttribute('aria-label', 'Certifying width versus Rényi order for ' + n +
      ' qubits. Zero through 0.5, rising to ' + width(n, 0.64).toFixed(5) +
      ' bits at 0.64. At order ' + a + ' the width is ' + bits + '.');
    get('.pe-marker').setAttribute('transform', 'translate(' + px(a) + ' ' + py(gap) + ')');
    get('.pe-guide').setAttribute('d', 'M' + left + ' ' + py(gap) + 'H' + px(a) + 'V' + bottom);
  }

  function plot() {
    w = Math.max(212, Math.round(svg.getBoundingClientRect().width));
    right = w - 17;
    bottom = Math.round(Math.min(280, Math.max(164, w * .32))) + 32;
    px = a => left + (right - left) * ((a - .44) / .2);
    py = b => bottom - (bottom - 32) * b / .16;
    const ticks = w < 370 ? [.44, .50, .57, .64] : [.44, .47, .50, .53, .56, .60, .64];
    const curve = Array.from({length:401}, (_,i) => {
      const a = (880 + i) / 2000;
      return px(a).toFixed(2) + ',' + py(width(n, a)).toFixed(2);
    }).join(' ');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + (bottom + 56));
    svg.innerHTML = `
      <defs><linearGradient id="pe-tint" x2="0" y2="1">
        <stop stop-color="#5cb5a9" stop-opacity=".38"/><stop offset="1" stop-color="#5cb5a9" stop-opacity=".10"/>
      </linearGradient></defs>
      <g fill="#415e67" font-size="12">
        ${[0,.04,.08,.12,.16].map(b => `
          <path d="M${left} ${py(b)}H${right}" stroke="#dbe7e7"/>
          <text x="${left-9}" y="${py(b)+4}" text-anchor="end">${b.toFixed(2)}</text>`).join('')}
        <text x="0" y="13">Bits</text>
        ${ticks.map(a => `<text x="${px(a)}" y="${bottom+22}" text-anchor="middle">${a.toFixed(2)}</text>`).join('')}
        <text x="${(left+right)/2}" y="${bottom+45}" text-anchor="middle">Rényi order α</text>
      </g>
      <path d="M${px(.50)} 23V${bottom}" stroke="#66838b" stroke-dasharray="4 4"/>
      <text x="${px(.50)}" y="13" text-anchor="middle" fill="#122f41" font-size="13">Threshold</text>
      <polygon points="${curve} ${right},${bottom}" fill="url(#pe-tint)"/>
      <polyline points="${curve}" fill="none" stroke="#006a67" stroke-width="2.75"/>
      <path class="pe-guide" stroke="#007c76" stroke-dasharray="3 4" fill="none"/>
      <g class="pe-marker"><circle r="10" fill="#006a67" fill-opacity=".13"/>
        <circle r="5.5" fill="#006a67" stroke="#fff" stroke-width="2"/></g>`;
    mark();
  }
  options.forEach(button => button.addEventListener('click', () => {
    n = Number(button.dataset.n);
    options.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    plot();
  }));
  function pick(event) {
    const rect = svg.getBoundingClientRect();
    const fraction = ((event.clientX - rect.left) * w / rect.width - left) / (right - left);
    slider.value = String((880 + Math.round(400 * Math.max(0, Math.min(1, fraction)))) / 2000);
    mark();
  }
  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    svg.setPointerCapture(event.pointerId);
    pick(event);
  });
  svg.addEventListener('pointermove', event => {
    if (svg.hasPointerCapture(event.pointerId)) pick(event);
  });
  slider.addEventListener('input', mark);
  plot();
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (Math.max(212, Math.round(svg.getBoundingClientRect().width)) !== w) plot();
    }).observe(svg.parentElement);
  } else window.addEventListener('resize', plot);
})();
