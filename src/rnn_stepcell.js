/* ================= RNN Step by step: one large cell diagram, lit part by part =================
   Same look as the Architecture tab. Each step lights only the parts and wires used in that calculation.
   The older grid diagram stays in the template and is shown when the page address ends with ?view=grid. */
function scParts(cur,t){
  const on=new Set(),back=cur.ph==='B',path=cur.path||'',grad=/^Gradient t=/.test(cur.title);
  const add=(...a)=>a.forEach(v=>on.add(v));
  const keys=[...(cur.act||[]),...(cur.gives||[]),...(cur.grads||[])];
  const fromNext=(cur.act||[]).includes(`a:hs:${t+1}`)&&back&&!grad;
  for(const k of keys){const p=k.split(':');
    if(p[0]==='a'){const T=+p[2];if(T!==t)continue;
      if(p[1]==='xs')add('w:xin','mx','w:xsum');
      if(p[1]==='hs')add('hprev','w:hin','mh','w:hsum');
      if(p[1]==='sh')add('sum','w:sact','act','w:acth');
      if(p[1]==='hu')add('w:hmo','mo');
      if(p[1]==='uy')add('w:uf','oact','w:fy');
      if(p[1]==='yl')add('w:yl','loss','tg','w:tl');
    }else{const T=+p[1];if(T!==t)continue;
      if(p[0]==='s')add('sum');if(p[0]==='h')add('ht');if(p[0]==='u')add('mo');if(p[0]==='y')add('y');if(p[0]==='l')add('loss');}
  }
  if(on.has('mx'))add('x');
  if(on.has('mh'))add('sum');
  if(on.has('mx'))add('sum');
  if((cur.mats||[]).includes('b')&&on.has('sum'))add('bias','w:bsum');
  if(on.has('w:hmo'))add('ht');
  if(fromNext)add('hnext','w:hnext','ht');
  if(grad&&/W_\{hy\}/.test(cur.title))add('mo','ht','w:hmo');
  if(back&&/t-1|δh\d+ → /.test(path)&&!on.has('ht'))add('ht');
  return on;
}

/* the explainer names colours (input orange, memory purple ...): light the same parts in the same colours */
function scTint(cur,t){
  const tint={},o=cur.ops;if(!o)return tint;
  const set=(ids,c)=>ids.forEach(id=>tint[id]=c);
  for(const [id,c] of Object.entries(o.arrows||{})){const p=id.split(':');if(+p[2]!==t)continue;
    set({xs:['w:xin','mx','w:xsum'],hs:['w:hin','mh','w:hsum'],hu:['w:hmo','mo'],uy:['w:uf','oact','w:fy'],yl:['w:yl','w:tl','tg']}[p[1]]||[],c);}
  for(const [k,c] of Object.entries(o.cells||{})){const p=k.split(':'),T=+p[1];if(c==='#B9BFC6')continue;
    if(p[0]==='x'&&T===t)tint.x=c;if(p[0]==='h'&&T===t-1)tint.hprev=c;if(p[0]==='h'&&T===t)tint.ht=c;if(p[0]==='y'&&T===t)tint.y=c;if(p[0]==='l'&&T===t)tint.loss=c;if(p[0]==='s'&&T===t+1)tint.hnext=c;if(p[0]==='s'&&T===t)tint.sum=c;if(p[0]==='u'&&T===t&&c===OP.g)tint.mo=c;}
  for(const [n,v] of Object.entries(o.mats||{})){const id={Wxh:'mx',Whh:'mh',b:'bias',Why:'mo'}[n];if(id)tint[id]=v.col;}
  if(tint.bias)tint['w:bsum']=tint.bias;
  return tint;
}

/* ---------- the whole picture for the current step: ALL time steps unrolled side by side ----------
   Every cell of the sequence is drawn (same weights in each). Only the parts used by the current calculation are lit. */
