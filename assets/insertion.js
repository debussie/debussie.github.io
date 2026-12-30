// Shared by the static renderer and the interactive page. The source matrix never changes.
(function(){
  const range = n => Array.from({length:n}, (_,i)=>i+1);
  const rows = range(16), cols = range(19);
  const initial = [10,10];
  function inspect(data,r,c) {
    const one = (i,j)=>data[i-1][j-1]==='1';
    if(one(r,c)) throw new Error('Choose a zero');
    const possible = rows.filter(i=>one(i,c));
    let count=0, best=-1, example;
    // In the original matrix, three rows have at most two common ones.
    // Each pair of partners at c therefore completes at most one square.
    for(let i=0;i<possible.length;i++) for(let j=i+1;j<possible.length;j++){
      const rr=[r,possible[i],possible[j]].sort((a,b)=>a-b);
      const old=cols.filter(k=>rr.every(h=>one(h,k)));
      if(old.length>2) throw new Error('Original matrix contains a forbidden square');
      if(old.length!==2)continue;
      const cc=[...old,c].sort((a,b)=>a-b);
      count++;
      // Prefer well-separated lines. At the opening position center the new entry.
      const spread = t=>Math.min(t[1]-t[0],t[2]-t[1]);
      const rank=spread(rr)*spread(cc)+(rr[1]===r && cc[1]===c?50:0);
      if(rank>best){best=rank; example={rr,cc};}
    }
    if(!example)throw new Error('No square for this insertion');
    return {...example,r,c,count};
  }
  function cellInfo(s,r,c){
    const hit=s.rr.includes(r)&&s.cc.includes(c);
    const added=r===s.r && c===s.c;
    return {hit,added};
  }
  if(typeof module!=='undefined' && module.exports){
    module.exports={inspect,initial,rows,cols,cellInfo};
    return;
  }

  const panel=document.querySelector('.z-nine');
  if(!panel)return;
  const get=x=>panel.querySelector(x);
  const board=get('.z-board');
  const cells=Array.from(board.querySelectorAll('.z-cell'));
  const data=rows.map(i=>cells.filter(x=>+x.dataset.r===i).map(x=>x.dataset.bit).join(''));
  const empty=cells.filter(x=>x.dataset.bit==='0');
  const pos=x=>[+x.dataset.r,+x.dataset.c];
  const start=empty.findIndex(x=>+x.dataset.r===initial[0]&&+x.dataset.c===initial[1]);
  let current=start;
  function mark(cell,s,r,c) {
    const {hit,added}=cellInfo(s,r,c);
    cell.classList.toggle('z-hit',hit);
    cell.classList.toggle('z-added',added);
    const id=added?'plus':hit?'hit':data[r-1][c-1]==='1'?'one':'zero';
    cell.querySelector('use').setAttribute('href','#z-'+id);
  }
  function choose(i){
    current=(i+empty.length)%empty.length;
    const s=inspect(data,...pos(empty[current]));
    for(const x of cells) mark(x,s,...pos(x));
    for(const k of ['rr','cc']){
      const list=s[k];
      for(const label of board.querySelectorAll('[data-axis="'+k+'"]')){
        label.classList.toggle('z-on',list.includes(+label.dataset.value));
      }
      panel.querySelectorAll('.z-mini [data-axis="'+k+'"]').forEach((label,i)=>{
        label.textContent=list[i];
      });
    }
    panel.querySelectorAll('.z-mini .z-cell').forEach((cell,i)=>{
      const r=s.rr[Math.floor(i/3)], c=s.cc[i%3];
      Object.assign(cell.dataset,{r,c,bit:data[r-1][c-1]});
      mark(cell,s,r,c);
    });
    get('.z-pos').textContent='Row '+s.r+' · Column '+s.c;
    get('.z-total').textContent=s.count;
    get('.z-axes').textContent='Rows '+s.rr.join(', ')+' and columns '+s.cc.join(', ')+'.';
    get('.z-home').disabled=current===start;
  }
  board.addEventListener('click',e=>{
    const n=empty.indexOf(e.target.closest('.z-cell'));
    if(n>=0)choose(n);
  });
  get('.z-next').addEventListener('click',()=>choose(current+59)); // coprime to 162
  get('.z-home').addEventListener('click',()=>{choose(start);get('.z-next').focus({preventScroll:true});});
  board.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!d)return;
    e.preventDefault();
    const vertical=e.key==='ArrowUp'||e.key==='ArrowDown';
    const same=vertical?'c':'r';
    const line=empty.filter(el=>el.dataset[same]===empty[current].dataset[same]);
    choose(empty.indexOf(line[(line.indexOf(empty[current])+d+line.length)%line.length]));
  });
  board.setAttribute('tabindex','0');
  board.setAttribute('aria-describedby','z-guide z-details');
  board.setAttribute('aria-label','16 by 19 matrix. Use the arrow keys to move to another zero in the same row or column.');
  panel.classList.add('z-ready');
  panel.querySelectorAll('.z-action').forEach(el=>el.hidden=false);
})();
