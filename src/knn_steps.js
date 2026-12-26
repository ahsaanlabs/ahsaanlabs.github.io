/* ================= Step by step: worked examples, every picture drawn from the real numbers ================= */
const SW=960,SH=430,SF='IBM Plex Sans, Arial, sans-serif',TEAL='#0F766E';
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||14}" font-weight="${o.w||500}" fill="${o.fill||'#1f2937'}" text-anchor="${o.a||'start'}" font-family="${SF}"${o.halo?' stroke="#fff" stroke-width="3.5" paint-order="stroke"':''}>${esc(s)}</text>`;
const rect=(x,y,w,h,fill,stroke,o={})=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${o.rx??6}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${o.sw||1.3}"`:''}${o.dash?' stroke-dasharray="5 4"':''}/>`;
const chipc=(x,y,t,col,tint,w)=>{w=w||Math.round(t.length*7.4+16);return rect(x,y,w,22,tint,col,{rx:11})+T(x+w/2,y+15.5,t,{a:'middle',fs:12.5,w:700,fill:col});};
const cmark=(D,c)=>D.cls[c];
const frac=(a,b)=>String.raw`\dfrac{${a}}{${b}}`;

let PLOTID=0;
/* a square scatter plot. o: D, xr, yr, xt, yt, pts, q, ring{r,m}, nb (Set), links[{p,lab}], rank(Map), cells, x0,y0,w,h */
function plot(o){
  const D=o.D,x0=o.x0??60,y0=o.y0??30,w=o.w??340,h=o.h??340,[xa,xb]=o.xr,[ya,yb]=o.yr,X=v=>x0+(v-xa)/(xb-xa)*w,Y=v=>y0+h-(v-ya)/(yb-ya)*h,xf=o.xf||(v=>v),yf=o.yf||(v=>v);
  let s=rect(x0,y0,w,h,'#fff','#CBD5E1',{rx:2});
  for(const c of o.cells||[])s+=`<rect x="${X(c.x).toFixed(1)}" y="${Y(c.y+c.h).toFixed(1)}" width="${(c.w/(xb-xa)*w+.7).toFixed(1)}" height="${(c.h/(yb-ya)*h+.7).toFixed(1)}" fill="${c.t}"/>`;
  for(const v of o.xt||[])s+=`<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y0+h}" stroke="#E2E8F0"/>`+T(X(v),y0+h+15,xf(v),{a:'middle',fs:11.5,fill:'#64748B'});
  for(const v of o.yt||[])s+=`<line x1="${x0}" y1="${Y(v)}" x2="${x0+w}" y2="${Y(v)}" stroke="#E2E8F0"/>`+T(x0-6,Y(v)+4,yf(v),{a:'end',fs:11.5,fill:'#64748B'});
  s+=T(x0+w/2,y0+h+34,D.fx,{a:'middle',fs:13,w:600,fill:'#475569'})+`<text transform="rotate(-90 ${x0-(o.yl||38)} ${y0+h/2})" x="${x0-(o.yl||38)}" y="${y0+h/2}" text-anchor="middle" font-size="13" font-weight="600" fill="#475569" font-family="${SF}">${esc(D.fy)}</text>`;
  const q=o.q;
  const cid='kc'+(++PLOTID);s+=`<clipPath id="${cid}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath>`;
  if(o.ring&&q){const r=o.ring.r;s+=`<g clip-path="url(#${cid})">`;s+=o.ring.m==='man'?`<polygon points="${X(q.x+r)},${Y(q.y)} ${X(q.x)},${Y(q.y+r)} ${X(q.x-r)},${Y(q.y)} ${X(q.x)},${Y(q.y-r)}" fill="rgba(15,118,110,.07)" stroke="${TEAL}" stroke-width="1.8" stroke-dasharray="6 4"/>`:`<ellipse cx="${X(q.x)}" cy="${Y(q.y)}" rx="${r/(xb-xa)*w}" ry="${r/(yb-ya)*h}" fill="rgba(15,118,110,.07)" stroke="${TEAL}" stroke-width="1.8" stroke-dasharray="6 4"/>`;s+=`</g>`;}
  for(const l of o.links||[])s+=`<line x1="${X(q.x)}" y1="${Y(q.y)}" x2="${X(l.p.x)}" y2="${Y(l.p.y)}" stroke="${l.col||'#64748B'}" stroke-width="${l.sw||1.3}" ${l.dash===false?'':'stroke-dasharray="4 3"'}/>`;
  (o.pts||[]).forEach((p,i)=>{const c=D.cls[p.c],nb=o.nb&&o.nb.has(i),cx=X(p.x),cy=Y(p.y);
    if(nb)s+=`<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#0F172A" stroke-width="1.8"/>`;
    s+=`<circle cx="${cx}" cy="${cy}" r="9.5" fill="${c.tint}" stroke="${c.col}" stroke-width="${nb?2.8:1.7}"/>`+T(cx,cy+4,p.n,{a:'middle',fs:11,w:700,fill:c.col});
    if(o.rank&&o.rank.has(i))s+=`<circle cx="${cx+13}" cy="${cy-13}" r="8" fill="#0F172A"/>`+T(cx+13,cy-9.5,o.rank.get(i),{a:'middle',fs:10.5,w:700,fill:'#fff'});});
  for(const l of o.links||[])if(l.lab)s+=T((X(q.x)+X(l.p.x))/2+(l.dx||0),(Y(q.y)+Y(l.p.y))/2+(l.dy||-4),l.lab,{a:'middle',fs:11.5,w:700,fill:'#334155',halo:1});
  if(q){const cx=X(q.x),cy=Y(q.y);s+=`<polygon points="${cx},${cy-13} ${cx+13},${cy} ${cx},${cy+13} ${cx-13},${cy}" fill="${TEAL}" stroke="#fff" stroke-width="1.6"/>`+T(cx,cy+5,'?',{a:'middle',fs:14,w:800,fill:'#fff'});
    if(o.qlab)s+=T(cx+17,cy+5,o.qlab,{fs:12.5,w:700,fill:TEAL,halo:1});}
  return s;}