const SC_PITCH=700;                      /* the next cell starts where this cell's "to next step" wire ends */
const SC_ALL=['x','w:xin','hprev','w:hin','mx','mh','bias','sum','w:xsum','w:hsum','w:bsum','w:sact','act','w:acth','ht','w:hnext','hnext','w:hmo','mo','w:uf','oact','w:fy','y','tg','w:yl','loss','w:tl'];
function paintCell(cur,cs,M,th,G,showG){
  const cfg=S.cfg,{T,d,H,C}=cfg,outs=outSteps(cfg),f=scFocus(cur);
  const phase=cur.ph;let t=f.t;
  const whole=!t;                       /* setup, totals, update and check look at the whole sequence */
  if(!t)t=phase==='B'?1:phase==='S'?1:T;
  const tt=t,back=phase==='B';
  let on=whole?new Set():scParts(cur,tt);
  if(phase==='U')on=new Set(['mx','mh','bias','mo']);
  if(back&&whole)on=new Set(['mx','mh','bias','mo']);
  if(phase==='F'&&whole)on=new Set(['loss']);
  /* the wire that carries h from one cell to the next belongs to the cell on its left */
  if(on.has('hprev')&&tt>1)on.add('w:cross'+(tt-1));
  if(on.has('hnext')&&tt<T)on.add('w:cross'+tt);
  const tintC=whole?(phase==='U'?{mx:OP.b,mh:OP.b,bias:OP.b,mo:OP.b}:{}):scTint(cur,tt);
  const cross=tintC.hprev||tintC.hnext||tintC['w:hin']||SC.h;
  tintC['w:cross'+(tt-1)]=cross;tintC['w:cross'+tt]=cross;
  const all=new Set(SC_ALL);for(let k=1;k<T;k++)all.add('w:cross'+k);
  const D=scDraw({on,done:all,back,tint:tintC});                              /* the cell being worked on */
  const vecAt=(p,k,a)=>{if(!a||![...a.keys()].some(i=>cs.vis.has(`${p}:${k}:${i}`)))return'';return scVec(a,i=>cs.vis.has(`${p}:${k}:${i}`));};
  const gvecAt=(p,k,a)=>{if(!showG||!a||![...a.keys()].some(i=>cs.gv.has(`${p}:${k}:${i}`)))return'';return scVec(a,i=>cs.gv.has(`${p}:${k}:${i}`));};
  const pre=(label,v)=>v?`${label} ${v}`:'';
  const gradDone=(rx)=>steps.slice(0,S.i+1).some(s=>s.ph==='B'&&rx.test(s.title));
  const VW=120+SC_PITCH*(T-1)+790;

  let s=scDefs([...Object.values(OP),LOSSC]);
  s+=scStrip(cfg,whole?0:tt,cs,phase,VW/2);
  for(let k=1;k<=T;k++){
    const cur_=k===tt,ti=k-1,cx='w:cross'+k,Dk=cur_?D:scDraw({on:new Set(['·',...(on.has(cx)?[cx]:[])]),done:all,back,tint:{[cx]:tintC[cx]}}),oh=outs.includes(ti);
    const hv=cur_?(p,a)=>vecAt(p,k,a):(p,a)=>vecAt(p,k,a),gv=cur_?(p,a)=>gvecAt(p,k,a):()=>'';
    const lit=id=>cur_&&on.has(id);
    const tok=cfg.tok?cfg.tok.vocab[cfg.tok.seq[ti]]:null,kk=outs.indexOf(ti),tg=oh?cfg.t[kk]:null;
    const wxhG=cur_&&showG&&gradDone(new RegExp(`^Gradient t=${k}: contribution to \\$W_\\{xh\\}`)),whyG=cur_&&showG&&oh&&gradDone(new RegExp(`^Gradient t=${k}: contribution to \\$W_\\{hy\\}`));
    const hp=k===1?scVec(Array(H).fill(0),()=>true):vecAt('h',ti,M.h[ti]);
    s+=`<g transform="translate(${60+SC_PITCH*(k-1)},34)">`;
    s+=`<rect x="90" y="40" width="615" height="350" rx="34" fill="${cur_?'#F4F7FB':'#F8FAFC'}" stroke="${cur_?SC.line:'#E3E9F1'}" stroke-width="${cur_?1.5:1.2}"/>`;
    s+=`<text x="112" y="374" font-size="13" font-weight="600" fill="${SC.mut}">RNN cell · t = ${k}</text>`;
    if(!oh)s+=`<text x="112" y="358" font-size="11" fill="${SC.mut}">no output at this step</text>`;
    /* wires first, shapes on top */
    s+=Dk.wire('w:xin',[[300,424],[300,372]],SC.x)+Dk.wire('w:xsum',[[300,331],[300,270]],SC.x);
    s+=Dk.wire('w:hin',[[62,250],[122,250]],SC.h)+Dk.wire('w:hsum',[[217,250],[281,250]],SC.h);
    s+=Dk.wire('w:bsum',[[376,250],[319,250]],SC.ink,2);
    s+=Dk.wire('w:sact',[[300,233],[300,186]],SC.ink)+Dk.wire('w:acth',[[300,137],[300,91]],SC.ink);
    if(k<T)s+=Dk.wire(cx,[[319,70],[SC_PITCH+42,70],[SC_PITCH+42,229]],SC.h);
    else s+=Dk.wire('w:hnext',[[319,70],[722,70]],SC.h);
    if(outs.length&&oh){s+=Dk.wire('w:hmo',[[480,70],[480,128]],SC.out)+Dk.wire('w:uf',[[480,169],[480,208]],SC.ink)+Dk.wire('w:fy',[[480,252],[480,300]],SC.ink)
      +Dk.wire('w:yl',[[499,320],[564,320]],SC.loss)+Dk.wire('w:tl',[[604,391],[604,340]],SC.ink);}
    /* inputs */
    s+=Dk.circ('x',300,446,19,SC.x,'x',k);
    s+=Dk.chip(330,450,'start',(tok!==null?`“${tok}” `:'')+scVec(th.x[ti],()=>true),'',lit('x'));
    s+=Dk.circ('hprev',42,250,19,SC.h,'h',String(k-1));
    s+=Dk.chip(42,290,'middle',hp,cur_&&showG&&back&&ti>0?(()=>{const a=G.dh[ti-1];return[...a.keys()].some(i=>cs.gv.has(`h:${ti}:${i}`))?'δ '+scVec(a,i=>cs.gv.has(`h:${ti}:${i}`)):'';})():'',lit('hprev'));
    /* the two weight products, the sum and the bias */
    s+=Dk.box('mx',300,351,96,38,SC.op,'W<tspan font-size="9" dy="3">xh</tspan><tspan dy="-3"> · x</tspan>');
    s+=Dk.box('mh',170,250,96,38,SC.op,'W<tspan font-size="9" dy="3">hh</tspan><tspan dy="-3"> · h</tspan>');
    s+=Dk.chip(286,312,'end','',wxhG?'∇W_xh ready':'',false)+Dk.chip(192,290,'middle','',wxhG?'∇W_hh ready':'',false);
    s+=Dk.circ('bias',390,250,13,SC.bias,'b');
    {const q=Dk.st('sum');s+=`<g data-p="sum">${q==='on'?`<circle data-lit="1" cx="300" cy="250" r="25" fill="none" stroke="${Dk.lit('sum')}" stroke-width="5" opacity=".85"/>`:''}<g opacity="${q==='on'?1:.55}"><circle cx="300" cy="250" r="19" fill="#fff" stroke="#8EA3BC" stroke-width="2.5"/><text x="300" y="258" text-anchor="middle" font-size="23" font-weight="700" fill="#3C5068">+</text></g></g>`;}
    s+=Dk.chip(288,206,'end',pre('a =',hv('s',M.s[ti])),pre('δa',gv('s',G.ds[ti])),lit('sum'));
    /* activation and new memory */
    {const a=cfg.act;s+=a==='sigmoid'?Dk.circ('act',300,160,23,SC.sig,'σ'):Dk.box('act',300,161,60,42,a==='tanh'?SC.tan:SC.relu,a==='tanh'?'tanh':'ReLU');}
    s+=Dk.circ('ht',300,70,20,SC.h,'h',k);
    s+=Dk.chip(272,60,'end',pre('h =',hv('h',M.h[k])),pre('δh',gv('h',G.dh[ti])),lit('ht'));
    /* only the last cell still ends in an open "to the next step" arrow */
    if(k===T){s+=Dk.circ('hnext',742,70,19,SC.h,'h',k);s+=Dk.chip(742,110,'middle','last step','',lit('hnext'));}
    else if(cur_&&back&&showG&&on.has('hnext'))s+=D.chip(SC_PITCH+42,30,'middle','','δa'+(k+1)+' '+scVec(G.ds[k],()=>true),true);
    /* output side */
    if(oh){
      s+=Dk.box('mo',480,150,122,38,SC.op,'W<tspan font-size="9" dy="3">hy</tspan><tspan dy="-3"> · h + b</tspan>');
      s+=Dk.chip(548,142,'start',pre('z =',hv('u',M.u[ti])),pre('δz',gv('u',G.du[ti])),lit('mo'));
      s+=Dk.chip(548,186,'start','',whyG?'∇W_hy ready':'',false);
      {const o=cfg.out;s+=o==='sigmoid'?Dk.circ('oact',480,230,23,SC.sig,'σ'):Dk.box('oact',480,230,80,38,o==='softmax'?SC.sig:SC.gray,o==='softmax'?'softmax':'identity',o==='softmax'?'#3b2f00':'#fff');}
      s+=Dk.circ('y',480,320,19,SC.out,'y',k);
      s+=Dk.chip(480,356,'middle',pre('y =',hv('y',M.y[ti])),cfg.out==='softmax'?'':pre('δy',gv('y',G.dy[ti])),lit('y'));
      s+=Dk.box('loss',604,320,76,36,SC.loss,'loss');
      s+=Dk.chip(604,288,'middle',cs.vis.has(`l:${k}`)?'L = '+N(M.lt[ti]):'','',lit('loss'));
      s+=Dk.circ('tg',604,410,17,SC.ink,'t');
      s+=Dk.chip(628,414,'start','target '+scVec(tg,()=>true),'',lit('tg'));
    }
    if(k===tt&&outs.length>1&&cs.vis.has('L'))s+=Dk.chip(604,262,'middle','total L = '+N(M.L),'',phase==='F'&&whole);
    s+=Dk.heads();
    s+='</g>';
  }
  const note=phase==='S'?'The same cell (same weights) is repeated at every time step':phase==='U'?'The weights inside the blue boxes (and the bias) are updated: every time step uses the new values':back&&whole?'Gradients of all time steps are added up for the shared weights':phase==='C'?'Forward pass again with the new weights':'';
  if(note)s+=`<text x="${VW/2}" y="532" text-anchor="middle" font-size="13.5" font-weight="700" fill="${back?SC.g:'#115E59'}">${esc(note)}</text>`;
  const svg=$('#svg');
  svg.innerHTML=sc1()?svgNames(s):s;
  scView(svg,VW,540);
  scFinish(svg);
}
