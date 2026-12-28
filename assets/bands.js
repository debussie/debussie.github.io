(()=>{
 const root=document.getElementById('interactive');
 root.innerHTML=`<figure class="demo">
 <div class="adjust"><label>Shift for 2 and 3 <output style="float:right"></output><input aria-label="Shift for primes 2 and 3" type="range" min="1" max="49" value="5"></label>
 <label>Shift for 5 and 7 <output style="float:right"></output><input aria-label="Shift for primes 5 and 7" type="range" min="1" max="49" value="8"></label></div>
 <div class="result" role="status"></div>
 <div id="sieve" style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));margin-top:16px;gap:4px;font-size:clamp(12px,2vw,16px)"></div>
 <figcaption>In this example, the largest prime is 7. For each position k from 0 to 49, add the first shift and test for divisibility by 2 or 3. Add the second shift to the original k and test for divisibility by 5 or 7. The dark squares survive both tests. This finite example illustrates the rule in Part I and does not estimate the limiting constant.</figcaption></figure>`;
 const inputs=[...root.querySelectorAll('input')];
 function adjust(){
   const [a,b]=inputs.map(el=>Number(el.value));
   inputs.forEach(el=>el.previousElementSibling.textContent=el.value);
   let kept=0;
   const cell=Array.from({length:50},(_,k)=>{
     const excluded=[2,3,5,7].filter(p=>(k+(p<5?a:b))%p===0);
     if(!excluded.length)kept++;
     const label=excluded.length?'removed by '+excluded.join(' and '):'survives';
     return `<div title="${k} · ${label}" style="line-height:2.3;text-align:center;background:${excluded.length?'#f0f5f4;color:#546b72':'#006a67;color:white;font-weight:600'}">${k}<span class="sr"> ${label}</span></div>`;
   }).join('');
   root.querySelector('#sieve').innerHTML=cell;
   root.querySelector('.result').textContent=kept+' of 50 positions survive';
 }
 inputs.forEach(input=>input.oninput=adjust);adjust();
})();
