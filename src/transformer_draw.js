/* ================= the architecture picture and page controls ================= */
/* `steps` is the list of the open tab (the sign-in limit in labs-auth.js reads it) */
const S={i:0};let tab='step',playTimer=null,steps=[];const AT={step:0,arch:0};
const EX=200,DX=548,BW=224,BH=36;
const LOOK={emb:['#EAF1FD','#3B6FD4'],att:['#FCE8F2','#D6418A'],an:['#FFF6D6','#C99A12'],ff:['#E6F5EC','#2E9E6B'],lin:['#E4F2FB','#2B8CC4'],soft:['#E0F4F2','#0D9488']};
/* id: [column x, centre y, label, look, component] */
const BLOCKS={e_emb:[EX,690,'Input embedding','emb',1],e_att:[EX,560,'Multi-head self-attention','att',3],e_an1:[EX,506,'Add & Norm','an',4],e_ff:[EX,444,'Feed-forward','ff',5],e_an2:[EX,390,'Add & Norm','an',4],
  d_emb:[DX,690,'Output embedding','emb',1],d_mask:[DX,560,'Masked self-attention','att',6],d_an1:[DX,506,'Add & Norm','an',4],d_cross:[DX,444,'Cross-attention','att',7],d_an2:[DX,390,'Add & Norm','an',4],d_ff:[DX,336,'Feed-forward','ff',5],d_an3:[DX,282,'Add & Norm','an',4],
  linear:[DX,222,'Linear','lin',8],softmax:[DX,174,'Softmax','soft',8]};
/* wires: points, drawn bottom to top; skip connections run up the right side of their column */
const seg=(x,a,b)=>[[x,a],[x,b]];
const skip=(x,from,to)=>[[x,from],[x+134,from],[x+134,to],[x+BW/2+2,to]];
const WIRES={e_in:seg(EX,726,710),e_w0:seg(EX,672,656),e_w1:seg(EX,624,580),e_w2:seg(EX,488,464),e_w3:seg(EX,426,410),e_a1:seg(EX,542,526),
  e_s1:skip(EX,598,506),e_s2:skip(EX,476,390),
  d_in:seg(DX,726,710),d_w0:seg(DX,672,656),d_w1:seg(DX,624,580),d_w2:seg(DX,542,526),d_w3:seg(DX,488,464),d_w4:seg(DX,426,410),d_w5:seg(DX,372,356),d_a3:seg(DX,318,302),
  d_w6:seg(DX,264,242),d_w7:seg(DX,204,194),d_out:seg(DX,156,142),
  d_s1:skip(DX,598,506),d_s2:skip(DX,482,390),d_s3:skip(DX,368,282),
  kv:[[EX,372],[EX,340],[372,340],[372,444],[DX-BW/2-2,444]]};
/* which wires light up together with a block set */
const FIRST_STEP={e_emb:1,d_emb:10,e_pos:2,d_pos:10,e_att:3,e_an1:7,e_an2:7,d_an1:7,d_an2:7,d_an3:7,e_ff:8,d_ff:8,d_mask:11,d_cross:12,linear:14,softmax:14,kv:12,e_frame:9,d_frame:13};

