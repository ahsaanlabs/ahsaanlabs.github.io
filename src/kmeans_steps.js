/* ================= Step by step: one worked K-Means question, every picture drawn from the real numbers ================= */
const SW=960,SH=430,SF='IBM Plex Sans, Arial, sans-serif',TEAL='#0F766E';
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||14}" font-weight="${o.w||500}" fill="${o.fill||'#1f2937'}" text-anchor="${o.a||'start'}" font-family="${SF}"${o.halo?' stroke="#fff" stroke-width="3.5" paint-order="stroke"':''}>${esc(s)}</text>`;
const rect=(x,y,w,h,fill,stroke,o={})=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${o.rx??6}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${o.sw||1.3}"`:''}${o.dash?' stroke-dasharray="5 4"':''}/>`;
const chipc=(x,y,t,col,tint,w)=>{w=w||Math.round(t.length*7.4+16);return rect(x,y,w,22,tint,col,{rx:11})+T(x+w/2,y+15.5,t,{a:'middle',fs:12.5,w:700,fill:col});};
const ticks=(a,b,st)=>{const r=[];for(let v=a;v<=b+1e-9;v+=st)r.push(+v.toFixed(6));return r;};
const CC=k=>KM.cols[k%KM.cols.length];

/* a square scatter plot. o: pts, a (cluster of each point or null), cent (centres, drawn as squares), old (earlier centres, hollow), moves (arrows old to new), links, x0 y0 w h */
function kmPlot(o){
  const x0=o.x0??52,y0=o.y0??28,w=o.w??340,h=o.h??340,xa=0,xb=11,ya=0,yb=11,X=v=>x0+(v-xa)/(xb-xa)*w,Y=v=>y0+h-(v-ya)/(yb-ya)*h;
  let s=rect(x0,y0,w,h,'#fff','#CBD5E1',{rx:2});
  for(const v of ticks(0,10,2))s+=`<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y0+h}" stroke="#E2E8F0"/>`+T(X(v),y0+h+15,v,{a:'middle',fs:11.5,fill:'#64748B'})+`<line x1="${x0}" y1="${Y(v)}" x2="${x0+w}" y2="${Y(v)}" stroke="#E2E8F0"/>`+T(x0-6,Y(v)+4,v,{a:'end',fs:11.5,fill:'#64748B'});
  s+=T(x0+w/2,y0+h+34,'x',{a:'middle',fs:13,w:600,fill:'#475569'})+T(x0-30,y0+h/2,'y',{a:'middle',fs:13,w:600,fill:'#475569'});
  for(const l of o.links||[])s+=`<line x1="${X(l.from.x)}" y1="${Y(l.from.y)}" x2="${X(l.to.x)}" y2="${Y(l.to.y)}" stroke="${l.col}" stroke-width="1.6" stroke-dasharray="${l.dash===false?'':'5 4'}"/>`;
  (o.moves||[]).forEach(m=>{if(Math.hypot(m.from.x-m.to.x,m.from.y-m.to.y)>.05)s+=`<line x1="${X(m.from.x)}" y1="${Y(m.from.y)}" x2="${X(m.to.x)}" y2="${Y(m.to.y)}" stroke="${m.col}" stroke-width="2.2"/>`;});
  (o.pts||[]).forEach((p,i)=>{const k=o.a?o.a[i]:-1,c=k>=0?CC(k):{col:'#64748B',tint:'#F1F5F9'},cx=X(p.x),cy=Y(p.y);
    s+=`<circle cx="${cx}" cy="${cy}" r="${o.pr||11}" fill="${c.tint}" stroke="${c.col}" stroke-width="1.8"/>`+T(cx,cy+4,p.n.replace('A',''),{a:'middle',fs:11,w:700,fill:c.col});});
  const sq=(c,k,hollow)=>{const cx=X(c.x),cy=Y(c.y),cl=CC(k);return `<rect x="${cx-9}" y="${cy-9}" width="18" height="18" transform="rotate(45 ${cx} ${cy})" fill="${hollow?'#fff':cl.col}" stroke="${hollow?cl.col:'#fff'}" stroke-width="${hollow?2:1.6}"${hollow?' stroke-dasharray="3 2"':''}/>`;};
  (o.old||[]).forEach((c,k)=>s+=sq(c,k,true));
  (o.cent||[]).forEach((c,k)=>{s+=sq(c,k,false)+T(X(c.x)+15,Y(c.y)-12,kmName(k),{fs:12.5,w:800,fill:CC(k).col,halo:1});});
  return s;}

