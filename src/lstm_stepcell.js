/* ================= LSTM Step by step: one large cell diagram, lit part by part =================
   Cell state runs along the top, the four gate columns sit under it, the read-out and loss sit above the cell.
   GRU still uses the grid diagram; ?view=grid shows the grid for LSTM too. */
const lsCell=()=>CELLVIEW&&S.cfg.cell==='lstm';
const LG={f:200,i:360,g:520,o:690},LK=['f','i','g','o'],LN={f:'sf',i:'si',g:'sg',o:'so'};
const lsGate=k=>['w:x_'+k,'w:h_'+k,'cat_'+k,'b_'+k,'w:b_'+k,'w:cat_'+k,LN[k]];
const LS_WRITE=['w:i','w:g','muli','w:ig'],LS_OUT=['w:hmo','mo','w:uf','oact','w:fy','y'];

/* which parts this step uses, and the colour the explainer gives to each of them */
function lsParts(cur,t){
  const on=new Set(),tint={},ph=cur.ph,title=cur.title,act=cur.act||[];
  const add=(ids,c)=>ids.forEach(id=>{on.add(id);if(c)tint[id]=c;});
  const has=(a,T=t)=>act.includes(`a:${a}:${T}`);
  if(ph==='F'){
    const k=LK.find(q=>(cur.gives||[]).includes(`${q}:${t}:0`));
    if(k&&has('xg')){add(['x','w:x_'+k],PC.a);add(['hprev','w:h_'+k],PC.b);add(['b_'+k,'w:b_'+k],PC.bias);add(['cat_'+k,'w:cat_'+k,LN[k]]);}
    else if(has('gc')){add(['cprev','w:c0','mulf','w:f','sf'],PC.a);add(['si','sg',...LS_WRITE],PC.c);add(['w:c1','addc','w:c2']);}
    else if(has('ch')){add(['so','w:o'],PC.a);add(['addc','w:c2','w:ct','tanhc','w:th'],PC.c);add(['mulh','w:ho','ht']);}
    else if(has('hu')){add(['ht','w:hmo'],PC.c);add(['mo','w:uf','oact','w:fy','y']);}
    else if(has('yl'))add(['y','w:yl','loss','tg','w:tl'],PC.loss);
  }else if(ph==='B'){
    if(/^Gradient t=/.test(title)){
      if(has('hu')){add(['ht'],PC.c);add(['w:hmo','mo'],PC.g);}
      else{add(['x'],PC.a);add(['hprev'],PC.b);for(const k of LK){add(['w:x_'+k],PC.a);add(['w:h_'+k],PC.b);add(['cat_'+k,'b_'+k,'w:b_'+k],PC.g);}}
    }else if(/error at the output/.test(title))add(['loss','w:yl','y','w:fy','oact','w:uf','mo']);
    else if(/error arriving/.test(title)){add(['ht']);if(has('hu'))add(['mo','w:hmo'],PC.c);if(has('hg',t+1))add(['hnext','w:hnext'],PC.b);}
    else if(/output gate/.test(title)){add(['ht','w:ho','mulh'],PC.a);add(['tanhc','w:th'],PC.c);add(['w:o','so']);}
    else if(/cell state/.test(title)){add(['ht','w:ho','mulh','w:th','tanhc','w:ct','w:c2'],PC.c);add(['addc']);if(has('cc',t+1))add(['cnext','w:cnext'],PC.a);}
    else if(/forget, input/.test(title)){add(['addc','w:c1','mulf','w:f','sf','cprev','w:c0'],PC.a);add(['muli','w:ig','w:i','si','w:g','sg'],PC.c);}
  }
  return{on,tint};
}