const ticks=(a,b,st)=>{const r=[];for(let v=a;v<=b+1e-9;v+=st)r.push(+v.toFixed(6));return r;};
const P11=D=>({D,xr:[0,11],yr:[0,11],xt:ticks(0,10,2),yt:ticks(0,10,2)});

/* a simple table drawn in the picture. cols: [{h,x,a}], rows: [{c:[cell...],fill,b}] where a cell is a string or {t,col,fill} */
function tbl(x,y,cols,rows,o={}){
  const rh=o.rh||30,W=o.w||480;let s=rect(x,y,W,26,'#F1F5F9',null,{rx:6});
  cols.forEach(c=>s+=T(x+c.x,y+17.5,c.h,{a:c.a||'start',fs:11.5,w:700,fill:'#64748B'}));
  rows.forEach((r,i)=>{const yy=y+30+i*rh;if(r.fill)s+=rect(x,yy,W,rh-2,r.fill,r.stroke||null,{rx:6});
    cols.forEach((c,j)=>{const v=r.c[j];if(v==null)return;const t=typeof v==='object'?v.t:v;
      if(typeof v==='object'&&v.chip)s+=chipc(x+c.x-(c.a==='middle'?Math.round(t.length*3.7+8):0),yy+rh/2-12,t,v.col,v.fill);
      else s+=T(x+c.x,yy+rh/2+4,t,{a:c.a||'start',fs:o.fs||13,w:r.b||(typeof v==='object'&&v.b)?700:500,fill:typeof v==='object'&&v.col||r.col||'#1f2937'});});});
  return s;}
const clsChip=(D,c)=>({t:D.cls[c].name,chip:1,col:D.cls[c].col,fill:D.cls[c].tint});

/* the vote of the K nearest as two bars */
function voteBars(D,v,x,y,wpx,weighted){
  const ks=Object.keys(D.cls),mx=Math.max(...ks.map(c=>v.t[c]),1e-9);let s='';
  ks.forEach((c,i)=>{const yy=y+i*34,cl=D.cls[c],n=v.t[c];
    s+=T(x,yy+16,cl.name,{fs:13.5,w:700,fill:cl.col})+rect(x+92,yy,n/mx*wpx,22,cl.col,null,{rx:5})+T(x+92+n/mx*wpx+8,yy+16,weighted?knF(n,3):knF(n,0),{fs:14,w:800,fill:'#334155'});});
  return s;}
const resultBox=(x,y,w,t,col,tint)=>rect(x,y,w,44,tint,col,{rx:10,sw:1.8})+T(x+w/2,y+28,t,{a:'middle',fs:16,w:800,fill:col});
const verdict=(D,v)=>v.tie?{t:'Tie: no winner',col:'#B42318',tint:'#FDECEA'}:{t:'Answer: '+D.cls[v.win].name,col:D.cls[v.win].col,tint:D.cls[v.win].tint};

function dIntro(D){
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname});
  s+=T(450,44,'The idea in three moves',{fs:16,w:700,fill:'#334155'});
  [['1','Measure','how far the new point is from every training point.'],['2','Pick','the K points that are closest.'],['3','Vote','the most common class among them is the answer.']].forEach(([n,a,b],i)=>{const y=68+i*74;
    s+=`<circle cx="470" cy="${y+22}" r="17" fill="${TEAL}"/>`+T(470,y+28,n,{a:'middle',fs:16,w:800,fill:'#fff'})+T(500,y+18,a,{fs:16,w:700,fill:TEAL})+T(500,y+40,b,{fs:14,fill:'#334155'});});
  s+=rect(450,300,480,92,'#F8FAFC','#CBD5E1')+T(466,326,'There is no training step.',{fs:14.5,w:700,fill:'#334155'})+T(466,348,'The model is just the stored data. All the work happens',{fs:13.5,fill:'#475569'})+T(466,368,'when a new point arrives, so KNN is called a lazy learner.',{fs:13.5,fill:'#475569'});
  return s;}

function dData(D){
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname});
  s+=tbl(450,26,[{h:'POINT',x:12},{h:D.fx.toUpperCase(),x:120},{h:D.fy.toUpperCase(),x:240},{h:'CLASS',x:360}],[...D.pts.map(p=>({c:[p.n,String(p.x),String(p.y),clsChip(D,p.c)]})),{c:[{t:'?',b:1,col:TEAL},String(D.q.x),String(D.q.y),{t:D.qname+' (unknown)',b:1,col:TEAL}],fill:'rgba(15,118,110,.08)',stroke:TEAL}],{rh:33,w:480,fs:13.5});
  return s;}

