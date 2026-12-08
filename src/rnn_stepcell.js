/* ================= RNN Step by step: one large cell diagram, lit part by part =================
   Same look as the Architecture tab. Each step lights only the parts and wires used in that calculation.
   The older grid diagram stays in the template and is shown when the page address ends with ?view=grid.
   All styling is written as SVG attributes so PDF and PowerPoint exports look the same as the screen. */
const CELLVIEW=new URLSearchParams(location.search).get('view')!=='grid';
const SC={wire:'#B6C0CD',ink:'#1f2937',mut:'#64748B',line:'#D6DEE9',h:'#0D9488',x:'#475569',out:'#7C3AED',op:'#3B82F6',sig:'#F5B50A',tan:'#10B981',relu:'#F97316',bias:'#DB2777',loss:'#B7791F',gray:'#94A3B8',g:'#C0392B',halo:'#F5B50A'};

/* what the current step is about: its time step and which parts / wires are in use */
function scFocus(cur){
  const keys=[...(cur.act||[]),...(cur.gives||[]),...(cur.grads||[])];
  const m=/t=(\d+)/.exec(cur.title)||/(?:time step |\$L_)(\d+)/.exec(cur.title);
  let t=m?+m[1]:0;
  if(!t){const ts=keys.map(k=>k.split(':')).filter(p=>p.length>1).map(p=>+(p[0]==='a'?p[2]:p[1])).filter(v=>v>0);if(ts.length&&new Set(ts).size===1)t=ts[0];}
  return{t,keys};
}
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

/* ---------- small drawing helpers (state: 'on' lit now, 'done' already calculated, '' not reached) ---------- */
function scDraw(ctx){
  const st=id=>ctx.on.has(id)?'on':ctx.done.has(id)?'done':'';
  const lit=id=>ctx.tint[id]||(ctx.back?SC.g:SC.halo),mkId=c=>'url(#sc-'+c.replace('#','')+')';
  const alpha=s=>s==='on'?1:s==='done'?(ctx.on.size?.55:.95):.2;
  const wire=(id,pts,col,w=3)=>{const s=st(id),d='M'+pts.map(p=>p.join(' ')).join(' L'),on=s==='on',c=on?(ctx.tint[id]||(ctx.back?SC.g:col)):s==='done'?col:SC.wire;
    const m=ctx.back&&on?'marker-start':'marker-end';
    return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${on?w+1.6:w}" stroke-linecap="round" stroke-linejoin="round" opacity="${on?1:s==='done'?.55:.8}" ${m}="${mkId(c)}"/>`
      +(on?`<path class="scflow${ctx.back?' rev':''}" d="${d}" fill="none" stroke="#fff" stroke-width="${w-1}" stroke-linecap="round" stroke-dasharray="3 11" opacity=".9"/>`:'');};
  const halo=(id,shape)=>st(id)==='on'?shape.replace('/>',` data-lit="1" fill="none" stroke="${lit(id)}" stroke-width="5" opacity=".85"/>`):'';
  const circ=(id,x,y,r,fill,label,sub)=>{const s=st(id);return`<g data-p="${id}">${halo(id,`<circle cx="${x}" cy="${y}" r="${r+6}"/>`)}<g opacity="${alpha(s)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${label}${sub?`<tspan font-size="9.5" dy="3">${sub}</tspan>`:''}</text></g></g>`;};
  const box=(id,x,y,w,h,fill,label,col='#fff',fs=13)=>{const s=st(id);return`<g data-p="${id}">${halo(id,`<rect x="${x-w/2-6}" y="${y-h/2-6}" width="${w+12}" height="${h+12}" rx="16"/>`)}<g opacity="${alpha(s)}"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="11" fill="${fill}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${col}">${label}</text></g></g>`;};
  /* value label; red second line holds the gradient */
  const chip=(x,y,anc,text,grad,lit)=>{if(!text&&!grad)return'';const W=t=>t.length*6.4+14;
    const one=(t,yy,red)=>{const w=W(t),x0=anc==='start'?x:anc==='end'?x-w:x-w/2;return`<rect x="${x0}" y="${yy-14}" width="${w}" height="20" rx="10" fill="${red?'#FDECEA':'#fff'}" stroke="${red?'#E3A59D':lit?SC.h:'#CFD8E3'}" stroke-width="${lit?1.8:1}"/><text x="${x0+w/2}" y="${yy}" text-anchor="middle" font-size="11.5" font-weight="${lit?700:600}" fill="${red?'#8E2A1F':SC.ink}">${esc(t)}</text>`;};
    return`<g opacity="${lit?1:.85}">${text?one(text,y,false):''}${grad?one(grad,text?y+22:y,true):''}</g>`;};
  return{st,lit,wire,circ,box,chip};
}

