/* ================= Playground: place your own points. Everything stays in the browser. ================= */
const PD=KN.D1,PG={pts:PD.pts.map(p=>({...p})),q:{...PD.q},tool:'F',k:3,m:'euc',w:false,bound:true,next:0};
const pgSeg=(id,items,cur)=>`<div class="seg2" id="${id}">${items.map(([v,l])=>`<button data-v="${v}" class="${String(v)===String(cur)?'on':''}">${l}</button>`).join('')}</div>`;
const pgName=()=>{let i=PG.pts.length;const used=new Set(PG.pts.map(p=>p.n));while(used.has(i<26?knLetter(i):'P'+(i+1)))i++;return i<26?knLetter(i):'P'+(i+1);};
function pgBuild(){
  $('#playroot').innerHTML=`<div class="pg pgk"><div>
    <div class="pgcard"><h3>1 · Place points</h3><div class="pgrow"><span class="lbl">Click the map to</span>${pgSeg('pg-t',[['F','add a fruit'],['V','add a vegetable'],['Q','move the ?'],['X','erase a point']],PG.tool)}</div>
      <div class="kmap"><svg id="pg-svg" viewBox="0 0 600 560" role="img" aria-label="Map of the training points and the query point"></svg></div>
      <div class="note" id="pg-hint"></div></div>
  </div><div>
    <div class="pgcard"><h3>2 · Settings</h3>
      <div class="pgrow"><span class="lbl">K = <b id="pg-kv"></b></span><input type="range" id="pg-k" min="1" max="15" value="${PG.k}" aria-label="K, the number of neighbours"></div>
      <div class="pgrow"><span class="lbl">Distance</span>${pgSeg('pg-m',[['euc','Euclidean'],['man','Manhattan']],PG.m)}<label class="chk"><input type="checkbox" id="pg-w"> weighted vote (1 / distance)</label><label class="chk"><input type="checkbox" id="pg-b" checked> show the decision regions</label></div>
      <div class="pgrow"><button class="btn" id="pg-ex">Reset example</button><button class="btn" id="pg-rnd">Random points</button><button class="btn" id="pg-clr">Clear all</button></div></div>
    <div class="pgcard"><h3>3 · Answer</h3><div id="pg-res" aria-live="polite"></div></div>
    <div class="pgcard"><h3>4 · The K nearest points</h3><div id="pg-nb" class="scrollx"></div></div>
  </div></div>`;
  const rd=()=>{PG.k=+$('#pg-k').value;PG.w=$('#pg-w').checked;PG.bound=$('#pg-b').checked;pgRefresh();};
  $('#pg-k').oninput=rd;$('#pg-w').onchange=rd;$('#pg-b').onchange=rd;
  const seg=(id,fn)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;fn(b.dataset.v);$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));pgRefresh();};
  seg('#pg-t',v=>{PG.tool=v;});seg('#pg-m',v=>{PG.m=v;});
  $('#pg-ex').onclick=()=>{PG.pts=PD.pts.map(p=>({...p}));PG.q={...PD.q};pgRefresh();};
  $('#pg-clr').onclick=()=>{PG.pts=[];pgRefresh();};
  $('#pg-rnd').onclick=()=>{const rnd=mulberry(Date.now()%100000),cs=['F','V'],out=[];
    /* two loose clusters, so the result is easy to read */
    const cen={F:[7,7],V:[3,3]};PG.pts=[];
    for(let i=0;i<14;i++){const c=cs[i%2],x=Math.min(9.8,Math.max(.2,cen[c][0]+(rnd()+rnd()+rnd()-1.5)*3.2)),y=Math.min(9.8,Math.max(.2,cen[c][1]+(rnd()+rnd()+rnd()-1.5)*3.2));PG.pts.push({n:pgName(),x:+x.toFixed(1),y:+y.toFixed(1),c});}
    PG.q={x:5,y:5};pgRefresh();};
  $('#pg-svg').addEventListener('click',e=>{const s=$('#pg-svg'),pt=s.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=pt.matrixTransform(s.getScreenCTM().inverse()),
      x=(m.x-PGB.x0)/PGB.w*10,y=10-(m.y-PGB.y0)/PGB.h*10;if(x<0||x>10||y<0||y>10)return;
    const X=+x.toFixed(1),Y=+y.toFixed(1);
    if(PG.tool==='Q')PG.q={x:X,y:Y};
    else if(PG.tool==='X'){let bi=-1,bd=.6;PG.pts.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;bi=i;}});if(bi>=0)PG.pts.splice(bi,1);}
    else if(PG.pts.length<KN.MAXPTS)PG.pts.push({n:pgName(),x:X,y:Y,c:PG.tool});
    pgRefresh();});
  pgRefresh();}