function dDistance(D,E){
  const q=D.q,dx=Math.abs(q.x-E.x),dy=Math.abs(q.y-E.y),d=knDist(E,q);
  let s=plot({...P11(D),pts:D.pts,q,qlab:D.qname,nb:new Set([D.pts.indexOf(E)])});
  const X=v=>60+v/11*340,Y=v=>30+340-v/11*340;
  s+=`<line x1="${X(Math.min(q.x,E.x))}" y1="${Y(q.y)}" x2="${X(Math.max(q.x,E.x))}" y2="${Y(q.y)}" stroke="#B45309" stroke-width="3"/><line x1="${X(E.x)}" y1="${Y(q.y)}" x2="${X(E.x)}" y2="${Y(E.y)}" stroke="#B45309" stroke-width="3"/><line x1="${X(q.x)}" y1="${Y(q.y)}" x2="${X(E.x)}" y2="${Y(E.y)}" stroke="${TEAL}" stroke-width="3"/>`;
  s+=T((X(q.x)+X(E.x))/2,Y(q.y)+20,'Δx = '+dx,{a:'middle',fs:13.5,w:700,fill:'#B45309',halo:1})+T(X(E.x)-8,(Y(q.y)+Y(E.y))/2,'Δy = '+dy,{a:'end',fs:13.5,w:700,fill:'#B45309',halo:1})+T((X(q.x)+X(E.x))/2+34,(Y(q.y)+Y(E.y))/2-8,'d',{fs:15,w:800,fill:TEAL,halo:1});
  s+=T(450,50,'Straight-line (Euclidean) distance',{fs:16,w:700,fill:'#334155'})+T(450,80,'Two points make a right triangle.',{fs:14,fill:'#475569'})+T(450,102,'Pythagoras gives the length of the long side:',{fs:14,fill:'#475569'});
  [['Step 1 · difference in each feature',`Δx = |${q.x} − ${E.x}| = ${dx}      Δy = |${q.y} − ${E.y}| = ${dy}`],['Step 2 · square and add',`${dx}² + ${dy}² = ${dx*dx} + ${dy*dy} = ${dx*dx+dy*dy}`],['Step 3 · square root',`d = √${dx*dx+dy*dy} = ${knF(d,3)}`]].forEach(([a,b],i)=>{const y=130+i*78;
    s+=rect(450,y,480,64,'#F8FAFC','#CBD5E1')+T(466,y+24,a,{fs:12.5,w:700,fill:'#64748B'})+T(466,y+49,b,{fs:17,w:700,fill:i===2?TEAL:'#1f2937'});});
  return s+T(450,386,'Point '+E.n+' is only an example. Next we do this for every point.',{fs:13,fill:'#64748B'});}

function dAllDist(D,r){
  const q=D.q,byIdx=[...r].sort((a,b)=>a.i-b.i);
  let s=plot({...P11(D),pts:D.pts,q,qlab:D.qname,links:byIdx.map(x=>({p:x.p,lab:'',col:'#94A3B8',sw:1}))});
  s+=tbl(450,18,[{h:'POINT',x:12},{h:`(${q.x}−x)² + (${q.y}−y)²`,x:80},{h:'SUM',x:300,a:'end'},{h:'DISTANCE',x:400,a:'end'}],byIdx.map(x=>({c:[{t:x.p.n+' ('+x.p.x+', '+x.p.y+')',col:D.cls[x.p.c].col,b:1},`(${q.x-x.p.x})² + (${q.y-x.p.y})²`,String(Math.round(x.d*x.d)),{t:knF(x.d,2),b:1,col:'#115E59'}]})),{rh:36,w:480,fs:13});
  return s+T(450,SH-14,'Distance = square root of the sum. Colour = the class of each point.',{fs:12.5,fill:'#64748B'});}

function dRank(D,r){
  const rank=new Map(r.map((x,j)=>[x.i,j+1]));
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname,rank});
  s+=tbl(450,18,[{h:'RANK',x:30,a:'middle'},{h:'POINT',x:90},{h:'DISTANCE',x:250,a:'end'},{h:'CLASS',x:290}],r.map((x,j)=>({c:[String(j+1),{t:x.p.n,b:1,col:D.cls[x.p.c].col},knF(x.d,2),clsChip(D,x.p.c)]})),{rh:36,w:480,fs:14});
  return s+T(450,SH-14,'Smallest distance first. The black numbers on the plot are the ranks.',{fs:12.5,fill:'#64748B'});}

function dK(D,r,k,w){
  const v=knVote(D.cls,r,k,w),nb=new Set(v.n.map(x=>x.i)),rank=new Map(r.map((x,j)=>[x.i,j+1])),vd=verdict(D,v);
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname,ring:{r:v.n[k-1].d+.12,m:'euc'},nb,rank});
  s+=T(450,38,`The ${k===1?'single nearest point':k+' nearest points'}`,{fs:16,w:700,fill:'#334155'});
  s+=tbl(450,50,[{h:'RANK',x:30,a:'middle'},{h:'POINT',x:90},{h:'DISTANCE',x:250,a:'end'},{h:'CLASS',x:290}],v.n.map((x,j)=>({c:[String(j+1),{t:x.p.n,b:1,col:D.cls[x.p.c].col},knF(x.d,2),clsChip(D,x.p.c)]})),{rh:28,w:480,fs:13.5});
  const y=50+30+k*28+16;
  s+=T(450,y+10,'Votes',{fs:14,w:700,fill:'#334155'})+voteBars(D,v,450,y+20,Math.min(200,k*45),w);
  return s+resultBox(450,y+96,480,vd.t,vd.col,vd.tint);}

function dChoose(D,r){
  const ks=r.map((_,i)=>i+1),vs=ks.map(k=>knVote(D.cls,r,k));let s=T(40,30,'The answer for every K, with the votes inside',{fs:16,w:700,fill:'#334155'});
  const cl=Object.keys(D.cls);
  s+=T(40,64,'K',{fs:11.5,w:700,fill:'#64748B'})+T(100,64,'VOTES',{fs:11.5,w:700,fill:'#64748B'})+T(600,64,'ANSWER',{fs:11.5,w:700,fill:'#64748B'});
  ks.forEach((k,i)=>{const y=74+i*38,v=vs[i];
    s+=T(40,y+18,String(k),{fs:15,w:800})+(k%2===0?T(62,y+18,'even',{fs:11,fill:'#B45309'}):'');
    let x=100;for(const c of cl){for(let j=0;j<v.t[c];j++){s+=`<circle cx="${x+10}" cy="${y+11}" r="9" fill="${D.cls[c].tint}" stroke="${D.cls[c].col}" stroke-width="1.6"/>`;x+=24;}x+=14;}
    const vd=verdict(D,v);s+=chipc(600,y,vd.t.replace('Answer: ',''),vd.col,vd.tint,130);});
  return s+T(40,SH-12,'Orange and blue circles are the K nearest points. The answer can change when K changes.',{fs:12.5,fill:'#64748B'});}