/* a table drawn in the picture. cols: [{h,x,a}], rows: [{c:[cell],fill,b}] a cell is a string or {t,col,b} */
function tbl(x,y,cols,rows,o={}){
  const rh=o.rh||30,W=o.w||480;let s=rect(x,y,W,26,'#F1F5F9',null,{rx:6});
  cols.forEach(c=>s+=T(x+c.x,y+17.5,c.h,{a:c.a||'start',fs:11.5,w:700,fill:'#64748B'}));
  rows.forEach((r,i)=>{const yy=y+30+i*rh;if(r.fill)s+=rect(x,yy,W,rh-2,r.fill,r.stroke||null,{rx:6});
    cols.forEach((c,j)=>{const v=r.c[j];if(v==null)return;const t=typeof v==='object'?v.t:v;
      if(typeof v==='object'&&v.chip)s+=chipc(x+c.x-(c.a==='middle'?Math.round(t.length*3.7+8):0),yy+rh/2-12,t,v.col,v.fill);
      else s+=T(x+c.x,yy+rh/2+4,t,{a:c.a||'start',fs:o.fs||13,w:r.b||(typeof v==='object'&&v.b)?700:500,fill:typeof v==='object'&&v.col||r.col||'#1f2937'});});});
  return s;}
const clusterChip=k=>({t:kmName(k),chip:1,col:CC(k).col,fill:CC(k).tint});
const members=(a,k)=>KM.pts.filter((_,i)=>a[i]===k);
const KP=KM.pts;

function dIntro(){
  let s=kmPlot({pts:KP});
  s+=T(450,44,'The idea in three moves',{fs:16,w:700,fill:'#334155'});
  [['1','Pick','K starting centres (centroids).'],['2','Assign','every point to its nearest centre.'],['3','Update','each centre to the mean of its points. Repeat 2 and 3.']].forEach(([n,a,b],i)=>{const y=68+i*74;
    s+=`<circle cx="470" cy="${y+22}" r="17" fill="${TEAL}"/>`+T(470,y+28,n,{a:'middle',fs:16,w:800,fill:'#fff'})+T(500,y+18,a,{fs:16,w:700,fill:TEAL})+T(500,y+40,b,{fs:14,fill:'#334155'});});
  s+=rect(450,300,480,92,'#F8FAFC','#CBD5E1')+T(466,326,'No labels are given.',{fs:14.5,w:700,fill:'#334155'})+T(466,348,'K-Means finds groups on its own, so it is an unsupervised',{fs:13.5,fill:'#475569'})+T(466,368,'method. We stop when no point changes its group.',{fs:13.5,fill:'#475569'});
  return s;}
function dData(){
  return kmPlot({pts:KP})+tbl(440,30,[{h:'POINT',x:16},{h:'x',x:190,a:'end'},{h:'y',x:290,a:'end'}],KP.map(p=>({c:[p.n,String(p.x),String(p.y)]})),{rh:34,w:300,fs:14})+T(760,60,'8 points, 2 features',{fs:14,w:700,fill:'#334155'})+T(760,84,'We want K = 3 groups.',{fs:13.5,fill:'#475569'})+T(760,106,'Every distance is Euclidean.',{fs:13.5,fill:'#475569'});}
