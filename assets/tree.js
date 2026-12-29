(()=>{
// All illustrations are generated locally. No image or font requests.
const seq = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const TAU = Math.PI * 2;
const f = n => +n.toFixed(2);
const coords = (x,y) => f(x)+','+f(y);
const vector = (w,h,inside,alt='') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${alt ? 'role="img" aria-label="'+alt+'"' : 'aria-hidden="true"'}>${inside}</svg>`;
const randomFrom = start => () => ((start = Math.imul(start,1664525)+1013904223 >>>0)/4294967296);
// An exact tree on a small illustrative uniform sample, using Prim's algorithm.
function sampleTree(seed, count=128){
  const rand=randomFrom(seed);
  const points=Array.from({length:count},()=>[rand()-.5,rand()-.5,rand()-.5]);
  const edges=[], added=new Set(), cost=points.map(()=>Infinity), parent=[];
  cost[0]=0;
  for(let i=0;i<count;i++){
    let u=-1;
    for(let j=0;j<count;j++) if(!added.has(j) && (u<0 || cost[j]<cost[u])) u=j;
    added.add(u);
    if(i) edges.push([u,parent[u]]);
    for(let j=0;j<count;j++) if(!added.has(j)){
      const d=points[j].reduce((acc,v,k)=>acc+(v-points[u][k])**2,0);
      if(d<cost[j]){cost[j]=d;parent[j]=u;}
    }
  }
  return {points,edges};
}
function treeGraphic(tree,angle=.665,tilt=.42){
  const {points,edges}=tree;
  const project = ([x,y,z])=>{
    const X=x*Math.cos(angle)-z*Math.sin(angle), Z=z*Math.cos(angle)+x*Math.sin(angle);
    const depth=Z*Math.cos(tilt)-y*Math.sin(tilt), k=318/(1-.16*depth);
    return [307+k*X,258+k*(y*Math.cos(tilt)+Z*Math.sin(tilt)),depth];
  };
  const trace=([x,y],[a,b])=>`M${coords(x,y)}L${coords(a,b)}`;
  const grid=(delta)=>{
    let d='';
    for(let i=0;i<3;i++){
      const edge=(a,b)=>{let p=[a,b];p.splice(i,0,-.5);const q=p.slice();q[i]=.5;return trace(project(p),project(q));};
      if(delta) for(let j=1;j<10;j++) d+=edge(j/10-.5,-.5)+edge(-.5,j/10-.5);
      else for(const a of [-.5,.5]) for(const b of [-.5,.5]) d+=edge(a,b);
    }
    return d;
  }
  const p=points.map(project);
  const lines=edges.map(([i,j])=>{
    const z=(p[i][2]+p[j][2])/2;
    return `<path d="${trace(p[i],p[j])}" stroke="${z>.18?'#8bffdf':z<-.14?'#67abff':'#75e2fc'}" stroke-width="${f(1.85+z)}" opacity="${f(.85+.18*z)}"/>`;
  }).join('');
  const nodes=p.sort((a,b)=>a[2]-b[2]).map(([x,y,z])=>{
    const r=3.35+z*2.4;
    return `<g transform="translate(${f(x)} ${f(y)})"><circle r="${f(r*4.7)}" fill="url(#halo)"/><circle r="${f(r)}" fill="${z>.18?'#adffe4':z<-.14?'#8fc2ff':'#acfbff'}"/><circle r="${f(r*.56)}" fill="white"/></g>`
  }).join('');
  return vector(614,539,`<defs>
    <radialGradient id="halo"><stop stop-color="#4ceeff" stop-opacity=".58"/><stop offset="1" stop-color="#17aefa" stop-opacity="0"/></radialGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <path d="${grid(true)}" stroke="#7eb4df" stroke-width=".55" opacity=".23"/>
    <path d="${grid(false)}" stroke="#8bbde6" stroke-width="1.05" opacity=".58"/>
    <g id="treeLines">${lines}</g><use href="#treeLines" filter="url(#blur)" opacity=".65"/>${nodes}`,
    'An illustrative Euclidean minimum spanning tree connecting '+points.length+' points in the unit cube.');
}
const initialSeed=831;
function stats(tree){
 const length=tree.edges.reduce((sum,[a,b])=>sum+Math.hypot(...tree.points[a].map((x,i)=>x-tree.points[b][i])),0);
 return `${tree.points.length} points · ${tree.edges.length} edges · length ${length.toFixed(4)}`;
}
if(typeof document==='undefined'){
 module.exports=()=>{
   const first=sampleTree(initialSeed);
   return `<figure class="demo" style="padding:0;overflow:hidden">
<div style="background:radial-gradient(ellipse,#102c49,#080f1c 80%);color:#e7faff;padding:14px 4% 21px">
<div id="tree" style="max-width:530px;margin:auto;touch-action:pan-y;user-select:none;outline-offset:0">${treeGraphic(first)}</div>
<div style="text-align:center;font-size:14px;letter-spacing:.02em;color:#cadcef" id="counts" aria-live="polite">${stats(first)}</div></div>
<div style="padding:20px 4% 22px"><div class="toggles" hidden>
<label for="points">Sample size</label>
<select id="points"><option>32</option><option>64</option><option selected>128</option><option>256</option></select>
<button id="resample">Resample</button><button id="rotate">Rotate</button></div>
<figcaption><span class="js-hint" hidden>Drag to rotate the cube, or use the left and right arrow keys. </span>Each sample uses Prim’s algorithm to connect points in the unit cube. The length is the sum of the three-dimensional edge lengths in units of the cube’s side. A finite sample illustrates the construction and cannot establish the limiting bound.</figcaption></div></figure>`;
 };
 return;
}
const root=document.getElementById('interactive');
if(!root)return;
root.querySelectorAll('[hidden]').forEach(n=>n.hidden=false);
const el=root.querySelector('#tree'),size=root.querySelector('select');
let angle=.665,seed=initialSeed,tree=sampleTree(initialSeed),pos,frame;
el.tabIndex=0;
el.style.cursor='grab';
el.setAttribute('role','group');
el.setAttribute('aria-label','Rotate the tree by dragging or using the left and right arrow keys');
function draw(){el.innerHTML=treeGraphic(tree,angle)}
function update(){
 tree=sampleTree(seed,Number(size.value));
 root.querySelector('#counts').textContent=stats(tree);
 draw();
}
function rotate(delta){angle+=delta;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
root.querySelector('#resample').onclick=()=>{seed++;update()};
root.querySelector('#rotate').onclick=()=>rotate(.35);
size.onchange=update;
el.onpointerdown=e=>{pos=e.clientX;el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{if(pos!==undefined){rotate((e.clientX-pos)*.012);pos=e.clientX}};
el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{pos=undefined};
el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.15:.15)}};
if(Number(size.value)!==tree.points.length)update();
})();