function dMetric(D,rE,rM,k){
  const nbE=new Set(rE.slice(0,k).map(x=>x.i)),nbM=new Set(rM.slice(0,k).map(x=>x.i)),vE=knVote(D.cls,rE,k),vM=knVote(D.cls,rM,k);
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname,ring:{r:rM[k-1].d+.12,m:'man'},nb:nbM});
  s+=T(450,34,`Which ${k} points are nearest?`,{fs:16,w:700,fill:'#334155'});
  const row=(r,v,y,name,f)=>{let t=T(450,y,name,{fs:14,w:700,fill:TEAL})+T(450,y+20,f,{fs:12.5,fill:'#64748B'});
    r.slice(0,k).forEach((x,j)=>{t+=T(470+j*92,y+54,x.p.n,{a:'middle',fs:16,w:800,fill:D.cls[x.p.c].col})+T(470+j*92,y+72,knF(x.d,x.d%1?2:0),{a:'middle',fs:12.5,fill:'#475569'});});
    return t+chipc(450+k*92+14,y+34,verdict(D,v).t.replace('Answer: ',''),verdict(D,v).col,verdict(D,v).tint,110);};
  s+=row(rE,vE,66,'Euclidean','√(Δx² + Δy²)')+row(rM,vM,190,'Manhattan','|Δx| + |Δy|  (walk along the grid)');
  return s+T(450,SH-14,'The dashed diamond is the Manhattan region that contains the '+k+' nearest points.',{fs:12.5,fill:'#64748B'});}

function dWeighted(D,r,k){
  const v=knVote(D.cls,r,k),vw=knVote(D.cls,r,k,true),n=r.slice(0,k);
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname,nb:new Set(n.map(x=>x.i)),ring:{r:n[k-1].d+.12,m:'euc'}});
  s+=tbl(450,18,[{h:'POINT',x:12},{h:'CLASS',x:70},{h:'DISTANCE',x:290,a:'end'},{h:'WEIGHT 1/d',x:400,a:'end'}],n.map(x=>({c:[{t:x.p.n,b:1,col:D.cls[x.p.c].col},clsChip(D,x.p.c),knF(x.d,2),{t:knF(1/x.d,3),b:1}]})),{rh:30,w:480,fs:13.5});
  const y=18+30+k*30+14;
  s+=T(450,y+10,'Plain vote',{fs:13,w:700,fill:'#334155'})+voteBars(D,v,450,y+18,70,false)+T(700,y+10,'Weighted vote',{fs:13,w:700,fill:'#334155'})+voteBars(D,vw,700,y+18,60,true);
  const a=verdict(D,v),b=verdict(D,vw);
  return s+chipc(450,y+92,'Plain: '+a.t.replace('Answer: ',''),a.col,a.tint,190)+chipc(700,y+92,'Weighted: '+b.t.replace('Answer: ',''),b.col,b.tint,200);}

function dTie(D,r){
  const n=r.slice(0,4),v=knVote(D.cls,r,4),v3=knVote(D.cls,r,3),v5=knVote(D.cls,r,5);
  let s=plot({...P11(D),pts:D.pts,q:D.q,qlab:D.qname,nb:new Set(n.map(x=>x.i)),ring:{r:n[3].d+.12,m:'euc'}});
  s+=T(450,34,'K = 4: the vote is split',{fs:16,w:700,fill:'#B42318'})+voteBars(D,v,450,48,60,false)+resultBox(450,126,480,'Tie: 2 votes against 2','#B42318','#FDECEA');
  s+=T(450,200,'Three ways out',{fs:14.5,w:700,fill:'#334155'});
  [['Use an odd K','K = 3 gives '+verdict(D,v3).t.replace('Answer: ','')+', K = 5 gives '+verdict(D,v5).t.replace('Answer: ','')+'.'],['Weight the votes','closer points count more (next-but-one step).'],['Let the nearest decide','break the tie with the single closest point: '+D.cls[n[0].p.c].name+' ('+n[0].p.n+').']].forEach(([a,b],i)=>{const y=216+i*58;
    s+=rect(450,y,480,50,'#F8FAFC','#CBD5E1')+T(464,y+21,a,{fs:13.5,w:700,fill:TEAL})+T(464,y+40,b,{fs:12.8,fill:'#475569'});});
  return s;}

function dRawScale(D,r){
  const q=D.q;let s=T(40,30,'The same question, in raw units',{fs:16,w:700,fill:'#334155'})+T(40,52,`New customer: age ${q.x}, salary Rs ${q.y.toLocaleString('en-US')}`,{fs:13.5,fill:'#475569'});
  const rank=new Map(r.map((x,j)=>[x.i,j+1]));
  s+=tbl(40,66,[{h:'POINT',x:12},{h:'Δage²',x:150,a:'end'},{h:'Δsalary²',x:310,a:'end'},{h:'DISTANCE',x:450,a:'end'},{h:'RANK',x:480,a:'middle'},{h:'CLASS',x:520}],[...D.pts].map((p,i)=>({p,i})).map(({p,i})=>{const dx=q.x-p.x,dy=q.y-p.y;return{c:[{t:'Customer '+p.n,b:1},String(dx*dx),(dy*dy).toLocaleString('en-US'),Math.hypot(dx,dy).toLocaleString('en-US',{maximumFractionDigits:1}),{t:String(rank.get(i)),b:1},clsChip(D,p.c)],fill:rank.get(i)<=3?'#F0FDFA':null};}),{rh:36,w:880,fs:13.5});
  const x=r[0],dx=q.x-x.p.x,dy=q.y-x.p.y,share=dx*dx/(dx*dx+dy*dy)*100;
  return s+rect(40,66+30+6*36+10,880,46,'#FFF7ED','#EA580C',{rx:10})+T(56,66+30+6*36+30,`For the nearest customer (${x.p.n}) the age difference is only ${share.toFixed(2)}% of the squared distance. Salary decides everything.`,{fs:14,w:600,fill:'#9A3412'});}

