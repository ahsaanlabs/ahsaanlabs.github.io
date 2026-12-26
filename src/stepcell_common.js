/* ================= shared drawing helpers for the Step by step cell diagrams (RNN and LSTM) =================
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
/* ---------- small drawing helpers (state: 'on' lit now, 'done' already calculated, '' not reached) ---------- */
function scDraw(ctx){
  const cf=ctx.cf||11.5,st=id=>ctx.on.has(id)?'on':ctx.done.has(id)?'done':'';
  const lit=id=>ctx.tint[id]||(ctx.back?SC.g:SC.halo),mkId=c=>'url(#sc-'+c.replace('#','')+')';
  const alpha=s=>s==='on'?1:s==='done'?(ctx.on.size?.55:.95):.2;
  const heads=[]; /* arrowheads are drawn last (heads()) so shapes, halos and moving dashes never cover them */
  const wire=(id,pts,col,w=3)=>{const s=st(id),d='M'+pts.map(p=>p.join(' ')).join(' L'),on=s==='on',c=on?(ctx.tint[id]||(ctx.back?SC.g:col)):s==='done'?col:SC.wire;
    const m=ctx.back&&on?'marker-start':'marker-end',op=on?1:s==='done'?.55:.8;
    heads.push(`<path d="${d}" fill="none" stroke="none" stroke-width="${on?w+1.6:w}" opacity="${op}" ${m}="${mkId(c)}"/>`);
    return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${on?w+1.6:w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`
      +(on?`<path class="scflow${ctx.back?' rev':''}" d="${d}" fill="none" stroke="#fff" stroke-width="${w-1}" stroke-linecap="round" stroke-dasharray="3 11" opacity=".9"/>`:'');};
  const halo=(id,shape)=>st(id)==='on'?shape.replace('/>',` data-lit="1" fill="none" stroke="${lit(id)}" stroke-width="5" opacity=".85"/>`):'';
  const circ=(id,x,y,r,fill,label,sub)=>{const s=st(id);return`<g data-p="${id}">${halo(id,`<circle cx="${x}" cy="${y}" r="${r+6}"/>`)}<g opacity="${alpha(s)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${label}${sub?`<tspan font-size="9.5" dy="3">${sub}</tspan>`:''}</text></g></g>`;};
  const box=(id,x,y,w,h,fill,label,col='#fff',fs=13)=>{const s=st(id);return`<g data-p="${id}">${halo(id,`<rect x="${x-w/2-6}" y="${y-h/2-6}" width="${w+12}" height="${h+12}" rx="16"/>`)}<g opacity="${alpha(s)}"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="11" fill="${fill}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${col}">${label}</text></g></g>`;};
  /* value label; red second line holds the gradient */
  const chip=(x,y,anc,text,grad,lit,tip)=>{if(!text&&!grad)return'';const W=t=>t.length*cf*.556+14;
    const one=(t,yy,red)=>{const w=W(t),x0=anc==='start'?x:anc==='end'?x-w:x-w/2;return`<rect x="${x0}" y="${yy-14}" width="${w}" height="20" rx="10" fill="${red?'#FDECEA':'#fff'}" stroke="${red?'#E3A59D':lit?SC.h:'#CFD8E3'}" stroke-width="${lit?1.8:1}"/><text x="${x0+w/2}" y="${yy}" text-anchor="middle" font-size="${cf}" font-weight="${lit?700:600}" fill="${red?'#8E2A1F':SC.ink}">${esc(t)}</text>`;};
    return`<g opacity="${lit?1:.85}">${tip?`<title>${esc(tip)}</title>`:''}${text?one(text,y,false):''}${grad?one(grad,text?y+22:y,true):''}</g>`;};
  return{st,lit,wire,circ,box,chip,heads:()=>heads.join('')};
}

/* ---------- the time strip: which step of the sequence we are looking at ---------- */
function scStrip(cfg,t,cs,phase,mid=450){
  const T=cfg.T,outs=outSteps(cfg),w=Math.min(118,700/T),x0=mid-(T*w+(T-1)*16)/2;let s='';
  for(let k=1;k<=T;k++){const x=x0+(k-1)*(w+16),cur=k===t,done=cfg.d&&[...Array(cfg.H).keys()].every(j=>cs.vis.has(`h:${k}:${j}`));
    const tok=cfg.tok?cfg.tok.vocab[cfg.tok.seq[k-1]]:null;
    s+=`<g class="sct" data-t="${k}" style="cursor:pointer"><rect x="${x}" y="6" width="${w}" height="34" rx="10" fill="${cur?(phase==='B'?SC.g:SC.h):done?'#E3F4F1':'#F1F4F8'}" stroke="${cur?'none':done?'#9FD6CD':SC.line}"/><text x="${x+w/2}" y="28" text-anchor="middle" font-size="12.5" font-weight="700" fill="${cur?'#fff':SC.ink}">t = ${k}${tok!==null&&w>70?` · “${esc(String(tok).slice(0,8))}”`:''}${outs.includes(k-1)&&w>96?' → y':''}</text></g>`;
    if(k<T)s+=`<path d="M${x+w+2} 23 L${x+w+13} 23" stroke="${SC.mut}" stroke-width="2" marker-end="url(#sc-${SC.wire.replace('#','')})"/>`;}
  return s;
}

function scDefs(extra){const cols={};for(const c of [SC.wire,SC.g,SC.x,SC.h,SC.out,SC.ink,SC.loss,...extra])cols[c.replace('#','')]=c;
  return'<defs>'+Object.entries(cols).map(([k,c])=>`<marker id="sc-${k}" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`).join('')+'</defs>';}

if(CELLVIEW){const p=document.getElementById('panel'),f=()=>document.body.classList.toggle('panelup',p.style.display!=='none');new MutationObserver(f).observe(p,{attributes:true,attributeFilter:['style']});f();}

const scVec=(a,show,max=4)=>'['+a.slice(0,max).map((v,i)=>show(i)?f2(v):'·').join(', ')+(a.length>max?', …':'')+']';

/* narrow screens: scroll the picture so the lit parts are in view; the time strip jumps to a time step */
function scFinish(svg){
  const wrap=svg.closest('.stagewrap');
  if(wrap&&wrap.scrollWidth>wrap.clientWidth+4){const r=[...svg.querySelectorAll('[data-lit]')].map(e=>e.getBoundingClientRect()),box=svg.getBoundingClientRect();
    const mid=r.length?(Math.min(...r.map(q=>q.left))+Math.max(...r.map(q=>q.right)))/2-box.left:box.width/2;wrap.scrollLeft=mid-wrap.clientWidth/2;}
  svg.querySelectorAll('.sct').forEach(g=>g.onclick=()=>{const k=+g.dataset.t,ph=steps[S.i].ph==='B'?'B':'F';const i=steps.findIndex(q=>q.ph===ph&&scFocus(q).t===k);if(i>=0){stopPlay();go(i);}});
}
