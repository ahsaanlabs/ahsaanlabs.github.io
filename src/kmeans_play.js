/* ================= Playground: place your own points and watch K-Means work. Everything stays in the browser. ================= */
const PG={pts:KM.pts.map(p=>({...p})),k:3,seed:0,tool:'add',fi:0,fixed:true};
const pgSeg=(id,items,cur)=>`<div class="seg2" id="${id}">${items.map(([v,l])=>`<button data-v="${v}" class="${String(v)===String(cur)?'on':''}">${l}</button>`).join('')}</div>`;
const PGB={x0:50,y0:14,w:520,h:500};
let PGF=[];
const pgName=()=>{let i=PG.pts.length+1;const used=new Set(PG.pts.map(p=>p.n));while(used.has('A'+i))i++;return 'A'+i;};
/* the starting centres: the lesson's own start while the lesson data is untouched, otherwise random distinct points */
function pgInit(n,k){
  if(PG.fixed&&n===KM.pts.length&&k===3)return KM.init.slice();
  const rnd=mulberry(PG.seed*7919+13),idx=[];while(idx.length<k){const i=Math.floor(rnd()*n);if(!idx.includes(i))idx.push(i);}return idx;}
function pgFrames(){
  const n=PG.pts.length,k=Math.max(1,Math.min(PG.k,n));if(!n)return[];
  const run=kmRun(PG.pts,pgInit(n,k)),its=run.its,fr=[{label:'Starting centres',cent:its[0].cent,a:null}];
  its.forEach((it,t)=>{fr.push({label:`Round ${t+1}: assign every point`,cent:it.cent,a:it.a,sse:it.sse,it,done:it.same});
    if(!it.same)fr.push({label:`Round ${t+1}: move the centres`,a:it.a,old:it.cent,cent:it.next,moves:it.cent.map((c,j)=>({from:c,to:it.next[j],col:CC(j).col})),sse:it.sse,it});});
  return fr;}
function pgBuild(){
  $('#playroot').innerHTML=`<div class="pg pgk"><div>
    <div class="pgcard"><h3>1 · Your points</h3><div class="pgrow"><span class="lbl">Click the map to</span>${pgSeg('pg-t',[['add','add a point'],['del','erase a point']],PG.tool)}</div>
      <div class="kmap"><svg id="pg-svg" viewBox="0 0 600 560" role="img" aria-label="Map of the points and the centres"></svg></div>
      <div class="note" id="pg-hint"></div></div>
  </div><div>
    <div class="pgcard"><h3>2 · Settings</h3>
      <div class="pgrow"><span class="lbl">K = <b id="pg-kv"></b></span><input type="range" id="pg-k" min="1" max="6" value="${PG.k}" aria-label="K, the number of groups"></div>
      <div class="pgrow"><button class="btn" id="pg-new">New random start</button><button class="btn" id="pg-ex">Reset example</button><button class="btn" id="pg-rnd">Random points</button><button class="btn" id="pg-clr">Clear all</button></div></div>
    <div class="pgcard"><h3>3 · Run it</h3>
      <div class="pgrow"><button class="btn" id="pg-prev">◀ Back</button><button class="btn pri" id="pg-next">Next ▶</button><button class="btn" id="pg-end">Run to the end</button><span class="cnt" id="pg-fc"></span></div>
      <div id="pg-info" aria-live="polite"></div></div>
    <div class="pgcard"><h3>4 · The centres</h3><div id="pg-cent" class="scrollx"></div></div>
  </div></div>`;
  const seg=(id,fn)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;fn(b.dataset.v);$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));pgRefresh();};
  seg('#pg-t',v=>{PG.tool=v;});
  $('#pg-k').oninput=e=>{PG.k=+e.target.value;PG.fixed=true;pgReset();};
  $('#pg-new').onclick=()=>{PG.seed++;PG.fixed=false;pgReset();};
  $('#pg-ex').onclick=()=>{PG.pts=KM.pts.map(p=>({...p}));PG.k=3;PG.fixed=true;pgReset();};
  $('#pg-clr').onclick=()=>{PG.pts=[];pgReset();};
  $('#pg-rnd').onclick=()=>{const rnd=mulberry(Date.now()%100000),cen=[[2.5,2.5],[8,3],[5,8.5]];PG.pts=[];
    for(let i=0;i<15;i++){const c=cen[i%3],x=Math.min(10.5,Math.max(.4,c[0]+(rnd()+rnd()+rnd()-1.5)*2.6)),y=Math.min(10.5,Math.max(.4,c[1]+(rnd()+rnd()+rnd()-1.5)*2.6));PG.pts.push({n:pgName(),x:+x.toFixed(1),y:+y.toFixed(1)});}
    PG.k=3;PG.fixed=false;PG.seed++;pgReset();};
  $('#pg-prev').onclick=()=>{PG.fi=Math.max(0,PG.fi-1);pgRefresh();};
  $('#pg-next').onclick=()=>{PG.fi=Math.min(PGF.length-1,PG.fi+1);pgRefresh();};
  $('#pg-end').onclick=()=>{PG.fi=PGF.length-1;pgRefresh();};
  $('#pg-svg').addEventListener('click',e=>{const s=$('#pg-svg'),pt=s.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=pt.matrixTransform(s.getScreenCTM().inverse()),
      x=(m.x-PGB.x0)/PGB.w*11,y=11-(m.y-PGB.y0)/PGB.h*11;if(x<0||x>11||y<0||y>11)return;
    if(PG.tool==='del'){let bi=-1,bd=.6;PG.pts.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;bi=i;}});if(bi>=0)PG.pts.splice(bi,1);}
    else if(PG.pts.length<KM.MAXPTS)PG.pts.push({n:pgName(),x:+Math.min(10.8,x).toFixed(1),y:+Math.min(10.8,y).toFixed(1)});
    PG.fixed=PG.fixed&&false;pgReset();});
  pgReset();}