function paintCellLSTM(cur,cs,M,th,G,showG){
  const cfg=S.cfg,{T,H,C}=cfg,outs=outSteps(cfg),f=scFocus(cur),phase=cur.ph,back=phase==='B';
  let t=f.t;const whole=!t;
  if(!t)t=phase==='B'||phase==='S'?1:T;
  const tt=t,ti=t-1,oh=outs.includes(ti);
  let on=new Set(),tint={};
  const shared=['cat_f','cat_i','cat_g','cat_o','b_f','b_i','b_g','b_o','mo'];
  if(!whole)({on,tint}=lsParts(cur,tt));
  else if(phase==='U'||back){on=new Set(shared);const c=phase==='U'?PC.bias:PC.g;shared.forEach(id=>tint[id]=c);}
  else if(phase==='F'){on=new Set(['loss']);tint.loss=PC.loss;}
  /* parts already calculated at this time step */
  const any=(p,T_,n)=>[...Array(n).keys()].some(i=>cs.vis.has(`${p}:${T_}:${i}`));
  const done=new Set(['x','cprev']),mark=ids=>ids.forEach(v=>done.add(v));
  if(tt===1||any('h',tt-1,H))mark(['hprev']);
  for(const k of LK)if(any(k,tt,H))mark(lsGate(k));
  if(any('c',tt,H))mark(['w:c0','mulf','w:f',...LS_WRITE,'w:c1','addc','w:c2','w:cnext','cnext']);
  if(any('h',tt,H))mark(['w:ct','tanhc','w:th','w:o','mulh','w:ho','ht',...(tt<T?['w:hnext','hnext']:[])]);
  if(oh&&any('u',tt,C))mark(['w:hmo','mo']);
  if(oh&&any('y',tt,C))mark(['w:uf','oact','w:fy','y','tg']);
  if(oh&&cs.vis.has(`l:${tt}`))mark(['w:yl','loss','w:tl']);
  const D=scDraw({on,done,back,tint,cf:13.5});

  /* values (only what has been calculated) and gradients (only what backward has reached) */
  const few=H>2?2:H;
  const full=a=>a.map(v=>N(v)).join(', ');
  const part=(p,T_,a,seen,max)=>[...a.keys()].some(i=>seen.has(`${p}:${T_}:${i}`))?scVec(a,i=>seen.has(`${p}:${T_}:${i}`),max):'';
  const val=(label,p,a,max=few)=>{const v=part(p,tt,a,cs.vis,max);return v?label+v:'';};
  const grd=(label,p,a,max=few)=>{if(!showG||!a)return'';const v=part(p,tt,a,cs.gv,max);return v?label+v:'';};
  const stepNow=steps[S.i].title,st_=G.steps[ti];
  const seenGrad=rx=>showG&&steps.slice(0,S.i+1).some(s=>s.ph==='B'&&rx.test(s.title));

  let s=scDefs(Object.values(PC));
  s+=scStrip(cfg,whole?0:tt,cs,phase,540);
  s+=`<g transform="translate(50,104)">`;
  s+=`<rect x="100" y="40" width="820" height="362" rx="34" fill="#F4F7FB" stroke="${SC.line}" stroke-width="1.5"/>`;
  for(const [x,w,fill,name] of [[140,130,'#FFF8E6','FORGET'],[296,296,'#EEF9F3','INPUT'],[622,252,'#F3EFFD','OUTPUT']])
    s+=`<rect x="${x}" y="96" width="${w}" height="224" rx="18" fill="${fill}" stroke="#E1E7EF" stroke-width="1.2"/><text x="${name==='OUTPUT'?778:x+w/2}" y="${name==='OUTPUT'?308:114}" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.6" fill="#8A97A8">${name}</text>`;
  s+=`<text x="116" y="391" font-size="13.5" font-weight="600" fill="${SC.mut}">LSTM cell · t = ${tt}</text>`;

  /* wires: unlit first so that the lit ones stay on top where paths share a segment */
  const W=[];const wire=(id,pts,col,w)=>W.push([id,pts,col,w]);
  for(const k of LK){const x=LG[k];
    wire('w:h_'+k,[[62,345],[x-24,345],[x-24,306]],SC.h);
    wire('w:x_'+k,[[360,421],[360,372],[x,372],[x,306]],SC.x);
    wire('w:b_'+k,[[x+24,315],[x+24,306]],SC.ink,2);
    wire('w:cat_'+k,[[x,275],[x,241]],SC.ink,2.5);}
  wire('w:c0',[[64,70],[183,70]],SC.h,5);wire('w:c1',[[217,70],[491,70]],SC.h,5);wire('w:c2',[[549,70],[830,70]],SC.h,5);
  wire('w:cnext',[[830,70],[949,70]],SC.h,5);
  wire('w:f',[[200,191],[200,87]],SC.ink);
  wire('w:i',[[360,191],[360,140],[503,140]],SC.ink);wire('w:g',[[520,193],[520,157]],SC.ink);wire('w:ig',[[520,123],[520,87]],SC.ink);
  wire('w:ct',[[830,70],[830,116]],SC.h);wire('w:th',[[830,162],[830,198]],SC.ink);wire('w:o',[[713,215],[813,215]],SC.ink);
  wire('w:ho',[[830,232],[830,345],[861,345]],SC.out);wire('w:hnext',[[899,345],[950,345]],SC.out);
  if(oh){wire('w:hmo',[[880,326],[880,-14],[787,-14]],SC.out);const sg=cfg.out==='sigmoid';wire('w:uf',[[655,-14],[sg?584:603,-14]],SC.ink);wire('w:fy',[[sg?538:517,-14],[450,-14]],SC.ink);
    wire('w:yl',[[410,-14],[340,-14]],SC.loss);wire('w:tl',[[188,-14],[260,-14]],SC.ink);}
  const rank=id=>on.has(id)?2:done.has(id)?1:0;
  s+=W.sort((a,b)=>rank(a[0])-rank(b[0])).map(w=>D.wire(...w)).join('');

  const op=(id,x,y,sym,fill)=>{const q=D.st(id);return`<g data-p="${id}">${q==='on'?`<circle data-lit="1" cx="${x}" cy="${y}" r="23" fill="none" stroke="${D.lit(id)}" stroke-width="5" opacity=".85"/>`:''}<g opacity="${q==='on'?1:q==='done'?.75:.25}"><circle cx="${x}" cy="${y}" r="17" fill="${fill||'#fff'}" stroke="${fill?'#fff':'#8EA3BC'}" stroke-width="2.5"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="22" font-weight="700" fill="${fill?'#fff':'#3C5068'}">${sym}</text></g></g>`;};

  /* inputs */
  s+=D.circ('x',360,440,19,SC.x,'x',String(tt));
  s+=D.chip(390,445,'start',scVec(th.x[ti],()=>true,3),'',on.has('x'),'x = '+full(th.x[ti]));
  const hp=tt===1?scVec(Array(H).fill(0),()=>true,few):part('h',tt-1,M.h[ti],cs.vis,few);
  const cp=tt===1?scVec(Array(H).fill(0),()=>true,few):part('c',tt-1,M.c[ti],cs.vis,few);
  const toPrevH=showG&&ti>0&&seenGrad(new RegExp(`^Gradient t=${tt}: contributions`))?'δ '+scVec(st_.dhPrev,()=>true,few):'';
  const toPrevC=showG&&ti>0&&seenGrad(new RegExp(`^Backward t=${tt}: forget`))?'δ '+scVec(st_.dcPrev,()=>true,few):'';
  s+=D.circ('hprev',45,345,19,SC.h,'h',String(tt-1));s+=D.chip(45,383,'middle',hp,toPrevH,on.has('hprev'),'h(t−1)');
  s+=D.circ('cprev',45,70,19,SC.h,'c',String(tt-1));s+=D.chip(45,107,'middle',cp,toPrevC,on.has('cprev'),'c(t−1)');

  /* the four gate columns: weighted sum, bias, activation */
  const gname={f:'f = ',i:'i = ',g:'c̃ = ',o:'o = '};
  for(const k of LK){const x=LG[k];
    s+=D.box('cat_'+k,x,290,70,28,'#5B7A99','+','#fff',20);
    s+=D.circ('b_'+k,x+24,325,10,'#DB2777','b');
    s+=k==='g'?D.box(LN[k],x,215,56,42,SC.tan,'tanh'):D.circ(LN[k],x,215,23,SC.sig,'σ');
    const a=M.G[ti][k],v=val(gname[k],k,a),g=grd('δ ',k,st_.dpost[k]);
    if(k==='o')s+=D.chip(664,248,'end',v,g,on.has(LN[k]),'output gate: '+full(a));
    else s+=D.chip(x+10,162,'start',v,g,on.has(LN[k]),GN[k]+': '+full(a));}

  /* cell state belt */
  s+=op('mulf',200,70,'×','#3B82F6')+op('addc',520,70,'+')+op('muli',520,140,'×','#3B82F6');
  s+=D.chip(553,98,'start',val('c = ','c',M.c[tt]),grd('δc ','c',st_.dc),on.has('addc'),'cell state: '+full(M.c[tt]));
  /* output gate side */
  s+=D.box('tanhc',830,140,56,42,SC.tan,'tanh');
  s+=op('mulh',830,215,'×','#3B82F6');
  s+=D.circ('ht',880,345,19,SC.out,'h',String(tt));
  s+=D.chip(868,383,'middle',val('h = ','h',M.h[tt]),grd('δh ','h',st_.dh),on.has('ht'),'hidden state: '+full(M.h[tt]));
  /* to / from the next time step */
  s+=D.circ('cnext',968,70,18,SC.h,'c',String(tt));
  s+=D.circ('hnext',968,345,18,SC.out,'h',String(tt));
  s+=D.chip(968,107,'middle',tt<T?'to t = '+(tt+1):'last step','',on.has('cnext'));
  if(back&&tt<T&&on.has('cnext'))s+=D.chip(1006,134,'end','','δ '+scVec(st_.dcIn,()=>true,few),true);
  if(back&&tt<T&&on.has('hnext'))s+=D.chip(1004,314,'end','','δ '+scVec(st_.dhRec,()=>true,few),true);

  /* read-out and loss */
  if(oh){const k=outs.indexOf(ti),tg=cfg.t[k],cm=C>2?2:C,one=cfg.out==='softmax'&&C>2&&tg.filter(v=>v===1).length===1;
    s+=D.box('mo',720,-14,130,38,SC.op,'W<tspan font-size="9" dy="3">hy</tspan><tspan dy="-3"> · h + b</tspan>');
    s+=cfg.out==='sigmoid'?D.circ('oact',560,-14,22,SC.sig,'σ'):D.box('oact',560,-14,82,38,cfg.out==='softmax'?SC.sig:SC.gray,cfg.out==='softmax'?'softmax':'identity',cfg.out==='softmax'?'#3b2f00':'#fff');
    s+=D.circ('y',430,-14,19,SC.out,'y',String(tt));
    s+=D.box('loss',300,-14,76,36,SC.loss,'loss');
    s+=D.circ('tg',170,-14,17,SC.ink,'t');
    s+=D.chip(720,22,'middle',val('u = ','u',M.u[ti],cm),grd('δu ','u',st_.du,cm),on.has('mo'),'u: '+full(M.u[ti]));
    s+=D.chip(430,22,'middle',val('y = ','y',M.y[ti],cm),cfg.out==='softmax'?'':grd('δy ','y',st_.dy,cm),on.has('y'),'y: '+full(M.y[ti]));
    s+=D.chip(300,22,'middle',cs.vis.has(`l:${tt}`)?'L = '+N(M.lt[ti]):'','',on.has('loss'));
    s+=D.chip(150,22,'middle',one?'target: class '+(tg.indexOf(1)+1):'target '+scVec(tg,()=>true,cm),'',on.has('tg'),'target: '+full(tg));
    if(seenGrad(new RegExp(`^Gradient t=${tt}: contribution to \\$W_\\{hy\\}`)))s+=D.chip(720,-44,'middle','','∇W_hy ready',false);
  }else s+=`<text x="880" y="14" text-anchor="end" font-size="13" fill="${SC.mut}">no output at this step</text>`;
  if(outs.length>1&&cs.vis.has('L'))s+=D.chip(300,-44,'middle','total L = '+N(M.L),'',phase==='F'&&whole);
  if(seenGrad(new RegExp(`^Gradient t=${tt}: contributions`)))s+=D.chip(420,396,'start','','∇W, ∇U, ∇b of the four gates ready',false);
  s+=D.heads();
  s+='</g>';
  const note=phase==='S'?'The same cell, with the same weights, is used at every time step':phase==='U'?'The weights of the four gates and of the read-out are updated: every time step uses the new values':back&&whole?'Gradients of all time steps are added up for the shared weights':phase==='C'?'Forward pass again with the new weights':'';
  if(note)s+=`<text x="540" y="590" text-anchor="middle" font-size="14" font-weight="700" fill="${back?SC.g:'#115E59'}">${esc(note)}</text>`;
  const svg=$('#svg');svg.setAttribute('viewBox','0 0 1080 600');svg.innerHTML=s;
  scFinish(svg);
}
