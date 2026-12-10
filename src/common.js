/* ---------- shared helpers (Ahsaan Labs) ---------- */
const R=String.raw, $=s=>document.querySelector(s);
const ACC='#0D9488', EDGE='#115E59', ERR='#C0392B', GHOST='#D6D6D0';
const N=v=>{const a=Math.abs(v)<5e-5?0:v;return a.toFixed(4)};
const Q=v=>`(${N(v)})`;
const hl=v=>R`\textcolor{#115E59}{\mathbf{${N(v)}}}`;
const cache=new Map();
function K(tex,disp){const key=(disp?'D':'I')+tex;if(cache.has(key))return cache.get(key);let h;
  try{h=katex.renderToString(tex,{displayMode:!!disp,throwOnError:false,strict:false})}catch(e){h=tex}cache.set(key,h);return h;}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function rt(s){return s.split(/(\$[^$]+\$)/).map(p=>(p.length>1&&p[0]==='$'&&p.endsWith('$'))?K(p.slice(1,-1)):esc(p).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')).join('');}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function gauss(rnd){let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const clone=o=>JSON.parse(JSON.stringify(o));
/* ---------- concept cards, colour pairing, activation formulas (shared by the labs) ---------- */
const PC={a:'#D9730D',b:'#7C3AED',bias:'#16A34A',c:'#0E7490',g:'#C0392B',loss:'#B7791F',dim:'#B9BFC6'};
const ccol=(col,tex)=>R`\textcolor{${col}}{${tex}}`;
let conceptsOpen=true;
function makeLearn(){const seen=new Set(),gloss=[];return{L:(id,title,what,why)=>{if(seen.has(id))return[];seen.add(id);const o={title,what,why};gloss.push(o);return[o];},gloss};}
const cardHTML=l=>`<div class="lcard"><div class="lh">${rt(l.title)}</div><p><b>What it is:</b> ${rt(l.what)}</p><p><b>Why we use it:</b> ${rt(l.why)}</p></div>`;
function conceptBlock(lr){return lr&&lr.length?`<details class="concepts" ${conceptsOpen?'open':''}><summary>Concept${lr.length>1?'s':''} in this step</summary>${lr.map(cardHTML).join('')}</details>`:'';}
function glossBlock(gloss,title){return`<details class="concepts" open><summary>${title||'All concepts used in this lab'}</summary><div class="cards">${(gloss||[]).map(cardHTML).join('')}</div></details>`;}
function keyHTML(key){return(key||[]).map(([c,t])=>`<span><i style="background:${c}"></i>${rt(t)}</span>`).join('');}
function initConcepts(){initPdf();const el=$('#learn');if(el)el.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('concepts'))conceptsOpen=e.target.open;},true);}
const ACTINFO2={
  tanh:{t:'Activation function: tanh',w:R`tanh is an S-shaped curve: $\tanh(z)=\dfrac{e^{z}-e^{-z}}{e^{z}+e^{-z}}$. Very negative $z$ gives about $-1$, $z=0$ gives $0$, very positive $z$ gives about $+1$.`,y:`Without a non-linear function, many layers collapse into one big linear map and the network could not learn curved, complex patterns. tanh also keeps every value between −1 and 1 and is centred on 0, which makes learning easier.`},
  sigmoid:{t:'Activation function: sigmoid',w:R`sigmoid is an S-shaped curve $\sigma(z)=\dfrac{1}{1+e^{-z}}$ that maps every number to a value between 0 and 1.`,y:`It adds the needed non-linearity and gives values that behave like probabilities (or like gates: 0 = closed, 1 = open). Drawback: its slope is at most 0.25, so errors shrink quickly when they travel back through many layers.`},
  relu:{t:'Activation function: ReLU',w:R`ReLU is $\max(0,z)$: negative values become 0, positive values pass unchanged.`,y:`It adds the needed non-linearity, is very cheap, and its slope is exactly 1 for positive $z$. Drawback: no upper limit, and a unit that is stuck below 0 passes no gradient.`}};
/* two lines: formula, then the numbers; lhs = left side symbol, sym = the argument symbol */
function actFormulaLines(act,sv,hv,lhs,sym){
  if(act==='tanh'){const a=Math.exp(sv),b=Math.exp(-sv);return[R`${lhs}=\tanh(${sym})=\dfrac{e^{${sym}}-e^{-${sym}}}{e^{${sym}}+e^{-${sym}}}`,R`=\dfrac{e^{${N(sv)}}-e^{${N(-sv)}}}{e^{${N(sv)}}+e^{${N(-sv)}}}=\dfrac{${N(a)}-${N(b)}}{${N(a)}+${N(b)}}=\dfrac{${N(a-b)}}{${N(a+b)}}=${hl(hv)}`];}
  if(act==='sigmoid')return[R`${lhs}=\sigma(${sym})=\dfrac{1}{1+e^{-${sym}}}`,R`=\dfrac{1}{1+e^{${N(-sv)}}}=\dfrac{1}{1+${N(Math.exp(-sv))}}=${hl(hv)}`];
  return[R`${lhs}=\max(0,${sym})`,R`=\max(0,${N(sv)})=${hl(hv)}`];}