function dScaled(D,Sc,rs,rr){
  const q=Sc.q,rank=new Map(rs.map((x,j)=>[x.i,j+1])),rankR=new Map(rr.map((x,j)=>[x.i,j+1]));
  let s=plot({D:{...D,fx:'Age (scaled 0 to 1)',fy:'Salary (scaled 0 to 1)'},xr:[-.05,1.05],yr:[-.05,1.05],xt:[0,.25,.5,.75,1],yt:[0,.25,.5,.75,1],xf:v=>knF(v),yf:v=>knF(v),pts:Sc.pts,q,qlab:'New',rank,yl:44});
  s+=tbl(450,18,[{h:'POINT',x:12},{h:'AGE′',x:110,a:'end'},{h:'SALARY′',x:200,a:'end'},{h:'DISTANCE′',x:310,a:'end'},{h:'RANK NOW',x:344},{h:'WAS',x:462,a:'end'}],Sc.pts.map((p,i)=>({c:[{t:p.n,b:1,col:D.cls[p.c].col},knF(p.x,2),knF(p.y,2),knF(knDist(p,q),3),{t:String(rank.get(i)),b:1},String(rankR.get(i))],fill:rank.get(i)<=3?'#F0FDFA':null})),{rh:32,w:480,fs:13.5});
  return s+T(450,18+30+6*32+24,`New customer (scaled): age′ = ${knF(q.x,2)}, salary′ = ${knF(q.y,2)}`,{fs:13,w:600,fill:TEAL})+T(450,18+30+6*32+46,'Both features now live between 0 and 1, so both count.',{fs:13,fill:'#475569'});}