function draw(){
  const cur=steps[S.i],on=new Set(cur.on),all=!on.size,gen=cur.viz===vizGenerate,train=cur.viz===vizTrain;
  const cls=id=>all||on.has(id)?'':'dim';
  const poly=p=>'M'+p.map(q=>q.join(' ')).join(' L');
  let s=`<defs>${[['g','#8A97A8'],['k','#334155'],['t','#0D9488'],['b','#3B6FD4']].map(([k,c])=>`<marker id="tm-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`).join('')}</defs>`;
  /* layer frames */
  for(const [id,x,y,h,name,tx,anchor] of [['e_frame',EX,364,248,'Encoder',EX-164,'end'],['d_frame',DX,256,356,'Decoder',DX+156,'start']]){
    s+=`<g class="tblk ${all||on.has(id)||[...on].some(k=>k.startsWith(id[0]+'_'))?'':'dim'}" data-b="${id}"><rect class="b" x="${x-148}" y="${y}" width="296" height="${h}" rx="16" fill="#F5F7F4" stroke="#B9CBB0" stroke-width="1.4"/></g>`;
    const ly=y+h/2;s+=`<text x="${id==='e_frame'?x-154:x+154}" y="${ly}" text-anchor="${anchor==='end'?'end':'start'}" font-size="13" font-weight="700" fill="#3F5B2E">${id==='e_frame'?'':name}</text>`+(id==='e_frame'?'':`<text x="${x+154}" y="${ly+17}" font-size="13" font-weight="700" fill="#3F5B2E">layer × N</text>`);}
  s+=`<text x="${EX-148}" y="356" font-size="13" font-weight="700" fill="#3F5B2E">Encoder layer × N</text>`;
  /* wires: lit ones on top */
  const ids=Object.keys(WIRES).sort((a,b)=>(on.has(a)||on.has(b))?(on.has(a)?1:-1):0);
  for(const id of ids){const p=WIRES[id],isSkip=/_s\d/.test(id),kv=id==='kv';
    const lit=!all&&(on.has(id)||(!isSkip&&!kv&&autoLit(id,on)));
    const dim=!all&&!lit;const col=lit?(kv?'#3B6FD4':'#0D9488'):kv?'#3B6FD4':isSkip?'#8A97A8':'#334155',mk=lit?(kv?'b':'t'):kv?'b':isSkip?'g':'k';
    s+=`<path class="${dim?'dim':''}" d="${poly(p)}" fill="none" stroke="${col}" stroke-width="${lit?3.4:2}" stroke-linejoin="round" marker-end="url(#tm-${mk})"/>`+(lit?`<path class="tflow" d="${poly(p)}" fill="none" stroke="#fff" stroke-width="2"/>`:'');}
  s+=`<text class="${cls('kv')}" x="286" y="332" text-anchor="middle" font-size="12.5" font-weight="600" fill="#2F5BB0">keys and values</text>`;
  /* plus signs and positional encoding */
  for(const [p,x,tx,anchor] of [['e_pos',EX,EX-100,'end'],['d_pos',DX,DX+100,'start']]){
    const left=anchor==='end',lit=on.has(p),lx=tx+(left?-6:6),bx=left?lx-72:lx+72;
    s+=`<g class="tblk ${cls(p)}" data-b="${p}" tabindex="0" role="button" aria-label="Positional encoding"><path d="M${tx} 640 L${x+(left?-18:18)} 640" stroke="${lit?'#0D9488':'#8A97A8'}" stroke-width="${lit?3:1.6}"/>${lit?`<circle cx="${x}" cy="640" r="21" fill="none" stroke="#0D9488" stroke-width="4" opacity=".35"/>`:''}<circle class="b" cx="${x}" cy="640" r="16" fill="#fff" stroke="${lit?'#0D9488':'#334155'}" stroke-width="2"/><text x="${x}" y="647" text-anchor="middle" font-size="20" font-weight="700" fill="#1f2937">+</text><text x="${lx}" y="636" text-anchor="${anchor}" font-size="12.5" fill="#475569">Positional</text><text x="${lx}" y="651" text-anchor="${anchor}" font-size="12.5" fill="#475569">encoding</text><circle cx="${bx}" cy="640" r="11" fill="#fff" stroke="#64748B" stroke-width="2"/><text x="${bx}" y="644" text-anchor="middle" font-size="11.5" font-weight="700" fill="#16202c">2</text></g>`;}
  /* blocks */
  for(const [id,[x,y,label,look,n]] of Object.entries(BLOCKS)){const [bg,line]=LOOK[look],lit=on.has(id);
    s+=`<g class="tblk ${cls(id)}" data-b="${id}" tabindex="0" role="button" aria-label="${label.replace('&','and')}">${lit?`<rect x="${x-BW/2-5}" y="${y-BH/2-5}" width="${BW+10}" height="${BH+10}" rx="14" fill="none" stroke="${line}" stroke-width="4" opacity=".35"/>`:''}<rect class="b" x="${x-BW/2}" y="${y-BH/2}" width="${BW}" height="${BH}" rx="10" fill="${bg}" stroke="${line}" stroke-width="2"/><text x="${x+8}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="#16202c">${label.replace('&','&amp;')}</text><circle cx="${x-BW/2}" cy="${y}" r="12" fill="#fff" stroke="${line}" stroke-width="2"/><text x="${x-BW/2}" y="${y+4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#16202c">${n}</text></g>`;}
  /* words entering and leaving */
  const chips=(x,y,list,hot,id)=>{const w=list.map(t=>Math.max(40,t.length*8+18)),total=w.reduce((a,b)=>a+b,0)+6*(list.length-1);let px=x-total/2,o='';
    list.forEach((t,i)=>{o+=`<rect x="${px}" y="${y}" width="${w[i]}" height="22" rx="7" fill="${i===hot?'#0D9488':'#F1F4F8'}" stroke="${i===hot?'#0D9488':'#CFD8E3'}"/><text x="${px+w[i]/2}" y="${y+15}" text-anchor="middle" font-size="12.5" font-weight="600" fill="${i===hot?'#fff':'#1f2937'}">${esc(t)}</text>`;px+=w[i]+6;});
    return`<g class="${cls(id)}">${o}</g>`;};
  const n=gen?(window.__gen??0):train?3:2;
  const dec=cur.dec||['<start>','Le','chat','dort'].slice(0,n+1),src=cur.src||['The','cat','sleeps'];
  s+=chips(EX,728,src,-1,'e_in')+chips(DX,728,dec,gen?dec.length-1:-1,'d_in');
  s+=`<text class="${cls('e_in')}" x="${EX-116}" y="743" text-anchor="end" font-size="12" fill="#64748B">English</text>${dec.length<4?`<text class="${cls('d_in')}" x="${DX+BW/2+6}" y="743" font-size="12" fill="#64748B">outputs so far</text>`:''}`;
  const next=cur.out||['Le','chat','dort','<end>'][n];
  s+=gen||cur.out?chips(DX,116,[next],0,'d_out'):`<text class="${cls('d_out')}" x="${DX}" y="132" text-anchor="middle" font-size="14" font-weight="700" fill="#16202c">Output probabilities</text>`;
  /* the example, in the empty space above the encoder */
  s+=`<g><rect x="52" y="150" width="296" height="92" rx="14" fill="#F8FAFC" stroke="#E1E7EF"/><text x="200" y="176" text-anchor="middle" font-size="12" font-weight="700" letter-spacing="1.4" fill="#64748B">THE EXAMPLE</text><text x="200" y="202" text-anchor="middle" font-size="16" font-weight="600" fill="#16202c">${TM.PAIRS[tab==='step'?NS.pair:0][0]}</text><text x="200" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#0D9488">→ ${TM.PAIRS[tab==='step'?NS.pair:0][1]}</text></g>`;
  const svg=$('#svg');svg.innerHTML=s;svg.classList.toggle('whole',all);
  /* phone: the picture is wider than the screen, so bring the lit part into view */
  const box=svg.parentElement,lit=[...on].map(id=>BLOCKS[id]?BLOCKS[id][0]:id.startsWith('e_')?EX:DX);
  if(!all&&box.scrollWidth>box.clientWidth+4){const x=lit.reduce((a,b)=>a+b,0)/lit.length;box.scrollLeft=x/760*box.scrollWidth-box.clientWidth/2;}
}
/* a straight wire lights up when the block it leaves or enters is lit */
const ENDS={e_in:['e_emb'],e_w0:['e_emb','e_pos'],e_w1:['e_att'],e_a1:['e_att','e_an1'],e_w2:['e_ff'],e_w3:['e_ff','e_an2'],
  d_in:['d_emb'],d_w0:['d_emb','d_pos'],d_w1:['d_mask'],d_w2:['d_mask','d_an1'],d_w3:['d_cross'],d_w4:['d_cross','d_an2'],d_w5:['d_ff'],d_a3:['d_ff','d_an3'],d_w6:['linear'],d_w7:['linear','softmax'],d_out:['softmax']};