function curveSVG(kind,col){const w=46,h=26;let body='';
  if(kind==='softmax'){const hs=[.35,.8,.45];body=hs.map((v,i)=>`<rect x="${6+i*13}" y="${h-3-v*(h-8)}" width="9" height="${v*(h-8)}" fill="${col}" opacity=".8"/>`).join('')+`<line x1="3" y1="${h-3}" x2="${w-3}" y2="${h-3}" stroke="#999" stroke-width="1"/>`;}
  else{const f={tanh:Math.tanh,sigmoid:z=>1/(1+Math.exp(-z)),relu:z=>Math.max(0,z),identity:z=>z,linear:z=>z,none:z=>z}[kind]||(z=>z);const lo=kind==='tanh'?-1:kind==='sigmoid'?0:kind==='relu'?0:-3,hi=kind==='tanh'?1:kind==='sigmoid'?1:3;
    const pts=Array.from({length:25},(_,i)=>{const z=-3+6*i/24;return`${(3+(w-6)*i/24).toFixed(1)},${(h-3-(h-6)*(f(z)-lo)/(hi-lo)).toFixed(1)}`;}).join(' ');
    body=`<line x1="3" y1="${h-3}" x2="${w-3}" y2="${h-3}" stroke="#bbb"/><line x1="${w/2}" y1="2" x2="${w/2}" y2="${h-2}" stroke="#ddd"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2"/>`;}
  return`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="vertical-align:middle;background:#fff;border:1px solid #DEDED8;border-radius:5px">${body}</svg>`;}
/* ---------- PDF export: preview first, then "Download PDF" (uses the browser's Save as PDF) ---------- */
function initPdf(){if(document.getElementById('pdfbtn'))return;const tabs=document.querySelector('header .tabs');if(!tabs)return;
  const b=document.createElement('button');b.id='pdfbtn';b.className='btn';b.textContent='⬇ PDF';b.title='Preview this lab as a PDF, then download it';b.style.marginLeft='8px';b.onclick=openPdf;tabs.insertAdjacentElement('afterend',b);
  const p=document.createElement('button');p.id='pptxbtn';p.className='btn';p.textContent='⬇ PPTX';p.title='Make a PowerPoint deck for class (one slide per step)';p.style.marginLeft='6px';p.onclick=openPptx;b.insertAdjacentElement('afterend',p);}