function dRegress(D,r,k){
  const q=D.q,n=r.slice(0,k),pred=knMean(r,k),x0=60,y0=30,w=520,h=330,xa=0,xb=7,ya=20,yb=90,X=v=>x0+(v-xa)/(xb-xa)*w,Y=v=>y0+h-(v-ya)/(yb-ya)*h,nb=new Set(n.map(x=>x.i));
  let s=rect(x0,y0,w,h,'#fff','#CBD5E1',{rx:2});
  for(const v of ticks(0,7,1))s+=`<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y0+h}" stroke="#E2E8F0"/>`+T(X(v),y0+h+15,String(v),{a:'middle',fs:11.5,fill:'#64748B'});
  for(const v of ticks(20,90,10))s+=`<line x1="${x0}" y1="${Y(v)}" x2="${x0+w}" y2="${Y(v)}" stroke="#E2E8F0"/>`+T(x0-6,Y(v)+4,String(v),{a:'end',fs:11.5,fill:'#64748B'});
  s+=T(x0+w/2,y0+h+34,D.fx,{a:'middle',fs:13,w:600,fill:'#475569'})+`<text transform="rotate(-90 ${x0-38} ${y0+h/2})" x="${x0-38}" y="${y0+h/2}" text-anchor="middle" font-size="13" font-weight="600" fill="#475569" font-family="${SF}">${esc(D.fy)}</text>`;
  s+=`<rect x="${X(q.x-n[k-1].d)}" y="${y0}" width="${2*n[k-1].d/(xb-xa)*w}" height="${h}" fill="rgba(15,118,110,.07)"/>`+`<line x1="${X(q.x)}" y1="${y0}" x2="${X(q.x)}" y2="${y0+h}" stroke="${TEAL}" stroke-width="1.8" stroke-dasharray="6 4"/>`+`<line x1="${x0}" y1="${Y(pred)}" x2="${x0+w}" y2="${Y(pred)}" stroke="${TEAL}" stroke-width="2.2"/>`;
  D.pts.forEach((p,i)=>{s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${nb.has(i)?10:8}" fill="${nb.has(i)?'#CCFBF1':'#F1F5F9'}" stroke="${nb.has(i)?TEAL:'#94A3B8'}" stroke-width="${nb.has(i)?2.8:1.6}"/>`+T(X(p.x),Y(p.y)+4,String(p.y),{a:'middle',fs:9.5,w:700,fill:'#334155'});});
  s+=`<polygon points="${X(q.x)},${Y(pred)-12} ${X(q.x)+12},${Y(pred)} ${X(q.x)},${Y(pred)+12} ${X(q.x)-12},${Y(pred)}" fill="${TEAL}" stroke="#fff" stroke-width="1.6"/>`+T(X(q.x)+16,Y(pred)-10,'prediction '+knF(pred,1),{fs:13,w:800,fill:TEAL,halo:1});
  s+=tbl(610,30,[{h:'HOURS',x:40,a:'middle'},{h:'|Δ|',x:130,a:'end'},{h:'MARKS',x:230,a:'end'}],n.map(x=>({c:[String(x.p.x),knF(x.d,1),{t:String(x.p.y),b:1}]})),{rh:34,w:320,fs:14});
  const y=30+30+k*34+12;
  return s+rect(610,y,320,76,'#F0FDFA',TEAL,{rx:10,sw:1.8})+T(626,y+26,'average of the '+k+' marks',{fs:12.5,fill:'#475569'})+T(626,y+58,`(${n.map(x=>x.p.y).join(' + ')}) ÷ ${k} = ${knF(pred,2)}`,{fs:15,w:800,fill:TEAL});}

function dBoundary(D,ks){
  let s='';const N=24;
  ks.forEach((k,j)=>{const x0=50+j*470,cells=[];
    for(let a=0;a<N;a++)for(let b=0;b<N;b++){const x=a*11/N,y=b*11/N,c=knClassAt(D,x+11/N/2,y+11/N/2,k,'euc');cells.push({x,y,w:11/N,h:11/N,t:c?D.cls[c].tint:'#F1F5F9'});}
    s+=T(x0+150,22,'K = '+k,{a:'middle',fs:15,w:800,fill:TEAL})+plot({...P11(D),x0,y0:30,w:300,h:300,pts:D.pts,cells,yl:30});});
  return s+T(480,SH-8,'Each small square is coloured by what KNN would answer if a new point landed there.',{a:'middle',fs:12.5,fill:'#64748B'});}

function dLimits(){
  const cards=[['Slow to answer','Every question needs a distance to all n stored points.','n = 1,000,000 points, 100 features','≈ 100 million operations per prediction'],['Memory','There is no compact model: the whole training set is kept.','1,000,000 × 100 numbers','≈ 800 MB as 8-byte numbers'],['Many features','In high dimensions every point is almost equally far away, so “nearest” loses meaning.','Needs scaling and relevant features','Remove or combine useless features first']];
  let s=T(40,32,'What KNN costs',{fs:16,w:700,fill:'#334155'});
  cards.forEach(([a,b,c,d],i)=>{const x=40+i*300;s+=rect(x,50,280,300,'#F8FAFC','#CBD5E1',{rx:12})+T(x+16,84,a,{fs:16,w:800,fill:TEAL});
    b.match(/.{1,34}(\s|$)/g).forEach((l,j)=>s+=T(x+16,114+j*21,l.trim(),{fs:13.5,fill:'#334155'}));
    s+=rect(x+12,236,256,96,'#fff','#E2E8F0',{rx:8})+T(x+24,262,c,{fs:12.2,fill:'#64748B'})+T(x+24,300,d,{fs:13.2,w:700,fill:'#115E59'});});
  return s+T(40,SH-22,'Faster search structures (k-d trees, approximate search) exist, but the idea stays the same.',{fs:12.5,fill:'#64748B'});}

function buildSteps(){
  const D=KN.D1,Q=D.q,r=knRank(D.pts,Q,'euc'),rM=knRank(D.pts,Q,'man'),ls=makeLearn(),L=ls.L,st=[];
  const step=(ph,title,path,what,res,say,svg,lr)=>st.push({ph,title,path,what,res,say,svg,lr:lr||[],ops:{key:[]}});
  const cn=c=>D.cls[c].name,vt=(k,w,rr)=>knVote(D.cls,rr||r,k,w),win=(k,w,rr)=>{const v=vt(k,w,rr);return v.tie?'a tie':cn(v.win);};
  const E=D.pts[4],v1=vt(1),v3=vt(3),v5=vt(5),vw=vt(5,true),vm=vt(3,false,rM);
  const dl=(p)=>String.raw`d(${D.qname.charAt(0)},${p.n})=\sqrt{(${Q.x}-${p.x})^2+(${Q.y}-${p.y})^2}`;
  const calc=(p,x)=>String.raw`d(Q,${p.n})=\sqrt{(${Q.x}-${p.x})^2+(${Q.y}-${p.y})^2}=\sqrt{${(Q.x-p.x)**2+(Q.y-p.y)**2}}=${knTex(x.d)}`;
  const byI=[...r].sort((a,b)=>a.i-b.i);

  step('S','What is K-Nearest Neighbours?','Classify a new point by looking at its closest neighbours',
    ['**K-Nearest Neighbours (KNN)** decides the class of a new point by looking at the points that are **closest** to it.','Our example: is a food a **fruit** or a **vegetable**? Each food has two numbers, sweetness and crunchiness, so it is a dot on a map.','The new food is a **tomato** (sweetness 4, crunchiness 3). Which neighbours should decide?'],
    [String.raw`\hat y=\text{most common class among the }K\text{ nearest points}`,String.raw`K=\text{how many neighbours we ask}`],
    'KNN has no training phase and no formulas to learn. If you can measure distance, you can classify.',dIntro(D),
    L('knn','K-Nearest Neighbours','A method that classifies a new point by the majority class of its K closest training points.','It needs no training and is easy to explain, so it is a good first classifier and a useful baseline.')
    .concat(L('lazy','Lazy learner','A method that stores the data and does the work only when a question arrives.','Learning is instant, but every prediction must search the whole stored data set.')));

  step('F','The training data','Nine labelled points and one unknown point',
    ['Each row is a food we already know: two **features** (sweetness, crunchiness) and a **class** (Fruit or Vegetable).','Orange = fruit, blue = vegetable. The teal diamond is the tomato we want to classify.','Notice that the tomato sits between the groups: this is a hard case.'],
    [String.raw`\text{training set}=\{(x_i,y_i,\text{class}_i)\}_{i=1}^{9}`,String.raw`\text{query}=(${Q.x},${Q.y})\;\Rightarrow\;\text{class}=\;?`],
    'Features should describe the thing in numbers. Here a food is the point (sweetness, crunchiness).',dData(D),
    L('feat','Feature and class','A feature is a measured number; the class is the label we want to predict.','KNN compares items only through their features, so the choice of features decides the result.'));

  step('F','Measuring distance','Straight-line (Euclidean) distance, worked for one pair',
    ['“Close” needs a number. For two features we use **Euclidean distance**: the length of the straight line between two points.','Take the tomato and point '+E.n+'. They differ by Δx = 2 in sweetness and Δy = 3 in crunchiness.','Pythagoras: square both differences, add them, take the square root.'],
    [String.raw`d(a,b)=\sqrt{(a_x-b_x)^2+(a_y-b_y)^2}`,calc(E,r.find(x=>x.p===E)),String.raw`\text{Δx}=2,\;\text{Δy}=3\;\Rightarrow\;d=\sqrt{13}=${knTex(Math.sqrt(13),3)}`],
    'With more features you simply add more squared differences under the root.',dDistance(D,E),
    L('dist','Distance','A number that says how different two points are. Smaller means more similar.','KNN is only as good as its distance: it decides who counts as a neighbour.'));

  step('F','Step 1: distance to every point','Repeat the calculation nine times',
    ['We repeat the same calculation for **every** training point.','Look at the table: the sum on the left is Δx² + Δy², the distance is its square root.',`Point ${r[0].p.n} is the closest (${knF(r[0].d,2)}); point ${r[r.length-1].p.n} is the farthest (${knF(r[r.length-1].d,2)}).`],
    [String.raw`d_i=\sqrt{(${Q.x}-x_i)^2+(${Q.y}-y_i)^2}`,calc(byI[0].p,byI[0]),calc(byI[1].p,byI[1]),calc(byI[7].p,byI[7])],
    'This step is why KNN gets slow on big data: one distance for every stored point, every time.',dAllDist(D,r));

  step('F','Step 2: rank by distance','Sort from nearest to farthest',
    ['Sort the points by distance, smallest first. This gives each point a **rank**.',`The three nearest are ${r.slice(0,3).map(x=>x.p.n+' ('+cn(x.p.c)+')').join(', ')}.`,'Now “the K nearest” simply means “the first K rows of this list”.'],
    [String.raw`\text{rank 1}=${r[0].p.n}\;(d=${knTex(r[0].d)})\quad\text{rank 2}=${r[1].p.n}\;(d=${knTex(r[1].d)})\quad\text{rank 3}=${r[2].p.n}\;(d=${knTex(r[2].d)})`],
    'If two points have exactly the same distance, you need a rule for which comes first (for example, the one listed first).',dRank(D,r));

  const kStep=(k,v,extra)=>step('F',`Step 3: vote with K = ${k}`,k===1?'Only the nearest point speaks':`The ${k} nearest points vote`,
    k===1?[`The nearest point is **${r[0].p.n}**, a ${cn(r[0].p.c).toLowerCase()}.`,'With K = 1 its class is copied: **'+cn(v.win)+'**.','One neighbour decides alone, so one unusual point can mislead the answer.']:
      [`Take the first ${k} rows: ${v.n.map(x=>x.p.n).join(', ')}.`,`Count the classes: ${Object.keys(D.cls).map(c=>v.t[c]+' '+cn(c).toLowerCase()).join(', ')}.`,`The majority is **${v.tie?'tied':cn(v.win)}**${extra||''}.`],
    [String.raw`K=${k}:\quad ${Object.keys(D.cls).map(c=>String.raw`\text{${cn(c)}}=${v.t[c]}`).join(String.raw`\quad`)}`,String.raw`\hat y=\mathbf{\text{${v.tie?'tie':cn(v.win)}}}`],
    k===1?'This is the same as the nearest-neighbour rule.':'Different K can give a different answer for the same point.',dK(D,r,k,false),
    k===1?L('k','K (number of neighbours)','How many nearest points are allowed to vote.','K is the main setting of KNN: small K is flexible but noisy, large K is smooth but can ignore local detail.')
      .concat(L('vote','Majority vote','The class that appears most often among the K neighbours wins.','Counting votes is the whole decision rule of KNN.')):[]);
  kStep(1,v1);
  kStep(3,v3,` (${v3.t[v3.win]} of 3 votes)`);
  kStep(5,v5,` (${v5.t[v5.win]} of 5 votes)`);

  const vs=r.map((_,i)=>knVote(D.cls,r,i+1)),odd=vs.filter((v,i)=>(i+1)%2).map(v=>v.win);
  step('F','Choosing K','Too small is noisy, too large forgets the neighbourhood',
    [`K = 1 says **${win(1)}**, K = 3 says **${win(3)}**, K = 5 says **${win(5)}**: the answer depends on K.`,'**Small K** follows every detail, including mistakes and noise. **Large K** smooths everything, and at K = 9 (all points) the answer is just the biggest class.','Use an **odd K** for two classes to avoid ties, and pick K by testing on data you did not train on.'],
    [String.raw`K=1:\text{${win(1)}}\quad K=3:\text{${win(3)}}\quad K=5:\text{${win(5)}}\quad K=9:\text{${win(9)}}`,String.raw`K\approx\sqrt{n}\;\text{ is a common starting guess: }\sqrt{9}=3`],
    'There is no best K for every problem. Try several odd values and keep the one that scores best on validation data.',dChoose(D,r),
    L('kchoice','Choosing K','K is chosen by trying values and checking accuracy on separate validation data.','A K that is too small overfits the noise; one that is too large underfits.'));

  step('F','Another distance: Manhattan','Walk along the grid instead of flying straight',
    ['**Manhattan distance** adds the differences instead of using Pythagoras: |Δx| + |Δy|.','It is the distance of a taxi in a city grid. It can rank the points differently.',`With K = 3 the Manhattan neighbours are ${rM.slice(0,3).map(x=>x.p.n).join(', ')} and the answer is **${win(3,false,rM)}**; with Euclidean distance the answer was **${win(3)}**.`],
    [String.raw`d_{\text{Manhattan}}(a,b)=|a_x-b_x|+|a_y-b_y|`,String.raw`d(Q,${E.n})=|${Q.x}-${E.x}|+|${Q.y}-${E.y}|=${Math.abs(Q.x-E.x)}+${Math.abs(Q.y-E.y)}=${Math.abs(Q.x-E.x)+Math.abs(Q.y-E.y)}`],
    'The metric is a design choice. Euclidean is the usual default; Manhattan is more robust when one feature has an extreme difference.',dMetric(D,r,rM,3),
    L('man','Manhattan distance','The sum of the absolute differences of every feature.','It treats each feature separately and is less dominated by one big difference.'));

  step('F','Weighted voting','Closer neighbours should count more',
    ['In a plain vote a neighbour that is far away counts as much as one that is very close.','**Weighted KNN** gives each neighbour the weight **1 / distance**, then adds the weights per class.',`For K = 5 the plain vote gives **${win(5)}** (${v5.t[v5.win]} votes) but the weighted vote gives **${win(5,true)}**: the very close ${r[0].p.n} (distance ${knF(r[0].d,0)}) outweighs the others.`],
    [String.raw`w_i=\dfrac{1}{d_i}`,...Object.keys(D.cls).map(c=>String.raw`\text{${cn(c)}}:\;${vt(5).n.filter(x=>x.p.c===c).map(x=>String.raw`\tfrac{1}{${knTex(x.d)}}`).join('+')||0}=${knTex(vw.t[c],3)}`)],
    'If a distance is 0 (the query equals a stored point) its weight is infinite, so that point wins outright.',dWeighted(D,r,5),
    L('wvote','Weighted voting','Each neighbour votes with weight 1/distance, so near points count more.','It reduces the influence of far-away neighbours and makes ties very unlikely.'));

  step('F','Ties','What if the votes are split?',
    ['With **K = 4** the votes are 2 against 2. There is no majority.','Ties happen only for even K (two classes). The easy fix is to use an odd K.','Other fixes: weighted voting, or let the single nearest neighbour decide.'],
    [String.raw`K=4:\;\text{Fruit}=2,\;\text{Vegetable}=2\;\Rightarrow\;\text{tie}`,String.raw`K=3\Rightarrow\text{${win(3)}}\qquad K=5\Rightarrow\text{${win(5)}}`],
    'Never leave a tie unresolved in a real system. Decide the rule in advance.',dTie(D,r));

  const D2=KN.D2,r2=knRank(D2.pts,D2.q,'euc'),Sc=knScale(D2.pts,D2.q),r2s=knRank(Sc.pts,Sc.q,'euc'),w2=k=>knVote(D2.cls,r2,k),w2s=k=>knVote(D2.cls,r2s,k);
  const n2=x=>D2.cls[x].name,side=(v)=>v.tie?'a tie':n2(v.win);
  step('F','Why scale the features?','Example 2: age against salary',
    ['Now a new problem: will a customer buy? Features are **age** (20 to 50) and **salary** (40,000 to 90,000 rupees).','Salary differences are in the thousands, age differences in the tens. After squaring, salary completely **drowns** age.',`With raw numbers the nearest customer is ${r2[0].p.n} (${n2(r2[0].p.c)}) and K = 3 says **${side(w2(3))}**: the model almost ignores age.`],
    [String.raw`d^2=\underbrace{(\Delta\text{age})^2}_{\text{small}}+\underbrace{(\Delta\text{salary})^2}_{\text{huge}}`,String.raw`\text{customer }${r2[0].p.n}:\;\Delta\text{age}=${Math.abs(D2.q.x-r2[0].p.x)},\;\Delta\text{salary}=${Math.abs(D2.q.y-r2[0].p.y)}`],
    'A feature measured in big units gets a big say. Scaling gives every feature a fair vote.',dRawScale(D2,r2),
    L('scale','Feature scaling','Rewriting every feature to a similar range, for example 0 to 1.','Distance-based methods like KNN are only fair when all features are on a comparable scale.'));

  step('F','Min-max scaling','Squeeze every feature into 0 to 1',
    ['**Min-max scaling** rewrites each value as: (value − min) ÷ (max − min), using the minimum and maximum of the **training** data.',`Age runs from ${Sc.mn.x} to ${Sc.mx.x}, salary from ${Sc.mn.y.toLocaleString('en-US')} to ${Sc.mx.y.toLocaleString('en-US')}.`,`After scaling, the nearest customers are ${r2s.slice(0,3).map(x=>x.p.n).join(', ')} and K = 3 says **${side(w2s(3))}**, not ${side(w2(3))}.`],
    [String.raw`x'=\dfrac{x-x_{\min}}{x_{\max}-x_{\min}}`,String.raw`\text{age}'=\dfrac{${D2.q.x}-${Sc.mn.x}}{${Sc.mx.x}-${Sc.mn.x}}=${knTex(Sc.q.x)}\qquad\text{salary}'=\dfrac{${D2.q.y}-${Sc.mn.y}}{${Sc.mx.y}-${Sc.mn.y}}=${knTex(Sc.q.y)}`],
    'Always compute the min and max on training data only and reuse them for new points. Another popular choice is z-score scaling.',dScaled(D2,Sc,r2s,r2));

  const D3=KN.D3,r3=knRank1(D3.pts,D3.q),m3=knMean(r3,3);
  step('F','KNN for numbers: regression','Predict a value by averaging the neighbours',
    ['KNN can also predict a **number**. Example: marks from hours studied (one feature).','Find the K nearest by hours, then **average** their marks instead of voting.',`A student who studied ${D3.q.x} hours: the 3 nearest are ${r3.slice(0,3).map(x=>x.p.x+' h').join(', ')}, with marks ${r3.slice(0,3).map(x=>x.p.y).join(', ')}.`],
    [String.raw`\hat y=\dfrac{1}{K}\sum_{i\in\text{neighbours}}y_i`,String.raw`\hat y=\dfrac{${r3.slice(0,3).map(x=>x.p.y).join('+')}}{3}=${knTex(m3)}`],
    'The same ideas apply: choose K, scale features, and consider weighting. Only the last step changes from a vote to an average.',dRegress(D3,r3,3),
    L('reg','KNN regression','Predict a number as the average (or weighted average) of the neighbours’ values.','It shows that KNN is a general “look at similar cases” idea, not only a classifier.'));

  const bd=(k)=>{let c=0;for(let a=0;a<12;a++)for(let b=0;b<12;b++)if(knClassAt(D,a+.5,b+.5,k,'euc')==='F')c++;return c;};
  step('F','The decision boundary','What KNN “looks like” over the whole map',
    ['If we ask KNN about **every** point on the map, the plane splits into orange and blue regions. The border between them is the **decision boundary**.','With **K = 1** the border is jagged and wraps around single points: it follows noise.','With **K = 5** it is smoother and more stable: it ignores one-off points.'],
    [String.raw`\text{K small}\Rightarrow\text{wiggly border (low bias, high variance)}`,String.raw`\text{K large}\Rightarrow\text{smooth border (high bias, low variance)}`],
    'This picture is the best way to remember what K does.',dBoundary(D,[1,5]),
    L('bound','Decision boundary','The border between the regions where the model answers one class or another.','It shows how flexible or smooth a model is.'));

  step('F','Limits of KNN','When not to use it',
    ['**Slow predictions:** every question compares against all stored points.','**Memory:** the whole data set must be kept.','**Many features:** in high dimensions all points look equally far, and irrelevant features add noise. Always scale features and remove useless ones.','KNN is still an excellent baseline for small data sets.'],
    [String.raw`\text{cost per prediction}\approx n\times\text{features}`,String.raw`10^{6}\times100=10^{8}\text{ operations}`],
    'In practice use KNN for small or medium data, or use a search index to find neighbours faster.',dLimits());

  st.gloss=ls.gloss;
  return st;
}
