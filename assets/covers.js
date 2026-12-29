(()=>{
 const root=document.getElementById('interactive');
 // Theorem 4. The expressions apply only to positive integer budgets.
 const optima=k=>k===0?[0,0,0,0]:[
   Math.min(99,23+25*k,67+4*k,85+k),
   Math.min(100,22+16*k,43+8*k,47+7*k,78+2*k,87+k),
   69,
   Math.min(92,8+16*k,29+7*k,43+4*k,50+3*k,61+2*k,74+k)
 ];
 const labels=['Normal','Hard','Extra hard','Order five'];
 root.innerHTML=`<figure class="demo cover-demo">
   <p id="cover-rule">Choose how many tables to use. Each can have up to four elements. Each bar shows how many of the 100 false implications in one SAIR Stage 1 file the best library can refute.</p>
   <div class="cover-label"><label for="cover-budget">Table budget</label><output for="cover-budget" id="cover-n"></output></div>
   <input type="range" id="cover-budget" min="0" max="18" step="1" value="1" aria-describedby="cover-rule">
   <div class="cover-ticks" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span></div>
   <div aria-live="polite" aria-atomic="true">
    <div class="cover-rows">${labels.map(name=>`<div class="cover-row">
     <span>${name}</span><span class="cover-track" aria-hidden="true"><i></i></span>
     <b data-cover-score></b><span class="sr"> out of 100</span>
    </div>`).join('')}</div>
    <p class="result"></p>
   </div>
   <figcaption>Each file and budget gets its own best library. The labels were visible during optimization. “Order five” describes the laws. See Theorem 4 for the exact bounds.</figcaption>
 </figure>`;
 const slider=root.querySelector('input');
 const rows=[...root.querySelectorAll('.cover-row')];
 function render(){
  const k=Number(slider.value), counts=optima(k);
  const amount=k+(k===1?' table':' tables');
  root.querySelector('output').textContent=amount;
  slider.setAttribute('aria-valuetext',amount);
  rows.forEach((row,i)=>{
   row.querySelector('[data-cover-score]').textContent=counts[i];
   row.querySelector('i').style.width=counts[i]+'%';
  });
  root.querySelector('.result').textContent=
   k===0?'Without a table, the library gives no counterexamples.':
   k===1?'One table reaches the limit on Extra hard. The other 31 implications each need at least nine elements.':
   k===2?'A second table brings Normal to 73, four more than Extra hard.':
   k===7?'Normal and Hard draw level at 92. Extra hard stays at 69.':
   k<7?`Normal still leads Hard by ${counts[0]-counts[1]} claims. Extra hard stays at 69.`:
   k===8?'Hard overtakes Normal for the first time, 94 to 93.':
   k<13?`Hard reaches ${counts[1]} claims. It takes 13 tables to cover all 100.`:
   k===13?'Hard reaches all 100 claims. One more table will bring Normal to its limit of 99.':
   k<18?'Only Order five can still improve. It takes 18 tables to reach 92.':
   'All four files have reached their limits. Adding more tables of these sizes cannot improve the counts.';
 }
 slider.addEventListener('input',render);
 render();
})();