/* ---------- the time strip: which step of the sequence we are looking at ---------- */
function scStrip(cfg,t,cs,phase){
  const T=cfg.T,outs=outSteps(cfg),w=Math.min(118,700/T),x0=450-(T*w+(T-1)*16)/2;let s='';
  for(let k=1;k<=T;k++){const x=x0+(k-1)*(w+16),cur=k===t,done=cfg.d&&[...Array(cfg.H).keys()].every(j=>cs.vis.has(`h:${k}:${j}`));
    const tok=cfg.tok?cfg.tok.vocab[cfg.tok.seq[k-1]]:null;
    s+=`<g class="sct" data-t="${k}" style="cursor:pointer"><rect x="${x}" y="6" width="${w}" height="34" rx="10" fill="${cur?(phase==='B'?SC.g:SC.h):done?'#E3F4F1':'#F1F4F8'}" stroke="${cur?'none':done?'#9FD6CD':SC.line}"/><text x="${x+w/2}" y="28" text-anchor="middle" font-size="12.5" font-weight="700" fill="${cur?'#fff':SC.ink}">t = ${k}${tok!==null&&w>70?` · “${esc(String(tok).slice(0,8))}”`:''}${outs.includes(k-1)&&w>96?' → y':''}</text></g>`;
    if(k<T)s+=`<path d="M${x+w+2} 23 L${x+w+13} 23" stroke="${SC.mut}" stroke-width="2" marker-end="url(#sc-${SC.wire.replace('#','')})"/>`;}
  return s;
}

function scDefs(){const cols={};for(const c of [SC.wire,SC.g,SC.x,SC.h,SC.out,SC.ink,SC.loss,...Object.values(OP),LOSSC])cols[c.replace('#','')]=c;
  return'<defs>'+Object.entries(cols).map(([k,c])=>`<marker id="sc-${k}" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`).join('')+'</defs>';}

if(CELLVIEW){const p=document.getElementById('panel'),f=()=>document.body.classList.toggle('panelup',p.style.display!=='none');new MutationObserver(f).observe(p,{attributes:true,attributeFilter:['style']});f();}

const scVec=(a,show)=>'['+a.slice(0,4).map((v,i)=>show(i)?f2(v):'·').join(', ')+(a.length>4?', …':'')+']';