/* Ahsaan Labs identity: the official atom logo, used in the PDF preview and on every PowerPoint slide */
const LOGO_RAW=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -5 44 44" width="{S}" height="{S}"><g fill="none" stroke="#087F75" stroke-width=".9"><ellipse cx="16" cy="17" rx="20" ry="7"/><ellipse cx="16" cy="17" rx="20" ry="7" transform="rotate(60 16 17)"/><ellipse cx="16" cy="17" rx="20" ry="7" transform="rotate(120 16 17)"/></g><path d="M16 5 L6 26 M16 5 L26 26 M10.5 17 H21.5" stroke="#102B31" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="16" cy="5" r="3.4" fill="#087F75"/><circle cx="6" cy="26" r="3" fill="#102B31"/><circle cx="26" cy="26" r="3" fill="#102B31"/><circle cx="10.5" cy="17" r="2.4" fill="#5EC4B6"/><circle cx="21.5" cy="17" r="2.4" fill="#5EC4B6"/></svg>`;
const logoSvg=n=>LOGO_RAW.replace(/\{S\}/g,n);
const COPY_LINE='© 2026 Ahsaan Labs · Asif Ahsaan · ahsaanlabs.github.io · lab source code under the MIT License';
function logoPng(px,alpha){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=px;const g=cv.getContext('2d');g.globalAlpha=alpha;g.drawImage(img,0,0,px,px);res(cv.toDataURL('image/png'))};img.onerror=()=>rej(new Error('Could not draw the logo'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(logoSvg(px))})}
/* QR code of the public site only (https://ahsaanlabs.github.io/). No personal data is ever put in it. */
const QR_N=29,QR_D='M0 0h7v1h-7zM9 0h4v1h-4zM15 0h6v1h-6zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h3v1h-3zM18 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h2v1h-2zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h2v1h-2zM16 3h2v1h-2zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h6v1h-6zM19 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM11 5h1v1h-1zM13 5h4v1h-4zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h1v1h-1zM10 7h2v1h-2zM13 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM2 8h5v1h-5zM9 8h3v1h-3zM14 8h2v1h-2zM17 8h1v1h-1zM19 8h1v1h-1zM22 8h5v1h-5zM0 9h2v1h-2zM3 9h1v1h-1zM5 9h1v1h-1zM10 9h1v1h-1zM15 9h2v1h-2zM18 9h7v1h-7zM28 9h1v1h-1zM1 10h3v1h-3zM6 10h1v1h-1zM12 10h1v1h-1zM17 10h2v1h-2zM20 10h2v1h-2zM23 10h2v1h-2zM3 11h2v1h-2zM7 11h1v1h-1zM11 11h2v1h-2zM14 11h1v1h-1zM16 11h1v1h-1zM18 11h3v1h-3zM24 11h2v1h-2zM27 11h1v1h-1zM0 12h1v1h-1zM2 12h2v1h-2zM5 12h2v1h-2zM8 12h3v1h-3zM12 12h1v1h-1zM16 12h3v1h-3zM25 12h2v1h-2zM0 13h4v1h-4zM9 13h1v1h-1zM11 13h1v1h-1zM13 13h3v1h-3zM17 13h8v1h-8zM28 13h1v1h-1zM1 14h1v1h-1zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM11 14h7v1h-7zM22 14h2v1h-2zM25 14h2v1h-2zM8 15h1v1h-1zM10 15h4v1h-4zM15 15h1v1h-1zM18 15h5v1h-5zM24 15h1v1h-1zM27 15h1v1h-1zM0 16h1v1h-1zM5 16h2v1h-2zM9 16h1v1h-1zM12 16h1v1h-1zM14 16h2v1h-2zM17 16h1v1h-1zM19 16h1v1h-1zM23 16h1v1h-1zM25 16h2v1h-2zM0 17h1v1h-1zM3 17h1v1h-1zM5 17h1v1h-1zM8 17h1v1h-1zM10 17h1v1h-1zM15 17h5v1h-5zM21 17h4v1h-4zM26 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM2 18h3v1h-3zM6 18h1v1h-1zM8 18h1v1h-1zM10 18h3v1h-3zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM0 19h1v1h-1zM3 19h3v1h-3zM7 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM14 19h1v1h-1zM16 19h1v1h-1zM19 19h1v1h-1zM21 19h1v1h-1zM27 19h1v1h-1zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM9 20h4v1h-4zM16 20h2v1h-2zM20 20h5v1h-5zM26 20h3v1h-3zM8 21h3v1h-3zM12 21h4v1h-4zM17 21h4v1h-4zM24 21h5v1h-5zM0 22h7v1h-7zM9 22h1v1h-1zM11 22h7v1h-7zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM13 23h1v1h-1zM15 23h1v1h-1zM19 23h2v1h-2zM24 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h4v1h-4zM14 24h2v1h-2zM17 24h2v1h-2zM20 24h5v1h-5zM26 24h1v1h-1zM28 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h3v1h-3zM12 25h2v1h-2zM15 25h4v1h-4zM20 25h1v1h-1zM25 25h2v1h-2zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h4v1h-4zM14 26h1v1h-1zM17 26h1v1h-1zM21 26h7v1h-7zM0 27h1v1h-1zM6 27h1v1h-1zM12 27h1v1h-1zM16 27h1v1h-1zM20 27h2v1h-2zM23 27h3v1h-3zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM11 28h1v1h-1zM13 28h1v1h-1zM18 28h2v1h-2zM24 28h1v1h-1zM26 28h1v1h-1z';
const qrSvg=n=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${QR_N+8} ${QR_N+8}" width="${n}" height="${n}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="${QR_N+8}" height="${QR_N+8}" fill="#fff"/><path d="${QR_D}" fill="#000"/></svg>`;
function svgPng(svg,px,alpha){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=px;const g=cv.getContext('2d');g.globalAlpha=alpha||1;g.imageSmoothingEnabled=false;g.drawImage(img,0,0,px,px);res(cv.toDataURL('image/png'))};img.onerror=()=>rej(new Error('Could not draw the image'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
const NOTICE=['© 2026 Ahsaan Labs · Asif Ahsaan. Developed by Asif Ahsaan, Lecturer, Machine Learning & Artificial Intelligence.',
 'This document was generated with the Ahsaan Labs Interactive Learning Platform. The Ahsaan Labs name, logo and document design identify the platform and its author.',
 'The lab software and its documentation are open source under the MIT License (github.com/ahsaanlabs/ahsaanlabs.github.io). That licence applies to the source code and files in the repository.',
 'You are welcome to use this document for personal learning and classroom teaching. Please keep the attribution, watermark and website reference intact, and do not present it under another name.',
 'Standard mathematical concepts and publicly available algorithms remain subject to their respective rights and licences.',
 'Official platform: https://ahsaanlabs.github.io. For institutional use or permissions, please contact Ahsaan Labs.'];
let _docId='';
function newDocId(){const b=location.pathname.split('/').pop().replace(/\.html$/,''),code=({'neural-network':'NN'}[b]||b||'LAB').toUpperCase(),d=new Date(),ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'),A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint32Array(5);crypto.getRandomValues(r);return `AL-${code}-${ymd}-`+[...r].map(v=>A[v%A.length]).join('')}
function coverHTML(id){const h1=((document.querySelector('h1')||{}).textContent||document.title).trim(),i=h1.indexOf(':'),title=i>0?h1.slice(0,i):h1.split('·')[0].trim(),sub=i>0?h1.slice(i+1).trim():'',kick=((document.querySelector('.kick')||{}).textContent||'Artificial Intelligence · Interactive lab').trim(),date=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  return `<section class="pcover"><div class="cvband"></div><div class="cvbrand"><span>${logoSvg(58)}</span><div><div class="cvname">AHSAAN <b>LABS</b></div><div class="cvtag">Understand. Visualize. Learn.</div></div></div><div class="cvmid"><span class="cvkick">${esc(kick)}</span><div class="cvtitle">${esc(title)}</div><div class="cvsub">${esc(sub.charAt(0).toUpperCase()+sub.slice(1))}</div><div class="cvwb">Interactive Visual Learning Workbook</div></div><div class="cvhero">${logoSvg(230)}</div><div class="cvmeta"><div><div class="cvauth">Asif Ahsaan</div><div class="cvrole">Lecturer · Machine Learning &amp; AI</div><div class="cvid">Document ID: ${esc(id)}<br>Generated ${esc(date)}</div></div><div class="cvqr">${qrSvg(92)}<span>Scan to open Ahsaan Labs</span></div></div><div class="cvfoot"><div>© 2026 Ahsaan Labs · Asif Ahsaan</div><div class="cvurl">ahsaanlabs.github.io</div></div></section>`}
function noticeHTML(){return `<div class="pnotice"><h2>Copyright &amp; intellectual property notice</h2><div class="pnrow"><div>${NOTICE.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="pnqr">${qrSvg(84)}<span>ahsaanlabs.github.io</span></div></div></div>`}
let _pvBrand=null;
async function brandImages(){return{logo:await logoPng(256,1),wm:await logoPng(900,.06),qr:await svgPng(qrSvg(29*12),348,1)}}
const PH_NAMES={S:'Setup',F:'Forward',B:'Backward',U:'Update',C:'Check'};
function cfgRows(cfg){const rows=[];for(const [k,v] of Object.entries(cfg)){if(k==='tok'||k==='gran')continue;if(v&&typeof v==='object'&&!Array.isArray(v))continue;
  const t=Array.isArray(v)?JSON.stringify(v,(kk,x)=>typeof x==='number'?+x.toFixed(4):x).slice(0,140):String(v);rows.push(`<tr><td>${esc(k)}</td><td>${esc(t)}</td></tr>`);}return rows.join('');}
function pdfDocHTML(o,diagrams){const cfg=S.cfg,title=document.title;
  let h=(o.cover?coverHTML(_docId):'')+`<div class="phead"${o.cover?' hidden':''}><span class="plogo">${logoSvg(46)}</span><div><div class="pbrand">AHSAAN LABS</div><div class="ptag">Interactive AI lab · lecture notes</div></div></div><h1>${esc(title)}</h1><div class="psub">Ahsaan Labs · Asif Ahsaan · ahsaanlabs.github.io</div>`;
  h+=`<h2>The example</h2><table class="pt"><thead><tr><th>Setting</th><th>Value</th></tr></thead><tbody>${cfgRows(cfg)}</tbody></table>`;
  if(o.concepts&&steps.gloss&&steps.gloss.length)h+=`<h2>Concepts</h2>`+steps.gloss.map(cardHTML).join('');
  if(o.calc){h+=`<h2>Step-by-step calculations (${steps.length} steps)</h2>`;
    steps.forEach((s,i)=>{h+=`<div class="pstep"><div class="pk">Step ${i+1} of ${steps.length} · ${PH_NAMES[s.ph]||''}</div><div class="pt2">${rt(s.title)}</div><div class="pp">Path: ${esc(s.path||'')}</div>`
      +(diagrams&&diagrams[i]?`<div class="psvg">${diagrams[i]}</div>`:'')
      +(s.ops&&s.ops.key&&s.ops.key.length?`<div class="opkey">${keyHTML(s.ops.key)}</div>`:'')
      +`<ul>${(s.what||[]).map(w=>`<li>${rt(w)}</li>`).join('')}</ul><div class="pres">${(s.res||[]).map(r=>K(r,true)).join('')}</div>`+(s.say?`<div class="psay"><b>Teaching note:</b> ${rt(s.say)}</div>`:'')+`</div>`;});}
  if(o.cover)h+=noticeHTML();
  return`<div class="pdoc">${h}</div>`;}
function openPdf(){const old=document.getElementById('pdfroot');if(old)old.remove();_docId=newDocId();
  if(!document.getElementById('psvgcss')){const st=document.createElement('style');st.id='psvgcss';st.textContent=SVGCSS.split('}').filter(x=>x.trim()).map(x=>'#pdfpage .psvg '+x.trim()+'}').join('\n');document.head.appendChild(st);}/* diagram labels need these styles outside the live lab */
  const root=document.createElement('div');root.id='pdfroot';
  root.innerHTML=`<div class="pwm" aria-hidden="true">${logoSvg(600)}</div><div id="pdfbar"><b>PDF preview</b><label><input type="checkbox" id="po-v" checked> Cover and notice</label><label><input type="checkbox" id="po-c" checked> Concepts</label><label><input type="checkbox" id="po-k" checked> Calculations</label><label><input type="checkbox" id="po-d" ${steps.length<=70?'checked':''}> Diagram with every step</label><span class="pdfnote">Check the preview. If it looks right, press Download and choose “Save as PDF”.</span><span style="flex:1"></span><button class="btn pri" id="po-dl">⬇ Download PDF</button><button class="btn" id="po-x">Close</button></div><div id="pdfscroll"><div id="pdfpage"><div class="pdoc">Preparing the preview…</div></div></div>`;
  document.body.appendChild(root);
  const page=root.querySelector('#pdfpage');let busy=false;
  const render=()=>{if(busy)return;busy=true;page.innerHTML='<div class="pdoc">Preparing the preview…</div>';
    setTimeout(()=>{const o={cover:root.querySelector('#po-v').checked,concepts:root.querySelector('#po-c').checked,calc:root.querySelector('#po-k').checked,diag:root.querySelector('#po-d').checked};let diagrams=null;
      if(o.diag&&o.calc&&typeof go==='function'){const saved=S.i;diagrams=[];for(let i=0;i<steps.length;i++){go(i);const sv=document.querySelector('#svg');diagrams.push(sv?sv.outerHTML.replace(/id="([^"]+)"/g,(m,a)=>`id="${a}__${i}"`).replace(/url\(#([^)]+)\)/g,(m,a)=>`url(#${a}__${i})`):'');}go(saved);}
      page.innerHTML=pdfDocHTML(o,diagrams);
      page.querySelectorAll('.pres').forEach(p=>{const cw=p.clientWidth;p.querySelectorAll('.katex-display').forEach(d=>{const k=d.querySelector('.katex');const w=k?k.getBoundingClientRect().width:0;if(w>cw+2)d.style.zoom=Math.max(.45,cw/w);});});
      busy=false;},30);};
  ['#po-v','#po-c','#po-k','#po-d'].forEach(s=>root.querySelector(s).onchange=render);
  root.querySelector('#po-x').onclick=()=>root.remove();
  root.querySelector('#po-dl').onclick=()=>{const t=document.title;document.title=t.split('·')[0].trim().replace(/[^A-Za-z0-9 _-]/g,'')+' - Ahsaan Labs';window.addEventListener('afterprint',()=>{document.title=t;},{once:true});window.print();};
  document.addEventListener('keydown',function esc_(e){if(e.key==='Escape'&&document.getElementById('pdfroot')){document.getElementById('pdfroot').remove();document.removeEventListener('keydown',esc_);}});
  render();}