function dInit(c){
  let s=kmPlot({pts:KP,cent:c});
  s+=T(440,44,'Starting centres: the first three we choose',{fs:15.5,w:700,fill:'#334155'});
  c.forEach((p,k)=>{const y=64+k*66;s+=rect(440,y,480,54,CC(k).tint,CC(k).col,{rx:10,sw:1.6})+T(458,y+23,kmName(k)+' = '+KP[KM.init[k]].n,{fs:15,w:800,fill:CC(k).col})+T(458,y+43,'centre at ('+p.x+', '+p.y+')',{fs:13.5,fill:'#334155'});});
  return s+T(440,288,'Any K points can start. A common choice is K points taken',{fs:13,fill:'#475569'})+T(440,308,'from the data, as here. A different start can give a',{fs:13,fill:'#475569'})+T(440,328,'different final answer (see the last step).',{fs:13,fill:'#475569'});}
function dDist(c,p){
  const ds=c.map(q=>kmD(p,q)),b=ds.indexOf(Math.min(...ds));
  let s=kmPlot({pts:KP,cent:c,links:c.map((q,k)=>({from:p,to:q,col:CC(k).col}))});
  s+=T(440,44,'Distance from '+p.n+' ('+p.x+', '+p.y+') to each centre',{fs:15.5,w:700,fill:'#334155'});
  c.forEach((q,k)=>{const y=62+k*70,win=k===b;s+=rect(440,y,480,60,win?CC(k).tint:'#F8FAFC',win?CC(k).col:'#CBD5E1',{rx:10,sw:win?2:1.2})+T(456,y+25,kmName(k)+' at ('+q.x+', '+q.y+')',{fs:13.5,w:700,fill:CC(k).col})+T(456,y+47,`√((${p.x}−${q.x})² + (${p.y}−${q.y})²) = √${(p.x-q.x)**2+(p.y-q.y)**2} = ${kmF(ds[k],2)}`,{fs:14,w:win?800:500,fill:'#1f2937'});if(win)s+=T(904,y+36,'smallest',{a:'end',fs:12.5,w:800,fill:CC(k).col});});
  return s+resultBox(440,284,480,`${p.n} joins ${kmName(b)}`,CC(b).col,CC(b).tint);}
const resultBox=(x,y,w,t,col,tint)=>rect(x,y,w,44,tint,col,{rx:10,sw:1.8})+T(x+w/2,y+28,t,{a:'middle',fs:16,w:800,fill:col});
function dAssign(it,t){
  const K=it.cent.length;
  let s=kmPlot({pts:KP,a:it.a,cent:it.cent});
  const cols=[{h:'POINT',x:12},{h:'x, y',x:98},...it.cent.map((_,k)=>({h:'d→'+kmName(k),x:238+k*66,a:'end'})),{h:'GROUP',x:400,a:'middle'}];
  const rows=KP.map((p,i)=>{const m=Math.min(...it.d[i]);return{c:[p.n,`${p.x}, ${p.y}`,...it.d[i].map(v=>({t:kmF(v,2),b:Math.abs(v-m)<1e-9,col:Math.abs(v-m)<1e-9?CC(it.a[i]).col:'#64748B'})),clusterChip(it.a[i])]};});
  s+=tbl(420,24,cols,rows,{rh:33,w:510,fs:13});
  return s+T(428,SH-24,t,{fs:12.5,fill:'#64748B'});}
function dUpdate(it,t){
  const K=it.cent.length;
  let s=kmPlot({pts:KP,a:it.a,old:it.cent,cent:it.next,moves:it.cent.map((c,k)=>({from:c,to:it.next[k],col:CC(k).col}))});
  it.next.forEach((n,k)=>{const m=members(it.a,k),y=26+k*112;
    s+=rect(420,y,510,102,CC(k).tint,CC(k).col,{rx:10,sw:1.6})+T(436,y+24,kmName(k)+': '+m.map(p=>p.n).join(', ')+'  ('+m.length+' point'+(m.length===1?'':'s')+')',{fs:14,w:800,fill:CC(k).col});
    if(!m.length){s+=T(436,y+56,'No points, so the centre stays where it is.',{fs:13.5});return;}
    s+=T(436,y+52,'x = ('+m.map(p=>p.x).join(' + ')+') ÷ '+m.length+' = '+kmF(n.x,2),{fs:14.5,w:600})+T(436,y+76,'y = ('+m.map(p=>p.y).join(' + ')+') ÷ '+m.length+' = '+kmF(n.y,2),{fs:14.5,w:600});
    s+=T(912,y+66,'new '+kmName(k)+' = ('+kmF(n.x,2)+', '+kmF(n.y,2)+')',{a:'end',fs:13.5,w:800,fill:CC(k).col});});
  return s+T(428,SH-6,t,{fs:12.5,fill:'#64748B'});}