/* ---------- the whole picture for the current step ---------- */
function paintCell(cur,cs,M,th,G,showG){
  const cfg=S.cfg,{T,d,H,C}=cfg,outs=outSteps(cfg),f=scFocus(cur);
  const phase=cur.ph;let t=f.t;
  const whole=!t;                       /* setup, totals, update and check look at the whole sequence */
  if(!t)t=phase==='B'?1:phase==='S'?1:T;
  const tt=t,ti=t-1,oh=outs.includes(ti),back=phase==='B';
  let on=whole?new Set():scParts(cur,tt);
  if(phase==='U')on=new Set(['mx','mh','bias','mo']);
  if(back&&whole)on=new Set(['mx','mh','bias','mo']);
  if(phase==='F'&&whole)on=new Set(['loss']);
  /* parts already calculated at this time step */
  const has=(p,n)=>[...Array(n).keys()].some(i=>cs.vis.has(`${p}:${tt}:${i}`));
  const done=new Set(['x','w:xin']);
  if(tt===1||[...Array(H).keys()].some(i=>cs.vis.has(`h:${tt-1}:${i}`)))done.add('hprev').add('w:hin');
  if(has('s',H))['mx','mh','bias','sum','w:xsum','w:hsum','w:bsum'].forEach(v=>done.add(v));
  if(has('h',H))['w:sact','act','w:acth','ht'].forEach(v=>done.add(v));
  if(has('h',H)&&tt<T)['w:hnext','hnext'].forEach(v=>done.add(v));
  if(oh&&has('u',C))['w:hmo','mo'].forEach(v=>done.add(v));
  if(oh&&has('y',C))['w:uf','oact','w:fy','y','tg'].forEach(v=>done.add(v));
  if(oh&&cs.vis.has(`l:${tt}`))['w:yl','loss','w:tl'].forEach(v=>done.add(v));
  const D=scDraw({on,done,back,tint:whole?(phase==='U'?{mx:OP.b,mh:OP.b,bias:OP.b,mo:OP.b}:{}):scTint(cur,tt)});
  /* values (only what has been calculated) and gradients (only what backward has reached) */
  const vec=(p,a)=>{if(![...a.keys()].some(i=>cs.vis.has(`${p}:${tt}:${i}`)))return'';return scVec(a,i=>cs.vis.has(`${p}:${tt}:${i}`));};
  const gvec=(p,a)=>{if(!showG||!a||![...a.keys()].some(i=>cs.gv.has(`${p}:${tt}:${i}`)))return'';return scVec(a,i=>cs.gv.has(`${p}:${tt}:${i}`));};
  const pre=(label,v)=>v?`${label} ${v}`:'';
  const hp=tt===1?scVec(Array(H).fill(0),()=>true):(()=>{const a=M.h[ti];return[...a.keys()].some(i=>cs.vis.has(`h:${ti}:${i}`))?scVec(a,i=>cs.vis.has(`h:${ti}:${i}`)):'';})();
  const tok=cfg.tok?cfg.tok.vocab[cfg.tok.seq[ti]]:null;
  const k=outs.indexOf(ti),tg=oh?cfg.t[k]:null;
  const gradDone=(rx)=>steps.slice(0,S.i+1).some(s=>s.ph==='B'&&rx.test(s.title));
  const wxhG=showG&&gradDone(new RegExp(`^Gradient t=${tt}: contribution to \\$W_\\{xh\\}`)),whyG=showG&&oh&&gradDone(new RegExp(`^Gradient t=${tt}: contribution to \\$W_\\{hy\\}`));

  let s=scDefs();
  s+=scStrip(cfg,whole?0:tt,cs,phase);
  s+=`<g transform="translate(60,34)">`;
  s+=`<rect x="90" y="40" width="615" height="350" rx="34" fill="#F4F7FB" stroke="${SC.line}" stroke-width="1.5"/>`;
  s+=`<text x="112" y="374" font-size="13" font-weight="600" fill="${SC.mut}">RNN cell · t = ${tt}</text>`;
  if(!oh)s+=`<text x="112" y="358" font-size="11" fill="${SC.mut}">no output at this step</text>`;
  /* wires first, shapes on top */
  s+=D.wire('w:xin',[[300,424],[300,372]],SC.x)+D.wire('w:xsum',[[300,331],[300,270]],SC.x);
  s+=D.wire('w:hin',[[62,250],[122,250]],SC.h)+D.wire('w:hsum',[[217,250],[281,250]],SC.h);
  s+=D.wire('w:bsum',[[376,250],[319,250]],SC.ink,2);
  s+=D.wire('w:sact',[[300,233],[300,186]],SC.ink)+D.wire('w:acth',[[300,137],[300,91]],SC.ink);
  s+=D.wire('w:hnext',[[319,70],[722,70]],SC.h);
  if(outs.length&&oh){s+=D.wire('w:hmo',[[480,70],[480,128]],SC.out)+D.wire('w:uf',[[480,169],[480,208]],SC.ink)+D.wire('w:fy',[[480,252],[480,300]],SC.ink)
    +D.wire('w:yl',[[499,320],[564,320]],SC.loss)+D.wire('w:tl',[[604,391],[604,340]],SC.ink);}
  /* inputs */
  s+=D.circ('x',300,446,19,SC.x,'x',tt);
  s+=D.chip(330,450,'start',(tok!==null?`“${tok}” `:'')+scVec(th.x[ti],()=>true),'',on.has('x'));
  s+=D.circ('hprev',42,250,19,SC.h,'h',String(tt-1));
  s+=D.chip(42,290,'middle',hp,showG&&back&&ti>0?(()=>{const a=G.dh[ti-1];return[...a.keys()].some(i=>cs.gv.has(`h:${ti}:${i}`))?'δ '+scVec(a,i=>cs.gv.has(`h:${ti}:${i}`)):'';})():'',on.has('hprev'));
  /* the two weight products, the sum and the bias */
  s+=D.box('mx',300,351,96,38,SC.op,'W<tspan font-size="9" dy="3">xh</tspan><tspan dy="-3"> · x</tspan>');
  s+=D.box('mh',170,250,96,38,SC.op,'W<tspan font-size="9" dy="3">hh</tspan><tspan dy="-3"> · h</tspan>');
  s+=D.chip(286,312,'end','',wxhG?'∇W_xh ready':'',false)+D.chip(192,290,'middle','',wxhG?'∇W_hh ready':'',false);
  s+=D.circ('bias',390,250,13,SC.bias,'b');
  {const q=D.st('sum');s+=`<g data-p="sum">${q==='on'?`<circle data-lit="1" cx="300" cy="250" r="25" fill="none" stroke="${D.lit('sum')}" stroke-width="5" opacity=".85"/>`:''}<g opacity="${q==='on'?1:q==='done'?.8:.3}"><circle cx="300" cy="250" r="19" fill="#fff" stroke="#8EA3BC" stroke-width="2.5"/><text x="300" y="258" text-anchor="middle" font-size="23" font-weight="700" fill="#3C5068">+</text></g></g>`;}
  s+=D.chip(288,206,'end',pre('s =',vec('s',M.s[ti])),pre('δs',gvec('s',G.ds[ti])),on.has('sum'));
  /* activation and new memory */
  {const a=cfg.act;s+=a==='sigmoid'?D.circ('act',300,160,23,SC.sig,'σ'):D.box('act',300,161,60,42,a==='tanh'?SC.tan:SC.relu,a==='tanh'?'tanh':'ReLU');}
  s+=D.circ('ht',300,70,20,SC.h,'h',tt);
  s+=D.chip(272,60,'end',pre('h =',vec('h',M.h[tt])),pre('δh',gvec('h',G.dh[ti])),on.has('ht'));
  /* to / from the next time step */
  s+=D.circ('hnext',742,70,19,SC.h,'h',tt);
  s+=D.chip(742,110,'middle',tt<T?'to t = '+(tt+1):'last step','',on.has('hnext'));
  if(back&&showG&&tt<T&&on.has('hnext'))s+=D.chip(778,30,'end','','δs'+(tt+1)+' '+scVec(G.ds[tt],()=>true),true);
  /* output side */
  if(oh){
    s+=D.box('mo',480,150,122,38,SC.op,'W<tspan font-size="9" dy="3">hy</tspan><tspan dy="-3"> · h + b</tspan>');
    s+=D.chip(548,142,'start',pre('u =',vec('u',M.u[ti])),pre('δu',gvec('u',G.du[ti])),on.has('mo'));
    s+=D.chip(548,186,'start','',whyG?'∇W_hy ready':'',false);
    {const o=cfg.out;s+=o==='sigmoid'?D.circ('oact',480,230,23,SC.sig,'σ'):D.box('oact',480,230,80,38,o==='softmax'?SC.sig:SC.gray,o==='softmax'?'softmax':'identity',o==='softmax'?'#3b2f00':'#fff');}
    s+=D.circ('y',480,320,19,SC.out,'y',tt);
    s+=D.chip(480,356,'middle',pre('y =',vec('y',M.y[ti])),cfg.out==='softmax'?'':pre('δy',gvec('y',G.dy[ti])),on.has('y'));
    s+=D.box('loss',604,320,76,36,SC.loss,'loss');
    s+=D.chip(604,288,'middle',cs.vis.has(`l:${tt}`)?'L = '+N(M.lt[ti]):'','',on.has('loss'));
    s+=D.circ('tg',604,410,17,SC.ink,'t');
    s+=D.chip(628,414,'start','target '+scVec(tg,()=>true),'',on.has('tg'));
  }
  if(outs.length>1&&cs.vis.has('L'))s+=D.chip(604,262,'middle','total L = '+N(M.L),'',phase==='F'&&whole);
  s+='</g>';
  const note=phase==='S'?'The same cell is used at every time step':phase==='U'?'The weights inside the blue boxes (and the bias) are updated: every time step uses the new values':back&&whole?'Gradients of all time steps are added up for the shared weights':phase==='C'?'Forward pass again with the new weights':'';
  if(note)s+=`<text x="450" y="532" text-anchor="middle" font-size="13.5" font-weight="700" fill="${back?SC.g:'#115E59'}">${esc(note)}</text>`;
  const svg=$('#svg');svg.setAttribute('viewBox','0 0 900 540');svg.innerHTML=s;
  /* narrow screens: scroll the picture so the lit parts are in view */
  const wrap=svg.closest('.stagewrap');
  if(wrap&&wrap.scrollWidth>wrap.clientWidth+4){const r=[...svg.querySelectorAll('[data-lit]')].map(e=>e.getBoundingClientRect()),box=svg.getBoundingClientRect();
    const mid=r.length?(Math.min(...r.map(q=>q.left))+Math.max(...r.map(q=>q.right)))/2-box.left:box.width/2;wrap.scrollLeft=mid-wrap.clientWidth/2;}
  svg.querySelectorAll('.sct').forEach(g=>g.onclick=()=>{const k=+g.dataset.t,ph=steps[S.i].ph==='B'?'B':'F';const i=steps.findIndex(q=>q.ph===ph&&scFocus(q).t===k);if(i>=0){stopPlay();go(i);}});
}
