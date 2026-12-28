(()=>{
 const root=document.getElementById('interactive');
 root.innerHTML=`<figure class="demo"><div class="plot"><div class="diagram"></div>
 <div><div class="small">Measured flag pair</div>
 <div class="toggles" id="flags">${['00','01','10','11'].map(s=>'<button>'+s+'</button>').join('')}</div>
 <div class="small">Decoding stage</div>
 <div class="toggles" id="stages"><button>Input</button><button>Quarter-turn</button><button>Final Z</button></div>
 <div aria-live="polite" id="state"></div></div></div>
 <figcaption>Section 2 of the preprint gives the normalized data qubit on each branch of R₀. The diamond shows the stabilizer mixtures in the plane z = 0. After the conditional rotation and the final Z, all four branches reach the same point outside the diamond.</figcaption></figure>`;
 let flag=3,stage=0;
 function show(){
   const other=flag===3;
   const t=stage===2?Math.PI/3:other&&stage===0?5*Math.PI/6:4*Math.PI/3;
   const X=170+133*Math.cos(t),Y=170-133*Math.sin(t);
   const buttons=(id,value)=>root.querySelectorAll(id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===value));
   buttons('#flags',flag);buttons('#stages',stage);
   const xy=stage===2?'(½, √3/2)':other&&stage===0?'(−√3/2, ½)':'(−½, −√3/2)';
   const note=stage===0?'The two input flags determine the starting point.':stage===2?'Z flips both coordinates. Every flag now gives the same pure output.':other?'Flag 11 rotates the vector by 90° counterclockwise.':'The quarter-turn applies only to flag 11. This vector stays fixed.';
   root.querySelector('#state').innerHTML=`<output>(x, y) = ${xy}</output><p style="margin-top:8px">${note}</p>`;
   root.querySelector('.diagram').innerHTML=`<svg viewBox="0 0 340 340" role="img" aria-label="Bloch plane with vector at ${xy}">
    <circle cx="170" cy="170" r="133" stroke="#457b86" stroke-width="1.3" fill="#f2f8f8"/>
    <path d="M170 37L303 170 170 303 37 170Z" fill="#ccebe3" stroke="#007364" stroke-width="1.2"/>
    <path d="M16 170H324M170 16V324" stroke="#5b7e8c" stroke-dasharray="4 4"/>
    <g font-size="16" fill="#395b6b" text-anchor="middle"><text x="169" y="15">y</text><text x="326" y="161">x</text>
     <text x="171" y="208" font-size="13">Free states</text></g>
    <path d="M170 170L${X} ${Y}" stroke="#142d49" stroke-width="3"/>
    <circle r="4" cx="170" cy="170" fill="#142d49"/><circle cx="${X}" cy="${Y}" fill="#006a67" stroke="white" stroke-width="3" r="8"/>
   </svg>`;
 }
 root.querySelectorAll('#flags button').forEach((b,i)=>b.onclick=()=>{flag=i;show()});
 root.querySelectorAll('#stages button').forEach((b,i)=>b.onclick=()=>{stage=i;show()});
 show();
})();