function pgReset(){PG.fi=0;pgRefresh();}
function pgRefresh(){
  const n=PG.pts.length,kmax=Math.max(1,Math.min(KM.MAXK,n)),k=Math.min(PG.k,kmax);PG.k=k;
  $('#pg-k').max=kmax;$('#pg-k').value=k;$('#pg-kv').textContent=k;
  PGF=pgFrames();PG.fi=Math.min(PG.fi,Math.max(0,PGF.length-1));const f=PGF[PG.fi];
  $('#pg-hint').innerHTML=PG.tool==='del'?'Click close to a point to erase it.':`Click the map to add a point. ${n} point${n===1?'':'s'} so far (at most ${KM.MAXPTS}).`;
  if(!n){$('#pg-svg').innerHTML=kmPlot({pts:[],x0:PGB.x0,y0:PGB.y0,w:PGB.w,h:PGB.h});$('#pg-info').innerHTML='<div class="warn">Add at least one point.</div>';$('#pg-cent').innerHTML='';$('#pg-fc').textContent='';return;}
  $('#pg-svg').innerHTML=kmPlot({pts:PG.pts,a:f.a,cent:f.cent,old:f.old,moves:f.moves,x0:PGB.x0,y0:PGB.y0,w:PGB.w,h:PGB.h,pr:10});
  $('#pg-fc').textContent=`${PG.fi+1} / ${PGF.length}`;$('#pg-prev').disabled=PG.fi===0;$('#pg-next').disabled=PG.fi===PGF.length-1;
  const last=PG.fi===PGF.length-1;
  $('#pg-info').innerHTML=`<div class="kans" style="border-color:${TEAL};background:#F0FDFA;color:${TEAL}">${f.label}</div>`+
    (f.sse!=null?`<div class="note">Total error (SSE) = <b>${kmF(f.sse,2)}</b>${last&&f.done?' · <b>No point changed group, so K-Means has converged.</b>':''}</div>`:'<div class="note">Press <b>Next</b> to assign every point to its nearest centre.</div>')+
    (n<k?'':'');
  const rows=f.cent.map((c,j)=>{const m=f.a?PG.pts.filter((_,i)=>f.a[i]===j):[];return`<tr><td><b style="color:${CC(j).col}">${kmName(j)}</b></td><td>(${kmF(c.x,2)}, ${kmF(c.y,2)})</td><td>${f.a?m.length:'-'}</td><td>${f.a?esc(m.map(p=>p.n).join(', ')||'none'):'-'}</td></tr>`;}).join('');
  $('#pg-cent').innerHTML=`<table class="fac"><tr><th>Centre</th><th>Position</th><th>Points</th><th>Members</th></tr>${rows}</table>`+
    (f.it&&PG.fi>0?`<div class="note" style="margin-top:6px">Example distance: ${esc(PG.pts[0].n)} (${PG.pts[0].x}, ${PG.pts[0].y}) to ${kmName(0)} = √((${PG.pts[0].x}−${kmF(f.it.cent[0].x,2)})² + (${PG.pts[0].y}−${kmF(f.it.cent[0].y,2)})²) = ${kmF(f.it.d[0][0],3)}</div>`:'');}