function dFinal(f,run){
  let s=kmPlot({pts:KP,a:f.a,cent:f.cent});
  f.cent.forEach((c,k)=>{const m=members(f.a,k),sse=m.reduce((q,p)=>q+kmD(p,c)**2,0),y=26+k*100;
    s+=rect(420,y,510,90,CC(k).tint,CC(k).col,{rx:10,sw:1.6})+T(436,y+24,kmName(k)+' = ('+kmF(c.x,2)+', '+kmF(c.y,2)+')',{fs:14.5,w:800,fill:CC(k).col})+T(436,y+48,'points: '+m.map(p=>p.n).join(', '),{fs:13.5})+T(436,y+72,'squared distances added: '+kmF(sse,2),{fs:13.5,w:600,fill:'#334155'});});
  return s+resultBox(420,330,510,'Total error (SSE) = '+kmF(f.sse,2)+', found in '+(run.its.length-1)+' rounds',TEAL,'#F0FDFA');}
function dElbow(rows){
  const x0=60,y0=40,w=420,h=290,mx=Math.max(...rows.map(r=>r.sse))*1.08,X=k=>x0+(k-1)/5*w,Y=v=>y0+h-v/mx*h;
  let s=rect(x0,y0,w,h,'#fff','#CBD5E1',{rx:2});
  for(const v of ticks(0,100,25))s+=`<line x1="${x0}" y1="${Y(v)}" x2="${x0+w}" y2="${Y(v)}" stroke="#E2E8F0"/>`+T(x0-6,Y(v)+4,v,{a:'end',fs:11.5,fill:'#64748B'});
  s+=`<polyline fill="none" stroke="${TEAL}" stroke-width="2.4" points="${rows.map(r=>X(r.k)+','+Y(r.sse)).join(' ')}"/>`;
  rows.forEach(r=>{const el=r.k===3;s+=`<circle cx="${X(r.k)}" cy="${Y(r.sse)}" r="${el?8:6}" fill="${el?'#F59E0B':'#fff'}" stroke="${TEAL}" stroke-width="2.2"/>`+T(X(r.k),y0+h+18,r.k,{a:'middle',fs:12.5,fill:'#475569'});});
  s+=T(x0+w/2,y0+h+40,'K (number of groups)',{a:'middle',fs:13,w:600,fill:'#475569'})+T(x0,y0-12,'Total error (SSE) for each K',{fs:13.5,w:700,fill:'#334155'});
  s+=tbl(530,40,[{h:'K',x:30,a:'middle'},{h:'SSE',x:200,a:'end'},{h:'DROP',x:360,a:'end'}],rows.map((r,i)=>({c:[String(r.k),kmF(r.sse,2),i?'−'+kmF(rows[i-1].sse-r.sse,2):'-'],fill:r.k===3?'#FEF3C7':null,b:r.k===3})),{rh:34,w:380,fs:14});
  return s+T(530,SH-48,'The curve bends (the elbow) at K = 3:',{fs:13.5,w:700,fill:'#B45309'})+T(530,SH-26,'adding more groups after it helps much less.',{fs:13.5,fill:'#475569'});}