/* ---------- PPTX export (PptxGenJS + html2canvas loaded on demand from a CDN) ---------- */
const PPTX_URL=['https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js','https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'],H2C_URL=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'];
/* Integrity hashes: the browser refuses a CDN file that differs from the published release. Update when a version changes. */
const SRI_PPTX='sha256-zQeMqekcb54GHuCjwxDW/xV8OnGx3qf0D9U4GAFyZv8=',SRI_H2C='sha256-6H5VB5QyLldKH9oMFUmjxw2uWpPZETQXpCkBaDjquMs=';
const SRI={[PPTX_URL[0]]:SRI_PPTX,[PPTX_URL[1]]:SRI_PPTX,[H2C_URL[0]]:'sha512-BNaRQnYJYiPSqHHDb58B0yaPfCu+Wgds8Gp/gU33kqBtgNS4tSPHuGibyoeqMV/TJlSKda6FXzoEyYGjTe+vXA==',[H2C_URL[1]]:SRI_H2C};
async function loadScript(urls){for(const u of [].concat(urls)){const ok=await new Promise(r=>{if(document.querySelector(`script[data-u="${u}"]`))return r(true);const s=document.createElement('script');if(SRI[u]){s.integrity=SRI[u];s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';}s.src=u;s.dataset.u=u;s.onload=()=>r(true);s.onerror=()=>{s.remove();r(false);};document.head.appendChild(s);});if(ok)return;}throw new Error('Could not load the PowerPoint library');}
const SVGCSS='.chipbg{fill:#fff;stroke:#CFD8E3;stroke-width:1}.gbg{fill:#FDECEA;stroke:#E3A59D}.chip{font-size:11px;fill:#1f2937;font-weight:600}.gtx{fill:#8E2A1F}.zl{font-size:11px;letter-spacing:.16em;font-weight:700;fill:#8A97A8}.ntag{font-size:11px;font-weight:700;fill:#64748B}.tnum{font-variant-numeric:tabular-nums}.halo{paint-order:stroke;stroke:#fff;stroke-width:3.2px;stroke-linejoin:round}.chipg rect{fill:#fff;fill-opacity:.94;stroke:#DEDED8;stroke-width:1}.chipg.gr rect{fill:#FDE8E6;stroke:#f0b9b3}.chipg.ac rect{stroke:#0D9488;stroke-width:1.8}.chipg text{font-size:10.5px;fill:#115E59}.chipg.gr text{fill:#C0392B;font-weight:600}.chipg.ng text{fill:#B1500F}text{font-family:Arial,Helvetica,sans-serif}';
function svgToPng(svgEl,width){return new Promise((res,rej)=>{const c=svgEl.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');const vb=c.getAttribute('viewBox').split(/\s+/).map(Number),w=vb[2],h=vb[3];c.setAttribute('width',w);c.setAttribute('height',h);
  c.insertAdjacentHTML('afterbegin',`<style>${SVGCSS}</style>`);const img=new Image();
  img.onload=()=>{const sc=width/w,cv=document.createElement('canvas');cv.width=width;cv.height=Math.round(h*sc);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);res({data:cv.toDataURL('image/png'),w:cv.width,h:cv.height});};
  img.onerror=()=>rej(new Error('Could not draw the diagram'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c));});}
let _pf=null;
async function pptxFrame(){if(_pf)return _pf;const f=document.createElement('iframe');f.style.cssText='position:fixed;left:0;top:0;width:1300px;height:2400px;opacity:0;pointer-events:none;border:0;z-index:-1';document.body.appendChild(f);const d=f.contentDocument;d.open();
  d.write('<!DOCTYPE html><html><head><meta charset="utf-8">'+[...document.querySelectorAll('head style')].map(s=>'<style>'+s.textContent+'</style>').join('')+'</head><body style="margin:0;padding:0;max-width:none;background:#fff"></body></html>');d.close();await new Promise(r=>setTimeout(r,400));_pf=f;return f;}
async function htmlToPng(html,wpx,scale){const f=await pptxFrame(),d=f.contentDocument,box=d.createElement('div');box.className='pptxbox';box.style.cssText=`width:${wpx}px;background:#fff;padding:6px 8px;box-sizing:border-box`;box.innerHTML=html;d.body.innerHTML='';d.body.appendChild(box);
  try{await d.fonts.ready;}catch(e){}const cv=await html2canvas(box,{scale:scale||1.6,backgroundColor:'#ffffff',logging:false});return{data:cv.toDataURL('image/png'),w:cv.width,h:cv.height};}
const plainTxt=s=>String(s||'').replace(/\$([^$]*)\$/g,'$1').replace(/\\(?:left|right|textcolor\{[^}]*\}|mathbf|text|small|quad|qquad|,|;|!)/g,' ').replace(/\\([a-zA-Z]+)/g,(m,a)=>({delta:'δ',sigma:'σ',tanh:'tanh',odot:'⊙',cdot:'·',times:'×',theta:'θ',eta:'η',partial:'∂',sum:'Σ',ln:'ln',max:'max',tilde:'~'}[a]||'')).replace(/[{}^_]/g,'').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
const fitBox=(img,bw,bh)=>{const r=Math.min(bw/img.w,bh/img.h);return{w:img.w*r,h:img.h*r};};
async function buildPptx(o,prog){await loadScript(PPTX_URL);await loadScript(H2C_URL);
  const pptx=new PptxGenJS();pptx.layout='LAYOUT_WIDE';pptx.title=document.title;pptx.author='Asif Ahsaan';
  const BR=_pvBrand=await brandImages();
  pptx.defineSlideMaster({title:'VL',background:{color:'FFFFFF'},objects:[{image:{x:3.9,y:1.15,w:5.5,h:5.5,data:BR.wm}},{rect:{x:0,y:0,w:13.33,h:0.12,fill:{color:'0D9488'}}},{image:{x:12.55,y:.17,w:.5,h:.5,data:BR.logo}},{text:{text:'AHSAAN LABS',options:{x:10.2,y:.2,w:2.25,h:.26,fontSize:9,bold:true,color:'102B31',fontFace:'Arial',align:'right',charSpacing:3}}},{rect:{x:.35,y:7.07,w:12.63,h:.01,fill:{color:'D9E2E1'}}},{text:{text:COPY_LINE,options:{x:0.35,y:7.12,w:10,h:0.28,fontSize:9,color:'888888',fontFace:'Arial'}}}],slideNumber:{x:12.5,y:7.12,fontSize:9,color:'888888',fontFace:'Arial'}});
  const sel=steps.map((s,i)=>({s,i})).filter(({s})=>(s.ph==='S'&&o.setup)||(s.ph==='F'&&o.fwd)||(s.ph==='B'&&o.bwd)||((s.ph==='U'||s.ph==='C')&&o.upd));
  const total=sel.length+(o.concepts?(steps.gloss||[]).length:0)+(o.title?1:0)+1;let done=0;const tick=m=>{done++;prog&&prog(done,total,m);};
  if(o.title){const sl=pptx.addSlide({masterName:'VL'});
    sl.addImage({data:BR.logo,x:.6,y:.55,w:1.0,h:1.0});
    sl.addText('AHSAAN LABS',{x:1.85,y:.72,w:8,h:.5,fontSize:24,bold:true,color:'102B31',fontFace:'Arial',charSpacing:6});
    sl.addText('Interactive AI labs · step-by-step visual lectures',{x:1.85,y:1.2,w:9,h:.35,fontSize:13,color:'6B7280',fontFace:'Arial'});
    sl.addShape(pptx.ShapeType.rect,{x:.6,y:1.85,w:12.13,h:.04,fill:{color:'0D9488'},line:{color:'0D9488',width:0}});
    sl.addText(document.title.split('·')[0].trim(),{x:.6,y:2.05,w:12,h:.8,fontSize:34,bold:true,color:'1E5873',fontFace:'Arial'});
    sl.addText('Worked example used in this lecture',{x:.6,y:2.85,w:12,h:.35,fontSize:14,color:'555555',fontFace:'Arial'});
    const ents=Object.entries(S.cfg).filter(([k,v])=>k!=='tok'&&k!=='gran'&&!(v&&typeof v==='object'&&!Array.isArray(v))).slice(0,10);
    const hc={bold:true,color:'FFFFFF',fill:{color:'102B31'},fontSize:11};
    const rows=[[{text:'Setting',options:hc},{text:'Value',options:hc}]].concat(ents.map(([k,v],ri)=>{const fill={color:ri%2?'F1F7F6':'FFFFFF'};return[{text:k,options:{bold:true,color:'087F75',fontSize:11,fill}},{text:(Array.isArray(v)?JSON.stringify(v,(kk,x)=>typeof x==='number'?+x.toFixed(4):x):String(v)).slice(0,90),options:{fontSize:11,color:'1D2229',fill}}]}));
    if(ents.length)sl.addTable(rows,{x:.6,y:3.3,w:12.13,colW:[2.4,9.73],rowH:.27,fontFace:'Arial',border:{type:'solid',color:'D9E2E1',pt:.5},valign:'middle',margin:[0,.1,0,.1]});
    sl.addText('Asif Ahsaan · Lecturer, Machine Learning & AI',{x:.6,y:6.55,w:12,h:.4,fontSize:14,color:'0D9488',bold:true,fontFace:'Arial'});tick('title');}
  if(o.concepts)for(const c of (steps.gloss||[])){const sl=pptx.addSlide({masterName:'VL'});sl.addText(plainTxt(c.title),{x:.4,y:.3,w:11.6,h:.7,fontSize:26,bold:true,color:'1E5873',fontFace:'Arial'});
    sl.addText('CONCEPT',{x:.4,y:.18,w:4,h:.25,fontSize:10,color:'B58B00',bold:true,fontFace:'Arial'});
    const im=await htmlToPng(`<div class="lcard" style="border:0"><p style="font-size:20px"><b>What it is:</b> ${rt(c.what)}</p><p style="font-size:20px;margin-top:14px"><b>Why we use it:</b> ${rt(c.why)}</p></div>`,1150,1.6);
    const f=fitBox(im,12.4,5.6);sl.addImage({data:im.data,x:.45,y:1.3,w:f.w,h:f.h});tick('concept');}
  const saved=S.i;
  for(const {s,i} of sel){go(i);const sl=pptx.addSlide({masterName:'VL'});
    sl.addText(`STEP ${i+1} OF ${steps.length} · ${(PH_NAMES[s.ph]||'').toUpperCase()}`,{x:.4,y:.18,w:8,h:.25,fontSize:10,color:'6b7280',bold:true,fontFace:'Arial'});
    sl.addText(plainTxt(s.title),{x:.4,y:.42,w:11.6,h:.6,fontSize:22,bold:true,color:'1d2229',fontFace:'Arial'});
    sl.addText('Path: '+(s.path||''),{x:.4,y:.98,w:12.5,h:.25,fontSize:10,color:'6b7280',fontFace:'Arial'});
    const cb=await htmlToPng(`<div class="pres">${(s.res||[]).map(r=>K(r,true)).join('')}</div>`,1220,1.6);
    const tall=o.diagram&&cb.h/cb.w*12.5>2.3,cf=fitBox(cb,12.5,o.diagram?2.3:3.7),calcH=tall?.4:cf.h;
    const top=o.diagram?1.3:1.4,availH=6.95-top-calcH-.2;
    let dimg=null,df=null;
    if(o.diagram){const sv=document.querySelector('#svg');if(sv){dimg=await svgToPng(sv,1500);df=fitBox(dimg,8.1,availH);}}
    const wx=df?(.35+df.w+.3):.45,ww=df?Math.max(3.6,12.95-wx):12.4;
    const wk=await htmlToPng(`${s.ops&&s.ops.key&&s.ops.key.length?`<div class="opkey">${keyHTML(s.ops.key)}</div>`:''}<ul>${(s.what||[]).map(w=>`<li>${rt(w)}</li>`).join('')}</ul>`,Math.round(ww*92),1.7);
    const wf=fitBox(wk,ww,availH);
    const rowH=Math.max(df?df.h:0,wf.h),shift=Math.max(0,Math.min(.7,(6.95-top-(rowH+.25+calcH))*.35)),ty=top+shift;
    if(dimg)sl.addImage({data:dimg.data,x:.35,y:ty,w:df.w,h:df.h});
    sl.addImage({data:wk.data,x:wx,y:ty,w:wf.w,h:wf.h});
    const cy=ty+rowH+.25;
    if(!tall)sl.addImage({data:cb.data,x:.4,y:cy,w:cf.w,h:cf.h});else sl.addText('The calculation continues on the next slide →',{x:.4,y:cy,w:12.5,h:.4,fontSize:14,italic:true,color:'0D9488',fontFace:'Arial'});
    sl.addNotes(`${plainTxt(s.title)}\n\n${(s.what||[]).map(plainTxt).join('\n')}\n\nTeaching note: ${plainTxt(s.say)}`);
    if(tall){const s2=pptx.addSlide({masterName:'VL'});s2.addText(`${plainTxt(s.title)} (calculation)`,{x:.4,y:.3,w:11.6,h:.6,fontSize:20,bold:true,color:'1d2229',fontFace:'Arial'});const f2=fitBox(cb,12.5,6.0);s2.addImage({data:cb.data,x:.4,y:1.1,w:f2.w,h:f2.h});}
    tick('step');}
  {const sl=pptx.addSlide({masterName:'VL'});
    sl.addText('Copyright & intellectual property notice',{x:.4,y:.42,w:11.6,h:.6,fontSize:24,bold:true,color:'1E5873',fontFace:'Arial'});
    {let ny=1.35;NOTICE.forEach((t,k)=>{const fs=k===0?15:13,ln=Math.ceil(t.length/(k===0?95:105)),h=ln*fs*.0178+.12;sl.addText(t,{x:.45,y:ny,w:9.4,h,fontSize:fs,bold:k===0,color:k===0?'102B31':'374151',fontFace:'Arial',valign:'top',margin:0});ny+=h+.14});}
    sl.addImage({data:BR.qr,x:10.5,y:1.5,w:2.1,h:2.1});
    sl.addText('Scan to open\nahsaanlabs.github.io',{x:10.2,y:3.7,w:2.7,h:.6,fontSize:11,color:'0D9488',bold:true,align:'center',fontFace:'Arial'});tick('notice');}
  go(saved);if(_pf){_pf.remove();_pf=null;}return pptx;}
/* ---------- PPTX preview: each slide is recorded while it is built, shown on screen, and saved only when the person presses Download ---------- */
let _pvRec=null;
function pvRecorder(){if(!window.PptxGenJS||PptxGenJS.prototype.__pv)return;const orig=PptxGenJS.prototype.addSlide;
  PptxGenJS.prototype.addSlide=function(){const sl=orig.apply(this,arguments),rec={els:[],notes:''};if(_pvRec)_pvRec.push(rec);
    const wrap=(n,fn)=>{const o=sl[n];if(typeof o!=='function')return;sl[n]=function(){try{fn(arguments)}catch(e){}return o.apply(this,arguments)}};
    const cp=o=>Object.assign({},o||{},o&&o.colW?{colW:o.colW.slice()}:{});/* the library rewrites options in place, so keep a copy */
    wrap('addText',a=>rec.els.push({t:'text',text:a[0],o:cp(a[1])}));wrap('addImage',a=>rec.els.push({t:'img',o:cp(a[0])}));
    wrap('addTable',a=>rec.els.push({t:'table',rows:JSON.parse(JSON.stringify(a[0])),o:cp(a[1])}));wrap('addNotes',a=>{rec.notes=String(a[0]||'')});return sl};
  PptxGenJS.prototype.__pv=1;}
function pvSlideHTML(r,i){const W=13.333,H=7.5,pc=(v,t)=>(v/t*100).toFixed(3)+'%',pos=o=>`left:${pc(o.x||0,W)};top:${pc(o.y||0,H)};width:${pc(o.w||1,W)};height:${pc(o.h||.4,H)}`;
  let h='<div class="pvs">'+(_pvBrand?`<img class="pvwm" alt="" src="${_pvBrand.wm}">`:'')+'<div class="pvband"></div>'+(_pvBrand?`<img class="pvlogo" alt="" src="${_pvBrand.logo}"><div class="pvname">AHSAAN LABS</div>`:'');
  r.els.forEach(e=>{const o=e.o;
    if(e.t==='img'&&o.data)h+=`<img alt="" src="${o.data}" style="${pos(o)}">`;
    else if(e.t==='text')h+=`<div class="pvt" style="${pos(o)};font-size:${((o.fontSize||18)/960*100).toFixed(3)}cqw;color:#${o.color||'222222'};font-weight:${o.bold?700:400};font-style:${o.italic?'italic':'normal'};text-align:${o.align||'left'}">${esc(String(e.text))}</div>`;
    else if(e.t==='table'){const cw=o.colW||[],fs=(12/960*100).toFixed(3);h+=`<table class="pvtb" style="left:${pc(o.x||0,W)};top:${pc(o.y||0,H)};width:${pc(o.w||12,W)};font-size:${fs}cqw">`+e.rows.map(row=>'<tr>'+row.map((c,k)=>`<td style="width:${pc(cw[k]||1,o.w||12)};${c.options&&c.options.bold?'font-weight:700;':''}${c.options&&c.options.color?'color:#'+c.options.color+';':''}${c.options&&c.options.fill?'background:#'+c.options.fill.color+';':''}">${esc(String(c.text!=null?c.text:c))}</td>`).join('')+'</tr>').join('')+'</table>';}});
  return h+`<div class="pvfoot">${esc(COPY_LINE)}</div><div class="pvnum">${i+1}</div></div>`;}
function showPptxPreview(slides,pptx,fileName,onClose){const old=document.getElementById('pxpv');if(old)old.remove();
  const v=document.createElement('div');v.id='pxpv';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','PowerPoint preview');
  v.innerHTML=`<div class="pvbar"><b>Preview</b><span>${slides.length} slide${slides.length===1?'':'s'}. Check them, then press Download.</span><span style="flex:1"></span><button class="btn pri" id="pv-dl">⬇ Download PPTX</button><button class="btn" id="pv-bk">← Back to options</button></div><div class="pvlist">${slides.map((r,i)=>`<div class="pvwrap">${pvSlideHTML(r,i)}${r.notes?`<details class="pvnotes"><summary>Speaker notes</summary><div>${esc(r.notes)}</div></details>`:''}</div>`).join('')}<div class="pvhint">Preview is a close picture of the file. Fonts and spacing may differ slightly in PowerPoint. Titles and notes stay editable.</div></div>`;
  document.body.appendChild(v);const close=()=>{v.remove();document.removeEventListener('keydown',kd);onClose&&onClose();},kd=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',kd);
  v.querySelector('#pv-bk').onclick=close;
  v.querySelector('#pv-dl').onclick=async()=>{const b=v.querySelector('#pv-dl');b.disabled=true;b.textContent='Saving…';try{await pptx.writeFile({fileName});b.textContent='✓ Downloaded';}catch(e){b.textContent='Failed: '+e.message;}setTimeout(()=>{b.disabled=false;b.textContent='⬇ Download PPTX'},2500);};
  v.querySelector('#pv-dl').focus();}
function openPptx(){const old=document.getElementById('pptxroot');if(old)old.remove();
  const cnt=ph=>steps.filter(s=>ph.includes(s.ph)).length,g=(steps.gloss||[]).length;
  const root=document.createElement('div');root.id='pptxroot';root.innerHTML=`<div class="pxbox"><h3>Make a PowerPoint for class</h3><div class="pxnote">One slide per step: title, the diagram of that step, the explanation and the calculation. Formulas and diagrams become pictures, titles and notes stay editable text. The teaching note goes into the speaker notes.</div>
    <div class="pxsel"><button class="btn" id="px-all" type="button">Select all</button><button class="btn" id="px-none" type="button">Clear all</button></div>
    <div class="pxopts"><label><input type="checkbox" id="px-t" checked> Title slide with the example</label><label><input type="checkbox" id="px-c" checked> Concept slides (${g})</label><label><input type="checkbox" id="px-s" checked> Setup (${cnt('S')})</label><label><input type="checkbox" id="px-f" checked> Forward pass steps (${cnt('F')})</label><label><input type="checkbox" id="px-b" checked> Backward pass steps (${cnt('B')})</label><label><input type="checkbox" id="px-u" checked> Update and check (${cnt('UC')})</label><label><input type="checkbox" id="px-d" checked> Diagram on every slide</label></div>
    <div class="pxcount" id="px-n"></div><div class="pxbar"><div id="px-p"></div></div><div class="pxmsg" id="px-m"></div>
    <div class="pxbtns"><button class="btn pri" id="px-go">Build preview</button><button class="btn" id="px-x">Close</button></div><div class="pxnote" style="margin-top:8px">You see every slide first. Nothing is saved until you press Download. Needs an internet connection the first time (it loads the PowerPoint library). Building takes about a second per slide.</div></div>`;
  document.body.appendChild(root);const q=s=>root.querySelector(s);
  const opts=()=>({title:q('#px-t').checked,concepts:q('#px-c').checked,setup:q('#px-s').checked,fwd:q('#px-f').checked,bwd:q('#px-b').checked,upd:q('#px-u').checked,diagram:q('#px-d').checked});
  const est=()=>{const o=opts(),n=(o.title?1:0)+(o.concepts?g:0)+(o.setup?cnt('S'):0)+(o.fwd?cnt('F'):0)+(o.bwd?cnt('B'):0)+(o.upd?cnt('UC'):0);q('#px-n').textContent=`About ${n} slides`;};
  root.querySelectorAll('input').forEach(i=>i.onchange=est);est();
  const setAll=v=>{root.querySelectorAll('.pxopts input').forEach(i=>i.checked=v);est()};q('#px-all').onclick=()=>setAll(true);q('#px-none').onclick=()=>setAll(false);
  q('#px-x').onclick=()=>root.remove();
  q('#px-go').onclick=async()=>{const b=q('#px-go');b.disabled=true;q('#px-m').textContent='Loading the PowerPoint library…';q('#px-p').style.width='2%';
    try{await loadScript(PPTX_URL);pvRecorder();_pvRec=[];
      const pptx=await buildPptx(opts(),(d,t)=>{q('#px-p').style.width=Math.round(d/t*100)+'%';q('#px-m').textContent=`Slide ${d} of ${t}…`;});
      const rec=_pvRec;_pvRec=null;q('#px-m').textContent='Preview ready.';q('#px-p').style.width='100%';
      showPptxPreview(rec,pptx,document.title.split('·')[0].trim().replace(/[^A-Za-z0-9 _-]/g,'')+' - Ahsaan Labs.pptx',()=>{q('#px-m').textContent='';q('#px-p').style.width='0';});}
    catch(e){_pvRec=null;q('#px-m').textContent='Sorry, it did not work: '+e.message+' (check your internet connection and try again).';}b.disabled=false;};}
