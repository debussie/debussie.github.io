(()=>{
 const root=document.getElementById('interactive'),points=[0,1,2,5,11,23];
 const selected=new Set(points);
 root.innerHTML=`<figure class="demo">
 <p>Choose a subset of these six points. Can you make every positive distance occur just once?</p>
 <div class="toggles" style="margin:18px 0">${points.map(p=>`<button data-val="${p}">${p}</button>`).join('')}<button id="all">Reset</button></div>
 <div class="diagram"></div><div class="result" role="status"></div><div class="small" id="pairs"></div>
 <figcaption>This six-point example illustrates the Sidon condition. Every four points in the full set give at least five different distances. Repeated distances appear in amber. The report’s 30-point construction is a separate calculation.</figcaption></figure>`;
 const buttons=[...root.querySelectorAll('[data-val]')];
 function draw(){
   buttons.forEach(b=>b.setAttribute('aria-pressed',selected.has(Number(b.dataset.val))));
   const pairs=[];
   for(const a of points)for(const b of points)if(b>a&&selected.has(a)&&selected.has(b))pairs.push([a,b,b-a]);
   const repeats=pairs.filter(([,,d])=>pairs.filter(p=>p[2]===d).length>1);
   const count=new Set(pairs.map(p=>p[2])).size;
   const x=i=>18+24*i;
   root.querySelector('.diagram').innerHTML=`<svg viewBox="0 0 588 225" role="img" aria-label="${selected.size} points with ${count} different distances">
    <path d="M18 186H570" stroke="#699397"/>
    ${pairs.map(([a,b,d])=>`<path d="M${x(a)} 186 Q${(x(a)+x(b))/2} ${186-68*Math.sqrt(d)} ${x(b)} 186" fill="none" stroke="${repeats.some(p=>p[2]===d)?'#b45309':'#047e7f'}" stroke-width="${repeats.some(p=>p[2]===d)?3:1.8}" />`).join('')}
    ${points.map(p=>`<circle cx="${x(p)}" cy="186" r="6.6" fill="${selected.has(p)?'#183749':'#cfd9dd'}"/><text x="${x(p)}" y="216" text-anchor="middle" font-size="17" fill="#183749">${p}</text>`).join('')}
   </svg>`;
   root.querySelector('.result').textContent=selected.size<2?'Select at least two points.':count+' distinct distances across '+pairs.length+' pairs'+(repeats.length?'':' · Sidon subset');
   root.querySelector('#pairs').textContent=repeats.length?'Repeated distances occur in '+repeats.map(([a,b])=>'{'+a+', '+b+'}').join(', ')+'.':'';
 }
 buttons.forEach(b=>b.onclick=()=>{const n=Number(b.dataset.val);if(selected.has(n))selected.delete(n);else selected.add(n);draw()});
 root.querySelector('#all').onclick=()=>{points.forEach(n=>selected.add(n));draw()};
 draw();
})();