function dLimits(A,B){
  let s='';
  [[A,'Start A: A1, A4, A7'],[B,'Start B: A2, A3, A5']].forEach(([r,t],j)=>{const f=r.final,x0=40+j*300;
    s+=T(x0+150,22,t,{a:'middle',fs:14,w:800,fill:TEAL})+kmPlot({pts:KP,a:f.a,cent:f.cent,x0:x0,y0:32,w:260,h:260,pr:9})+T(x0+130,362,'SSE = '+kmF(f.sse,2),{a:'middle',fs:15,w:800,fill:j?'#B42318':TEAL});});
  s+=rect(660,40,270,250,'#F8FAFC','#CBD5E1',{rx:12})+T(676,68,'K-Means can be unlucky',{fs:15,w:800,fill:'#334155'});
  ['The result depends on the','starting centres. Run it several','times and keep the lowest SSE.','','It also needs K in advance,','likes round groups, is pulled by','outliers, and needs scaled features.'].forEach((l,i)=>s+=T(676,96+i*22,l,{fs:13.2,fill:'#334155'}));
  return s+T(40,SH-30,'Both runs used the same data and the same method. Only the starting centres were different.',{fs:12.5,fill:'#64748B'});}

function buildSteps(){
  const run=kmRun(KP,KM.init),runB=kmRun(KP,KM.initB),its=run.its,c0=its[0].cent,P=KP[1],st=[],ls=makeLearn(),L=ls.L;
  const step=(ph,title,path,what,res,say,svg,lr)=>st.push({ph,title,path,what,res,say,svg,lr:lr||[],ops:{key:[]}});
  const dtex=(p,c,k)=>String.raw`d(${p.n},C_${k+1})=\sqrt{(${p.x}-${kmF(c.x)})^2+(${p.y}-${kmF(c.y)})^2}=\sqrt{${kmF((p.x-c.x)**2+(p.y-c.y)**2,2)}}=${kmF(kmD(p,c),2)}`;
  const f=run.final,nIt=its.length-1,nm=k=>kmName(k);
  const elbow=[1,2,3,4,5,6].map(k=>({k,sse:kmRun(KP,kmSpread(KP,k)).final.sse}));

  step('S','What is K-Means?','Find K groups in data that has no labels',
    ['**K-Means clustering** splits data into **K groups** (clusters) so that points in the same group are close to each other.','Our data: 8 points, each with two numbers (x, y). Nobody told us which point belongs to which group.','The method repeats two simple moves: **assign** every point to the nearest centre, then **move** every centre to the middle of its points.',],
    [String.raw`\text{centre of a group}=\text{mean of its points}`,String.raw`\text{point}\to\text{group with the nearest centre}`],
    'Compare with KNN: KNN needs labelled data and asks neighbours. K-Means needs no labels and finds the groups itself.',dIntro(),
    L('km','K-Means clustering','A method that splits unlabelled points into K groups by repeating assign and update.','It is the standard first method for finding groups, for example customer segments.')
    .concat(L('unsup','Unsupervised learning','Learning patterns from data that has no labels.','There is no right answer to copy, so we judge the groups by how tight they are.')));

  step('F','The data and K','Eight points and K = 3',
    ['Here is the question we will solve by hand: **group these 8 points into K = 3 clusters** using **Euclidean distance**.','The points are '+KP.map(p=>`${p.n}(${p.x}, ${p.y})`).join(', ')+'.','K is chosen by us before we start. Later we see how to choose it.'],
    [String.raw`\text{points}=\{${KP.map(p=>`${p.n}(${p.x},${p.y})`).join(',\\;')}\}`,String.raw`K=3`],
    'Write the points in a table first. Every later step is arithmetic on this table.',dData(),
    L('k','K','The number of groups we ask for.','K-Means cannot guess K: too small mixes different groups, too large splits one group.')
    .concat(L('feat','Feature','A measured number that describes a point. Here x and y.','Distance is computed from the features, so they decide what counts as similar.')));

  step('F','Step 1: choose the starting centres','Take A1, A4 and A7 as C1, C2 and C3',
    ['We need K = 3 starting centres. Take three of the data points: **A1(2, 10)** as C1, **A4(5, 8)** as C2 and **A7(1, 2)** as C3.','A centre is called a **centroid**. It does not have to be a data point later: after the first update it will be the average of a group.'],
    [String.raw`C_1=(${c0[0].x},${c0[0].y}),\;C_2=(${c0[1].x},${c0[1].y}),\;C_3=(${c0[2].x},${c0[2].y})`],
    'The starting centres are usually picked at random. An exam question normally tells you which points to use.',dInit(c0),
    L('cent','Centroid','The centre of a group: the mean of all its points.','The centroid is what a group is summarised by, and it moves in every round.'));

  step('F','Euclidean distance: one point','How far is A2 from each centre?',
    ['To assign a point we measure its distance to **every** centre. Take **A2(2, 5)**.','Euclidean distance: square the difference in x, square the difference in y, add, take the square root.',`The smallest distance wins: A2 is closest to **${nm(kmAssign([P],c0).a[0])}**, so it will join that group.`],
    [String.raw`d(p,C)=\sqrt{(x_p-x_C)^2+(y_p-y_C)^2}`,dtex(P,c0[0],0),dtex(P,c0[1],1),dtex(P,c0[2],2)],
    'Only the order of the distances matters, so some people skip the square root and compare the sums. We keep it to avoid mistakes.',dDist(c0,P),
    L('euc','Euclidean distance','The length of the straight line between two points.','It is the usual meaning of "close" for numeric data.'));

  its.forEach((it,t)=>{
    const n=t+1,first=t===0,last=it.same,ch=t?it.a.map((v,i)=>v!==its[t-1].a[i]).filter(Boolean).length:null;
    const rowsTex=[0,1,2].map(i=>KP[i]);
    step('F',`Round ${n}: assign each point`,last?'Nothing moves, so we stop':first?'Distance from all 8 points to all 3 centres':`Use the centres from round ${n-1}`,
      first?['Repeat the distance calculation for **all 8 points** and **all 3 centres**: 24 numbers.','In each row the **smallest** distance (coloured) decides the group.',`Result: ${[0,1,2].map(k=>`${nm(k)} = {${members(it.a,k).map(p=>p.n).join(', ')}}`).join(', ')}.`]:
      last?[`The centres are ${it.cent.map((c,k)=>`${nm(k)}(${kmF(c.x,2)}, ${kmF(c.y,2)})`).join(', ')}.`,'We assign every point again. **No point changed its group**, so the centres would not move any more.','The algorithm has **converged**. The groups of round '+(n-1)+' are the final answer.']:
      [`The centres are now ${it.cent.map((c,k)=>`${nm(k)}(${kmF(c.x,2)}, ${kmF(c.y,2)})`).join(', ')}.`,`Measure all 24 distances again. **${ch} point${ch===1?'':'s'}** changed group.`,`Groups: ${[0,1,2].map(k=>`${nm(k)} = {${members(it.a,k).map(p=>p.n).join(', ')}}`).join(', ')}.`],
      first?[dtex(rowsTex[0],it.cent[0],0),dtex(rowsTex[2],it.cent[1],1),String.raw`\text{SSE}=\sum_i d(p_i,C_{\text{group}(i)})^2=${kmF(it.sse,2)}`]:[dtex(KP[3],it.cent[1],1),dtex(KP[7],it.cent[0],0),String.raw`\text{SSE}=${kmF(it.sse,2)}`],
      last?'In an exam, writing "assignment unchanged, so converged" earns the last mark.':first?'Write the 8 × 3 distances in a table, then underline the smallest number in every row.':'Only points near the border between two groups ever change.',
      dAssign(it,'Coloured number = smallest distance in the row. SSE this round: '+kmF(it.sse,2)),
      first?L('assign','Assignment step','Give each point to the group whose centre is nearest.','This is the step that uses the distance.').concat(L('sse','SSE (inertia)','The sum of squared distances from every point to its own centre.','A smaller SSE means tighter groups. K-Means tries to lower it in every round.')):[]);
    if(!last)step('F',`Round ${n}: move the centres`,'Each centre becomes the mean of its points',
      [`Now move each centre to the **mean** of the points in its group.`,`${[0,1,2].map(k=>`${nm(k)}: ${members(it.a,k).map(p=>p.n).join(', ')}`).join('; ')}.`,`New centres: ${it.next.map((c,k)=>`${nm(k)}(${kmF(c.x,2)}, ${kmF(c.y,2)})`).join(', ')}.`],
      [0,1,2].map(k=>{const m=members(it.a,k);return m.length?String.raw`C_${k+1}=\left(\dfrac{${m.map(p=>p.x).join('+')}}{${m.length}},\dfrac{${m.map(p=>p.y).join('+')}}{${m.length}}\right)=(${kmF(it.next[k].x,2)},${kmF(it.next[k].y,2)})`:String.raw`C_${k+1}\text{ keeps its place}`;}),
      'The mean is the point that makes the squared distances in that group as small as possible. That is why K-Means uses it.',
      dUpdate(it,'Hollow diamond = old centre, filled = new centre. Arrows show how far each moved.'),
      t===0?L('upd','Update step','Move every centre to the mean of its points.','After this step the centres sit in the middle of their groups, so distances shrink.'):[]);});

  step('F','The final answer','Three groups, total error '+kmF(f.sse,2),
    [`After ${nIt} rounds the groups stop changing.`,`Final groups: ${[0,1,2].map(k=>`${nm(k)} = {${members(f.a,k).map(p=>p.n).join(', ')}}`).join(', ')}.`,`Final centres: ${f.cent.map((c,k)=>`${nm(k)}(${kmF(c.x,2)}, ${kmF(c.y,2)})`).join(', ')}.`,`SSE fell from ${kmF(its[0].sse,2)} in round 1 to ${kmF(f.sse,2)}: every round either lowers it or leaves it the same.`],
    [String.raw`\text{SSE}_{1}=${kmF(its[0].sse,2)}\;\to\;\text{SSE}_{${nIt}}=${kmF(f.sse,2)}`,...[0,1,2].map(k=>String.raw`C_${k+1}=(${kmF(f.cent[k].x,2)},${kmF(f.cent[k].y,2)})`)],
    'To report a K-Means answer, give the groups, the final centres and (if asked) the SSE.',dFinal(f,run));

  step('F','How to choose K','The elbow method',
    ['K is not learned. We **try several K**, compute the SSE for each and look at the curve.','SSE always falls when K grows (K = 8 would give SSE = 0, one point per group). We look for the **elbow**: where the drop suddenly gets small.',`Here SSE falls from ${kmF(elbow[1].sse,1)} (K = 2) to ${kmF(elbow[2].sse,1)} (K = 3), then only to ${kmF(elbow[3].sse,1)} (K = 4). The elbow is at **K = 3**.`],
    [String.raw`\text{SSE}(K=1,\dots,6)=${elbow.map(r=>kmF(r.sse,1)).join(',\\;')}`],
    'Each K here was started from far-apart points so the chart is the same every time. The best K is also a matter of what the groups are for.',dElbow(elbow),
    L('elbow','Elbow method','Pick K where the SSE curve bends and stops dropping fast.','It gives a simple, visual way to choose K.'));

  step('F','Limits of K-Means','The start matters',
    [`Run the same question again, but start from **A2, A3 and A5**. The method also converges, but to a worse answer: SSE = **${kmF(runB.final.sse,2)}** instead of **${kmF(f.sse,2)}**.`,'So the result depends on the starting centres. In practice we run K-Means many times and keep the lowest SSE (the idea behind K-Means++).','K-Means also needs K in advance, prefers round groups of similar size, is pulled by outliers and needs features on the same scale.'],
    [String.raw`\text{start A: SSE}=${kmF(f.sse,2)}\qquad\text{start B: SSE}=${kmF(runB.final.sse,2)}`],
    'Scaling matters here just as in KNN: a feature measured in thousands would hide a feature measured in ones.',dLimits(run,runB));
  return st;}
