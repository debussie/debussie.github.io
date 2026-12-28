(()=>{
 const root=document.getElementById('interactive');
 const envelope=root.dataset.slug.includes('polynomial');
 const tau=m=>{
  let sum=0;
  for(let i=1;i*i<=m;i++)if(m%i===0)sum+=(i*i===m?1:2);
  return sum;
 };
 root.innerHTML=`<figure class="demo">
 <div class="adjust"><label>Center n = <output></output><input type="range" min="12" max="200" value="${envelope?59:24}"></label>
 ${envelope?'<label>Quadratic multiplier A = <output></output><input type="range" min="1" max="18" value="5"></label>':''}</div>
 <div class="diagram"></div><div role="status" class="result"></div>
 <figcaption>${envelope?'For the ten nearest nonzero shifts h, compare the divisor count of n + h with A × h². Each bar shows the divisor count divided by h². Amber bars exceed the dashed line at A. This window is illustrative. The proposed theorem requires all admissible shifts simultaneously.':'The obstruction F(n) is the maximum of τ(n − k) − k over all integers 1 ≤ k < n. Here τ counts positive divisors. The plot shows the first ten shifts. The calculation below it uses the full finite range. This example does not settle Erdős problem 647.'}</figcaption></figure>`;
 const inputs=[...root.querySelectorAll('input')];
 function draw(){
   const [n,A]=inputs.map(s=>Number(s.value));
   inputs.forEach(input=>input.previousElementSibling.textContent=input.value);
   const vals=envelope?[-5,-4,-3,-2,-1,1,2,3,4,5].map(h=>[h,tau(n+h)/(h*h)]):Array.from({length:n-1},(_,i)=>[i+1,tau(n-i-1)-i-1]);
   const graph=vals.slice(0,10),best=vals.reduce((a,b)=>a[1]>=b[1]?a:b);
   const upper=Math.max(4,Math.ceil(best[1]),A||0),lower=envelope?0:Math.min(...graph.map(v=>v[1]),0);
   const y=v=>212-161*(v-lower)/(upper-lower);
   const width=Math.max(330,Math.min(680,root.clientWidth-30)),step=(width-57)/10;
   root.querySelector('.diagram').innerHTML=`<svg viewBox="0 0 ${width} 258" style="font:14px Helvetica Neue,Arial,sans-serif;fill:#385763" role="img" aria-label="${envelope?'Weighted divisor counts':'Obstruction by shift'}">
   <text x="0" y="20">${envelope?'τ(n + h) / h²':'τ(n − k) − k'}</text>
   ${[...new Set([lower,0,upper])].map(v=>`<path d="M35 ${y(v)}H${width-5}" stroke="#a3bcbc"/><text x="23" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}
   ${graph.map(([h,v],i)=>`<rect x="${37+(i+.2)*step}" y="${Math.min(y(0),y(v))}" width="${step*.6}" height="${Math.abs(y(0)-y(v))}" fill="${envelope?v>A?'#ba5615':'#007976':v===best[1]?'#006a67':'#84aab4'}"><title>${h} · ${+v.toFixed(3)}</title></rect>
   <text x="${37+(i+.5)*step}" y="235" text-anchor="middle">${h}</text>`).join('')}
   ${envelope?`<path d="M35 ${y(A)}H${width-5}" stroke="#853613" stroke-dasharray="5 4" stroke-width="2"/>`:''}
   <text x="${width/2}" y="255" text-anchor="middle">Shift ${envelope?'h':'k'}</text></svg>`;
   root.querySelector('.result').textContent=envelope?`${vals.filter(p=>p[1]<=A).length} of 10 shifts meet this bound. The largest ratio is ${+best[1].toFixed(3)} at h = ${best[0]}.`:
    `F(${n}) = ${best[1]}. At k = ${best[0]}, ${n-best[0]} has ${tau(n-best[0])} positive divisors.`;
 }
 inputs.forEach(el=>el.oninput=draw);
 draw();window.addEventListener('resize',draw);
})();
