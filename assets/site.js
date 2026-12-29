(() => {
 'use strict';
 const get=(s,root=document)=>root.querySelector(s);
 // Bookmarks from before About moved off the publications page.
 if(get('.home')){
   const oldAbout=()=>{if(location.hash==='#about')location.replace('about.html')};
   if(location.hash==='#about')return oldAbout();
   window.addEventListener('hashchange',oldAbout);
 }
 function bindCopy(root){
   const btn=get('.copy',root), box=get('pre',root), message=get('[role="status"]',root);
   btn.hidden=false;
   btn.onclick=async()=>{
     try{
       await navigator.clipboard.writeText(box.textContent);
       message.textContent='Copied';
     }catch{
       const details=get('details',root);
       if(details)details.open=true;
       const range=document.createRange();
       range.selectNodeContents(box);
       getSelection().removeAllRanges();getSelection().addRange(range);
       message.textContent='Selected. Press ⌘C or Ctrl+C.';
     }
   };
 }
 if(get('#cite')){
   bindCopy(get('#cite'));return;
 }
 const modal=get('#cite-dialog'),inside=get('#citation-body');
 modal.addEventListener('click',e=>{
   if(e.target!==modal)return;
   const r=modal.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
 });
 document.querySelectorAll('a[data-cite]').forEach(a=>{
   a.addEventListener('click',ev=>{
     if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||!modal.showModal)return;
     ev.preventDefault();
     inside.replaceChildren(document.getElementById('reference-'+a.dataset.cite).content.cloneNode(true));
     const pre=get('pre',inside),bib=pre.textContent,plain=get('.apa',inside);
     const choices=inside.querySelectorAll('.formats button');
     choices.forEach((b,i)=>b.onclick=()=>{
       choices.forEach(opt=>opt.setAttribute('aria-pressed',opt===b));
       pre.textContent=i?plain.textContent:bib;
       plain.hidden=!!i;
       get('.copy',inside).lastChild.textContent=i?'Copy text':'Copy BibTeX';
       get('[role="status"]',inside).textContent='';
     });
     bindCopy(inside);modal.showModal();modal.scrollTop=0;get('h2',inside).focus();
   });
 });
 const list=get('#list'),rows=[...list.children],q=get('#q'),sort=get('#sort');
 const fields=[...document.querySelectorAll('button[data-field]')];
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[‐‑–—]/g,'-');
 const corpus=rows.map(r=>norm([r.dataset.extra,r.dataset.title,r.dataset.field,r.dataset.kind,r.dataset.date,get('p',r).textContent].join(' ')));
 const params=new URLSearchParams(location.search);
 let field=fields.some(b=>b.dataset.field===params.get('field'))?params.get('field'):'';
 q.value=params.get('q')||'';
 if(['oldest','title'].includes(params.get('sort')))sort.value=params.get('sort');
 function apply(update=true){
   const words=norm(q.value.trim()).split(/\s+/);
   let n=0;
   rows.forEach((row,i)=>{
     row.hidden=!!(field&&field!==row.dataset.field)||!words.every(w=>corpus[i].includes(w));
     if(!row.hidden)n++;
   });
   const order=sort.value;
   const sorted=rows.slice().sort((a,b)=>order==='title'?a.dataset.title.localeCompare(b.dataset.title,'en'):(order==='oldest'?1:-1)*a.dataset.date.localeCompare(b.dataset.date));
   sorted.forEach(row=>list.append(row));
   fields.forEach(b=>b.setAttribute('aria-pressed',b.dataset.field===field));
   get('#empty').hidden=n!==0;
   get('#count').textContent=n;
   if(update && /^https?:$/.test(location.protocol)){
     const url=new URL(location.href);
     for(const [k,v] of Object.entries({field,q:q.value.trim(),sort:order==='newest'?'':order})) {
       if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
     }
     history.replaceState(null,'',url);
   }
 }
 fields.forEach(b=>b.onclick=()=>{field=b.dataset.field;apply()});
 q.oninput=()=>apply();sort.onchange=()=>apply();
 get('#reset').onclick=()=>{q.value=field='';sort.value='newest';apply();q.focus()};
 get('.fields').hidden=get('.tools').hidden=false;
 apply(false);
 window.addEventListener('pageshow',ev=>{if(ev.persisted)apply(false)});
})();