const PGB={x0:56,y0:14,w:520,h:500};
function pgRefresh(){
  const n=PG.pts.length,k=Math.max(1,Math.min(PG.k,n||1)),kmax=Math.max(1,Math.min(15,n));
  $('#pg-k').max=kmax;$('#pg-k').value=Math.min(PG.k,kmax);$('#pg-kv').textContent=k;
  const r=knRank(PG.pts,PG.q,PG.m),v=n?knVote(PD.cls,r,k,PG.w):null;
  let cells=[];
  if(PG.bound&&n){const N=26,st=10/N;for(let a=0;a<N;a++)for(let b=0;b<N;b++){const c=knClassAt({cls:PD.cls,pts:PG.pts},a*st+st/2,b*st+st/2,k,PG.m,PG.w);cells.push({x:a*st,y:b*st,w:st,h:st,t:c?PD.cls[c].tint:'#F1F5F9'});}}
  const nb=new Set(r.slice(0,k).map(x=>x.i)),rank=new Map(r.slice(0,k).map((x,j)=>[x.i,j+1]));
  $('#pg-svg').innerHTML=plot({D:PD,x0:PGB.x0,y0:PGB.y0,w:PGB.w,h:PGB.h,xr:[0,10],yr:[0,10],xt:ticks(0,10,2),yt:ticks(0,10,2),pts:PG.pts,q:PG.q,cells,nb,rank,ring:n?{r:r[k-1].d+.05,m:PG.m}:null});
  $('#pg-hint').innerHTML=PG.tool==='Q'?'Click anywhere to move the <b>?</b> point.':PG.tool==='X'?'Click close to a point to erase it.':`Click the map to add a ${PD.cls[PG.tool].name.toLowerCase()}. ${n} point${n===1?'':'s'} so far (at most ${KN.MAXPTS}).`;
  if(!n){$('#pg-res').innerHTML='<div class="warn">Add at least one point.</div>';$('#pg-nb').innerHTML='';return;}
  const vd=verdict(PD,v),big=v.tie?'#B42318':PD.cls[v.win].col;
  $('#pg-res').innerHTML=`<div class="kans" style="border-color:${big};background:${vd.tint};color:${big}">The <b>?</b> point is ${v.tie?'<b>a tie</b>: no clear winner. Try an odd K or the weighted vote.':'a <b>'+PD.cls[v.win].name+'</b>'}</div>
    ${Object.keys(PD.cls).map(c=>`<div class="kbar"><span style="color:${PD.cls[c].col}">${PD.cls[c].name}</span><span><i style="width:${(PG.w?v.t[c]/Math.max(...Object.values(v.t)):v.t[c]/k)*100}%;background:${PD.cls[c].col}"></i></span><b>${PG.w?knF(v.t[c],3):v.t[c]}</b></div>`).join('')}
    <div class="note">${PG.w?'Weighted votes: each neighbour counts 1 / distance.':`Votes among the K = ${k} nearest.`} ${PG.m==='man'?'Manhattan':'Euclidean'} distance.</div>`;
  const first=r[0],dx=Math.abs(PG.q.x-first.p.x),dy=Math.abs(PG.q.y-first.p.y);
  $('#pg-nb').innerHTML=`<table class="fac"><tr><th>#</th><th>Point</th><th>Features</th><th>Distance</th>${PG.w?'<th>Weight</th>':''}<th>Class</th></tr>${r.slice(0,k).map((x,j)=>`<tr><td>${j+1}</td><td><b style="color:${PD.cls[x.p.c].col}">${esc(x.p.n)}</b></td><td>(${x.p.x}, ${x.p.y})</td><td>${knF(x.d,3)}</td>${PG.w?`<td>${knF(1/Math.max(x.d,1e-9),3)}</td>`:''}<td>${PD.cls[x.p.c].name}</td></tr>`).join('')}</table>
    <div class="note" style="margin-top:6px">Nearest: ${PG.m==='man'?`|${PG.q.x}−${first.p.x}| + |${PG.q.y}−${first.p.y}| = ${knF(dx+dy,2)}`:`√((${PG.q.x}−${first.p.x})² + (${PG.q.y}−${first.p.y})²) = ${knF(first.d,3)}`}</div>`;}