function autoLit(id,on){const e=ENDS[id];return!!e&&e.every(b=>on.has(b));}

function paint(){
  const cur=steps[S.i];
  const kind=cur.comp?`Component ${cur.comp} · ${COMPS[cur.comp-1][1]}`:'The big picture';
  $('#kick').textContent=`Step ${S.i+1} of ${steps.length} · ${kind}`;
  $('#title').textContent=cur.title;
  CALC=[];$('#viz').innerHTML=cur.viz();
  $('#calc').innerHTML=CALC.length?'<span class="hint">Click any number in a result to see how it is calculated.</span>':'';
  $('#what').innerHTML=cur.what.map(w=>`<li>${rt(w)}</li>`).join('');
  $('#say').innerHTML=rt(cur.say||'');
  $('#slider').max=steps.length-1;$('#slider').value=S.i;$('#cnt').textContent=`${S.i+1} / ${steps.length}`;
  $('#prev').disabled=S.i===0;$('#next').disabled=S.i===steps.length-1;
  document.querySelectorAll('#comps button').forEach(b=>b.classList.toggle('on',+b.dataset.n===cur.comp));
  draw();
}
function go(i){const to=Math.max(0,Math.min(steps.length-1,i));if(to!==S.i)$('#tpanel').scrollTop=0;S.i=to;paint();}
function stopPlay(){if(playTimer){clearInterval(playTimer);playTimer=null;$('#play').textContent='▶ Play';}}
function setTab(t){
  stopPlay();AT[tab]=S.i;tab=t;steps=t==='arch'?ARCH_STEPS:buildNumSteps();
  document.body.classList.toggle('num',t==='step');
  document.querySelectorAll('#tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  $('#foot').textContent=t==='step'?'The picture shows where you are. Click a block to jump to its calculation.':'Read the picture from bottom to top. Click any block to open it. Grey lines on the side are skip connections.';
  S.i=Math.min(AT[t],steps.length-1);paint();
}
function rebuild(){steps=buildNumSteps();S.i=Math.min(S.i,steps.length-1);fillPass();paint();}
function fillPass(){const words=[...translate(TM.PAIRS[NS.pair][0].split(' '),TW).passes.map(p=>p.word)];
  $('#passsel').innerHTML=words.map((w,i)=>`<option value="${i}"${i===NS.pass?' selected':''}>word ${i+1}: ${esc(w)}</option>`).join('');}
/* clicking a block jumps to the first step about it */
function stepOfBlock(id){
  if(tab==='arch')return FIRST_STEP[id];
  const key={e_frame:'e_att',d_frame:'d_mask'}[id]||id;const i=steps.findIndex(s=>s.on.includes(key));return i<0?null:i;
}
function showCalc(el){const td=el.closest&&el.closest('td[data-c]');if(!td)return;
  document.querySelectorAll('#viz td.picked').forEach(x=>x.classList.remove('picked'));td.classList.add('picked');
  $('#calc').innerHTML=`<div class="calc">${CALC[+td.dataset.c]()}</div>`;}
function init(){
  $('#comps').innerHTML=COMPS.map(([n,name,c])=>`<button data-n="${n}" style="--c:${c}"><i>${n}</i>${name}</button>`).join('');
  $('#comps').onclick=e=>{const b=e.target.closest('button');if(!b)return;stopPlay();go(steps.findIndex(s=>s.comp===+b.dataset.n));};
  document.querySelectorAll('#tabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
  $('#pairsel').innerHTML=TM.PAIRS.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('');
  $('#pairsel').onchange=e=>{stopPlay();NS.pair=+e.target.value;rebuild();};
  $('#passsel').onchange=e=>{stopPlay();NS.pass=+e.target.value;rebuild();};
  $('#prev').onclick=()=>{stopPlay();go(S.i-1);};$('#next').onclick=()=>{stopPlay();go(S.i+1);};
  $('#slider').oninput=e=>{stopPlay();go(+e.target.value);};
  $('#play').onclick=()=>{if(playTimer){stopPlay();return;}if(S.i>=steps.length-1)go(0);$('#play').textContent='⏸ Pause';playTimer=setInterval(()=>{if(S.i>=steps.length-1){stopPlay();return;}go(S.i+1);},7000);};
  const open=el=>{const g=el.closest('.tblk');if(!g)return;const i=stepOfBlock(g.dataset.b);if(i!=null){stopPlay();go(i);}};
  $('#svg').addEventListener('click',e=>open(e.target));
  $('#svg').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(e.target);}});
  /* small controls inside the side panel */
  $('#viz').addEventListener('click',e=>{const a=e.target.closest('#itseg button'),m=e.target.closest('#masktab tbody tr'),g=e.target.closest('#genseg button');
    if(a){window.__it=a.dataset.w;paint();}if(m){window.__mask=+m.dataset.i;paint();}if(g){window.__gen=+g.dataset.i;paint();}showCalc(e.target);});
  $('#viz').addEventListener('keydown',e=>{if(e.key==='Enter'){showCalc(e.target);}});
  document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'){stopPlay();go(S.i+1);}if(e.key==='ArrowLeft'){stopPlay();go(S.i-1);}});
  /* PDF and PowerPoint export (the shared code is in common.js) */
  window.LAB_SVGCSS='svg{font-family:"IBM Plex Sans",Arial,sans-serif}.dim{opacity:.22}';
  Object.defineProperty(S,'cfg',{get(){const [en,fr]=TM.PAIRS[NS.pair],r=translate(en.split(' '),TW),p=Math.min(NS.pass,r.passes.length-1);
    return{'English sentence':en,'French translation':fr,'Decoder is writing':`word ${p+1}: ${r.passes[p].word}`,'Numbers per word':'4 (original: 512)','Attention':'2 heads of 2 numbers (original: 8 of 64)','Feed-forward width':'8 (original: 2048)','Layers':'1 encoder + 1 decoder (original: 6 + 6)','Vocabulary':'5 English words, 7 French tokens'};}});
  PH_NAMES.S='Overview';PH_NAMES.F='Walkthrough';
  const stepTab=()=>{if(tab!=='step')setTab('step');};
  const _pd=openPdf;openPdf=function(){stepTab();_pd();};
  const _op=openPptx;openPptx=function(){stepTab();_op();const lab=(id,t)=>{const l=document.querySelector('#'+id);if(l&&l.parentElement)l.parentElement.lastChild.textContent=' '+t;};
    const n=ph=>steps.filter(s=>s.ph===ph).length;lab('px-s',`Overview (${n('S')})`);lab('px-f',`Walkthrough steps (${n('F')})`);
    for(const id of ['px-b','px-u']){const l=document.querySelector('#'+id);if(l&&l.parentElement)l.parentElement.style.display='none';}};
  initPdf();
  steps=buildNumSteps();document.body.classList.add('num');fillPass();
  $('#foot').textContent='The picture shows where you are. Click a block to jump to its calculation.';
  paint();
}
init();
