/* ================= Step by step: the lesson, with pictures drawn from the real counts ================= */
const SW=960,SH=430,SF='IBM Plex Sans, Arial, sans-serif';
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||14}" font-weight="${o.w||500}" fill="${o.fill||'#1f2937'}" text-anchor="${o.a||'start'}" font-family="${SF}">${esc(s)}</text>`;
const isTag=t=>t===NG.START||t===NG.END;
const tokStyle=t=>isTag(t)?{fill:'#E6F4F2',stroke:'#0D9488',color:'#115E59'}:{};
const chipW=(t,fs=14)=>Math.max(34,Math.round(ngPlain(t).length*fs*.6+20));
function chip(x,y,t,o={}){const fs=o.fs||14,w=o.w||chipW(t,fs),h=o.h||26;
  return`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${o.fill||'#fff'}" stroke="${o.stroke||'#CBD5E1'}" stroke-width="${o.sw||1.4}"/><text x="${x+w/2}" y="${y+h/2+fs*.35}" text-anchor="middle" font-size="${fs}" font-weight="${o.bold?700:500}" fill="${o.color||'#1f2937'}" font-family="${SF}">${esc(ngPlain(t))}</text>`;}
/* a gram: the history in grey, the predicted word in teal */
function gramChip(x,y,h,w,fs=13){const hp=h?ngPlain(h)+' ':'',wp=ngPlain(w),wd=Math.round((hp.length+wp.length)*fs*.6+22);
  return[`<rect x="${x}" y="${y}" width="${wd}" height="28" rx="8" fill="#fff" stroke="#CBD5E1" stroke-width="1.3"/><text x="${x+wd/2}" y="${y+18.5}" text-anchor="middle" font-size="${fs}" font-family="${SF}" xml:space="preserve"><tspan fill="#94A3B8">${esc(hp)}</tspan><tspan fill="#0F766E" font-weight="700">${esc(wp)}</tspan></text>`,wd];}
const bar=(x,y,w,col,h=16)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="4" fill="${col||'#0D9488'}"/>`;
const frac=(a,b)=>String.raw`\dfrac{${a}}{${b}}`;
const histWords=h=>h?ngPlain(h):'';

function dCorpus(show){
  let s=T(40,36,show?'The same sentences with start and end tokens':'The corpus: four short sentences',{fs:16,w:700,fill:'#334155'});
  NG.CORPUS.forEach((line,i)=>{const y=62+i*60;s+=T(40,y+21,'S'+(i+1),{fs:13,fill:'#94A3B8',w:700});let x=74;
    for(const t of show?[NG.START,...ngTok(line),NG.END]:ngTok(line)){const w=chipW(t,16);s+=chip(x,y,t,{...tokStyle(t),w,fs:16,h:34,bold:isTag(t)});x+=w+10;}});
  if(show)s+=chip(74,330,NG.START,{...tokStyle(NG.START),fs:14,bold:1})+T(128,349,'marks the start of a sentence',{fs:13.5,fill:'#475569'})+chip(408,330,NG.END,{...tokStyle(NG.END),fs:14,bold:1})+T(470,349,'marks the end of a sentence',{fs:13.5,fill:'#475569'});
  return s;}

const box=(x,y,w,h,fill,stroke)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
/* Step 1 of the method: count N and V. The start token is not counted, the end token is. */
function dNV(m1){
  let s=T(40,30,'Count every token except <s>, and keep </s>',{fs:16,w:700,fill:'#334155'});const tot=[];
  m1.sents.forEach((w,i)=>{const y=52+i*40,toks=[...w,NG.END];tot.push(toks.length);s+=T(40,y+18,'S'+(i+1),{fs:13,fill:'#94A3B8',w:700});let x=74;
    for(const t of toks){const wd=chipW(t,13);s+=chip(x,y,t,{...tokStyle(t),w:wd,fs:13,h:26,bold:isTag(t)});x+=wd+6;}
    s+=T(700,y+18,'= '+toks.length+' tokens',{fs:14,w:700,fill:'#334155'});});
  s+=box(40,226,330,60,'#E6F4F2','#0D9488')+T(56,252,'N  =  '+tot.join(' + ')+'  =  '+m1.total,{fs:17,w:800,fill:'#115E59'})+T(56,274,'N: tokens in the corpus',{fs:12.5,fill:'#475569'});
  s+=T(400,246,'Vocabulary: the different tokens',{fs:14,w:700,fill:'#334155'});let x=400,y=260;
  for(const w of m1.words){const wd=chipW(w,14);if(x+wd>930){x=400;y+=34;}s+=chip(x,y,w,{...tokStyle(w),w:wd,fs:14,h:28,bold:isTag(w)});x+=wd+8;}
  s+=box(40,304,330,60,'#F5F3FF','#7C3AED')+T(56,330,'V  =  '+m1.V,{fs:17,w:800,fill:'#5B21B6'})+T(56,352,'V: different tokens (including </s>)',{fs:12.5,fill:'#475569'});
  return s+T(400,402,'<s> is only ever a history, so it is in neither N nor V.',{fs:13,fill:'#64748B'});}

function dWindows(){
  const words=ngTok(NG.CORPUS[0]);let s=T(40,34,'S1:  '+words.join(' '),{fs:16,w:700,fill:'#334155'});
  [[1,0,'N = 1  unigram: no history, each token on its own'],[2,1,'N = 2  bigram: 1 token of history'],[3,1,'N = 3  trigram: 2 tokens of history']].forEach(([n,st,lab],r)=>{
    const y=96+r*110;s+=T(40,y-14,lab,{fs:14,w:700,fill:'#0F766E'});const p=ngPad(words,n,st);let x=40,k=0;
    for(let i=n-1;i<p.length;i++){const[g,w]=gramChip(x,y,p.slice(i-n+1,i).join(' '),p[i],13.5);s+=g;x+=w+9;k++;}
    s+=T(40,y+50,r===0?k+' grams: the '+words.length+' words and the end token':r===1?k+' grams: the window slides one token at a time':k+' grams: with only one <s> the first word has no trigram of its own (course convention)',{fs:12.5,fill:'#64748B'});});
  return s+T(40,410,'Grey = history (the tokens before), teal = the token being predicted.',{fs:13,fill:'#475569'});}

function dUnigram(m){
  const d=m.words.map(w=>({w,c:m.vocab.get(w)})).sort((a,b)=>b.c-a.c||(a.w<b.w?-1:1)),mx=d[0].c;let s=T(40,32,'How often each token appears (N = '+m.total+' tokens)',{fs:16,w:700,fill:'#334155'});
  d.forEach((x,i)=>{const y=48+i*32;s+=T(150,y+14,ngPlain(x.w),{a:'end',fs:14.5,w:isTag(x.w)?700:600,fill:isTag(x.w)?'#115E59':'#1f2937'})+bar(166,y,x.c/mx*470,isTag(x.w)?'#7DB8B1':'#0D9488',20)+T(166+x.c/mx*470+12,y+15,`${x.c} / ${m.total} = ${trimZ((x.c/m.total).toFixed(3))}`,{fs:13.5,fill:'#334155'});});
  return s;}

function dMatrix(m,hl){
  const rows=[NG.START,...m.words.filter(w=>w!==NG.END)],cols=m.words,x0=112,cw=66,y0=70,rh=28;let mx=1;m.next.forEach(v=>v.forEach(c=>mx=Math.max(mx,c)));
  let s=T(40,28,'Bigram counts: row = previous word, column = next word',{fs:15.5,w:700,fill:'#334155'});
  cols.forEach((w,j)=>{s+=T(x0+j*cw+cw/2,y0-10,ngPlain(w),{a:'middle',fs:12.5,w:hl&&hl.w===w?800:600,fill:hl&&hl.w===w?'#0F766E':'#475569'});});
  s+=T(x0+cols.length*cw+cw/2,y0-10,'row total',{a:'middle',fs:12,w:700,fill:'#7C3AED'});
  rows.forEach((h,i)=>{const y=y0+i*rh,hot=hl&&hl.h===h;
    if(hot)s+=`<rect x="36" y="${y-2}" width="${x0+(cols.length+1)*cw-30}" height="${rh}" rx="6" fill="rgba(13,148,136,.07)" stroke="#0D9488" stroke-width="1.5"/>`;
    s+=T(x0-10,y+17,ngPlain(h),{a:'end',fs:13,w:hot?800:600,fill:hot?'#0F766E':'#475569'});
    cols.forEach((w,j)=>{const c=ngCount(m,h,w),focus=hl&&hot&&hl.w===w;
      s+=`<rect x="${x0+j*cw+2}" y="${y}" width="${cw-4}" height="${rh-4}" rx="5" fill="${c?`rgba(13,148,136,${(.14+.66*c/mx).toFixed(2)})`:'#F6F8FA'}" stroke="${focus?'#115E59':'none'}" stroke-width="2.4"/>`+T(x0+j*cw+cw/2,y+16,c?String(c):'·',{a:'middle',fs:13.5,w:c?700:400,fill:c&&c/mx>.55?'#fff':c?'#134E4A':'#B6C0CC'});});
    s+=T(x0+cols.length*cw+cw/2,y+16,String(ngHist(m,h)),{a:'middle',fs:13.5,w:700,fill:'#7C3AED'});});
  return s;}

function dRowBars(panels,title){
  let s=T(40,30,title,{fs:15.5,w:700,fill:'#334155'});
  panels.forEach((pn,k)=>{const x0=40+k*470,d=ngDist(pn.m,pn.h,pn.smooth).filter(x=>x.p>0);
    s+=T(x0,74,`after “${histWords(pn.h)}”   (seen ${ngHist(pn.m,pn.h)} times)`,{fs:14.5,w:700,fill:'#0F766E'});
    d.forEach((x,i)=>{const y=92+i*34;s+=T(x0+74,y+15,ngPlain(x.w),{a:'end',fs:14.5,w:600})+bar(x0+86,y,x.p*280,i===0?'#0D9488':'#7DB8B1',20)+T(x0+86+x.p*280+10,y+15,pn.smooth?`${x.c+1}/${ngHist(pn.m,pn.h)+pn.m.V} = ${trimZ(x.p.toFixed(3))}`:`${x.c}/${ngHist(pn.m,pn.h)} = ${trimZ(x.p.toFixed(3))}`,{fs:13,fill:'#334155'});});});
  return s;}

function dChain(m,words,smooth,title){
  const r=ngSentence(m,words,smooth);let s=T(40,30,title,{fs:15.5,w:700,fill:'#334155'});
  s+=T(40,60,'probability of each token given its history',{fs:11.5,w:700,fill:'#94A3B8'})+T(450,60,'counts',{fs:11.5,w:700,fill:'#94A3B8'})+T(570,60,'probability',{fs:11.5,w:700,fill:'#94A3B8'})+T(700,60,'bar',{fs:11.5,w:700,fill:'#94A3B8'});
  r.factors.forEach((f,i)=>{const y=70+i*38,zero=f.p===0;
    if(zero)s+=`<rect x="30" y="${y-3}" width="900" height="32" rx="8" fill="#FDECEA" stroke="#E3A59D"/>`;
    s+=T(40,y+19,'P( '+ngPlain(f.w)+(m.n>1?'  |  '+ngPlain(f.h):'')+' )',{fs:14.5,w:600,fill:zero?'#B42318':'#1f2937'});
    s+=T(450,y+19,smooth?`(${f.c} + 1) / (${f.ch} + ${m.V})`:`${f.c} / ${f.ch||'?'}`,{fs:14,fill:zero?'#B42318':'#334155'})+T(570,y+19,ngFmt(f.p),{fs:14.5,w:700,fill:zero?'#B42318':'#115E59'});
    s+=bar(700,y+4,f.p*200,zero?'#E3A59D':'#0D9488',18);});
  const y=70+r.factors.length*38+4;
  return s+`<line x1="40" y1="${y-6}" x2="920" y2="${y-6}" stroke="#CBD5E1"/>`+T(40,y+18,'Probability of the whole sentence (the product)',{fs:14.5,w:700})+T(570,y+18,ngFmt(r.prob),{fs:15,w:800,fill:r.prob?'#115E59':'#B42318'});}

function dTrigramTable(m,hl){
  const hs=[...m.next.keys()],half=Math.ceil(hs.length/2);
  let s=T(40,30,`Trigram counts: only the ${hs.length} histories that were ever seen`,{fs:15.5,w:700,fill:'#334155'});
  hs.forEach((h,i)=>{const col=i<half?0:1,row=i<half?i:i-half,x0=40+col*470,y=56+row*44,hot=hl&&hl.h===h;
    if(hot)s+=`<rect x="${x0-8}" y="${y-5}" width="450" height="38" rx="9" fill="rgba(13,148,136,.08)" stroke="#0D9488" stroke-width="1.6"/>`;
    const hp=ngPlain(h),hw=Math.round(hp.length*13*.6+20);
    s+=chip(x0,y,h,{w:hw,fs:13,fill:'#F1F5F9',stroke:'#CBD5E1',h:28})+T(x0+hw+8,y+19,'→',{fs:15,fill:'#64748B'});let x=x0+hw+30;
    const nx=[...m.next.get(h).entries()].sort((a,b)=>b[1]-a[1]);
    for(const[w,c]of nx){const t=`${ngPlain(w)} ×${c}`,wd=Math.round(t.length*13*.6+18);s+=chip(x,y,t,{w:wd,fs:13,fill:'#E6F4F2',stroke:'#7DB8B1',color:'#134E4A',h:28});x+=wd+6;}});
  return s;}

function dGenerate(g2,g3){
  let s=T(40,30,'Writing a sentence: always take the most likely next word',{fs:15.5,w:700,fill:'#334155'});
  [[g2,'Bigram (1 word of history)',2,86],[g3,'Trigram (2 words of history)',3,250]].forEach(([g,lab,n,y])=>{
    s+=T(40,y-14,lab,{fs:14,w:700,fill:'#0F766E'});let x=40;
    for(let k=0;k<n-1;k++){const w=chipW(NG.START,14);s+=chip(x,y,NG.START,{...tokStyle(NG.START),w,bold:1,h:30});x+=w+8;}
    g.steps.slice(0,11).forEach(st=>{const w=chipW(st.w,14);s+=chip(x,y,st.w,{...tokStyle(st.w),w,h:30,bold:isTag(st.w)})+T(x+w/2,y+48,trimZ(st.p.toFixed(2)),{a:'middle',fs:12,fill:'#64748B'});x+=w+8;});
    if(g.stop)s+=T(x+4,y+21,'… never ends',{fs:14,w:700,fill:'#B42318'});
    s+=T(40,y+80,g.stop?'Result: it loops forever ('+g.words.slice(0,8).join(' ')+' …)':'Result: “'+g.words.join(' ')+'”',{fs:14,w:600,fill:g.stop?'#B42318':'#115E59'});});
  return s+T(40,410,'Numbers under the words: the probability of the chosen word.',{fs:12.5,fill:'#64748B'});}

function dSmooth(m,h){
  const d0=ngDist(m,h,false),d1=Object.fromEntries(ngDist(m,h,true).map(x=>[x.w,x])),ch=ngHist(m,h);
  let s=T(40,28,`Next-token probabilities after “${ngPlain(h)}”  (seen ${ch} times, V = ${m.V})`,{fs:15.5,w:700,fill:'#334155'})+T(60,56,'before: C / C(history)',{fs:14,w:700,fill:'#B42318'})+T(500,56,'after: (C + 1) / (C(history) + V)',{fs:14,w:700,fill:'#115E59'});
  d0.forEach((x,i)=>{const y=68+i*33,y1=d1[x.w];
    s+=T(120,y+15,ngPlain(x.w),{a:'end',fs:13.5,w:600})+bar(132,y,x.p*330,x.p?'#7DB8B1':'#E3A59D',18)+T(132+x.p*330+8,y+14,x.p?`${x.c}/${ch} = ${trimZ(x.p.toFixed(3))}`:`0/${ch} = 0`,{fs:12.5,w:x.p?600:800,fill:x.p?'#334155':'#B42318'});
    s+=T(560,y+15,ngPlain(x.w),{a:'end',fs:13.5,w:600})+bar(572,y,y1.p*330,'#0D9488',18)+T(572+y1.p*330+8,y+14,`${x.c+1}/${ch+m.V} = ${trimZ(y1.p.toFixed(3))}`,{fs:12.5,w:600,fill:'#134E4A'});});
  return s;}

/* the three sentence probabilities, their weights and the mixture */
function dInterp(c){
  const rows=[['Unigram',c.r1.prob,c.lam[0]],['Bigram',c.r2.prob,c.lam[1]],['Trigram',c.r3.prob,c.lam[2]]],mx=Math.max(...rows.map(r=>r[1]));
  let s=T(40,30,'Mix the three models with weights that add up to 1',{fs:16,w:700,fill:'#334155'});
  s+=T(40,64,'MODEL',{fs:11.5,w:700,fill:'#94A3B8'})+T(190,64,'P(S)',{fs:11.5,w:700,fill:'#94A3B8'})+T(420,64,'WEIGHT',{fs:11.5,w:700,fill:'#94A3B8'})+T(560,64,'WEIGHT × P(S)',{fs:11.5,w:700,fill:'#94A3B8'});
  rows.forEach(([n,p,l],i)=>{const y=76+i*62;s+=T(40,y+20,n,{fs:15,w:700})+T(190,y+20,ngFmt(p),{fs:14.5,w:600,fill:'#334155'})+bar(190,y+30,p/mx*190,'#7DB8B1',12)+chip(420,y+2,'λ'+(i+1)+' = '+l,{w:96,fs:13.5,fill:'#F5F3FF',stroke:'#7C3AED',color:'#5B21B6',bold:1})+T(560,y+20,ngFmt(l*p),{fs:14.5,w:700,fill:'#115E59'})+bar(560,y+30,l*p/mx*190,'#0D9488',12);});
  s+=`<line x1="40" y1="270" x2="920" y2="270" stroke="#CBD5E1"/>`+T(40,300,'Mixed probability',{fs:15,w:700})+T(240,300,'= '+rows.map(r=>ngFmt(r[2]*r[1])).join('  +  '),{fs:14,fill:'#334155'})+T(240,342,'= '+ngFmt(c.p),{fs:22,w:800,fill:'#115E59'});
  return s+T(40,392,'The weights say how much we trust each model: here the trigram counts for half.',{fs:13,fill:'#64748B'});}

function dPerp(c){
  const inv=1/c.p;let s=T(40,30,'From probability to perplexity',{fs:16,w:700,fill:'#334155'});
  [['1 · Probability of the test sentence',ngFmt(c.p)],['2 · Tokens n  (5 words + the end token)',String(c.n)],['3 · Invert it: 1 / P',Math.round(inv).toLocaleString('en-US')],['4 · Take the n-th root:  (1 / P)^(1/'+c.n+')',trimZ(c.pp.toFixed(4))]].forEach(([a,b],i)=>{const y=60+i*66,last=i===3;
    s+=`<rect x="40" y="${y}" width="560" height="52" rx="10" fill="${last?'#E6F4F2':'#F8FAFC'}" stroke="${last?'#0D9488':'#CBD5E1'}" stroke-width="${last?2:1.3}"/>`+T(58,y+31,a,{fs:14,fill:'#475569'})+T(580,y+32,b,{a:'end',fs:last?22:17,w:800,fill:last?'#115E59':'#1f2937'});});
  s+=T(640,84,'What it means',{fs:14,w:700,fill:'#334155'})+T(640,108,'On average the model is as unsure as if',{fs:13.2,fill:'#475569'})+T(640,128,'it chose between about '+Math.round(c.pp)+' equally',{fs:13.2,fill:'#475569'})+T(640,196,'likely tokens at each step.',{fs:13.2,fill:'#475569'});
  for(let i=0;i<Math.round(c.pp);i++)s+=chip(640+i*48,142,'?',{w:40,h:36,fs:16,fill:'#E6F4F2',stroke:'#7DB8B1',color:'#115E59',bold:1});
  return s+T(640,252,'Lower is better. A perfect model has perplexity 1.',{fs:13,w:600,fill:'#115E59'});}

function dLimits(ms){
  let s=T(40,30,'Why we cannot just use a bigger N',{fs:15.5,w:700,fill:'#334155'})+T(40,64,'Possible N-grams with a vocabulary of 10,000 words',{fs:13.5,w:700,fill:'#0F766E'});
  [1,2,3,4,5].forEach((n,i)=>{const y=80+i*34;s+=T(40,y+16,'N = '+n,{fs:14,w:600})+bar(110,y,n*4*30*.62,'#0D9488',20)+T(110+n*4*30*.62+10,y+15,'10'+String.fromCharCode(...String(4*n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.charCodeAt(+d))),{fs:16,w:700});});
  s+=`<line x1="296" y1="76" x2="296" y2="258" stroke="#E3A59D" stroke-width="2" stroke-dasharray="5 4"/>`+T(306,100,'dashed line: a huge text collection has about 10¹⁰ words.',{fs:13.5,w:700,fill:'#B42318'})+T(306,122,'Beyond it, almost every N-gram is never seen.',{fs:13,fill:'#B42318'});
  s+=T(40,300,'Our toy corpus (V = '+ms[1].V+')',{fs:13.5,w:700,fill:'#0F766E'});
  [1,2,3].forEach((n,i)=>{const seen=[...ms[n].next.values()].reduce((a,x)=>a+x.size,0),poss=Math.pow(ms[1].V,n),y=316+i*32;
    s+=T(40,y+15,['unigrams','bigrams','trigrams'][i],{fs:14,w:600})+T(150,y+15,`${seen} seen of ${poss} possible`,{fs:14,fill:'#334155'})+bar(380,y,seen/poss*300,'#0D9488',18)+T(380+seen/poss*300+10,y+14,Math.round(seen/poss*100)+'%',{fs:13.5,w:700});});
  return s;}

/* ---------- the lesson: the solved numerical of the course, step by step ---------- */
function buildSteps(){
  const C=NG.CORPUS,test=ngTok(NG.TEST),c=ngCourse(C,test),{m1,m2,m3,r1,r2,r3}=c,V=c.V,N=c.N,ls=makeLearn(),L=ls.L,st=[];
  const step=(ph,title,path,what,res,say,svg,lr)=>st.push({ph,title,path,what,res,say,svg,lr:lr||[],ops:{key:[]}});
  const P=(w,h)=>String.raw`P(${txw(w)}${h?String.raw`\mid ${txh(h)}`:''})`;
  const sci=(p,d=4)=>{if(!p)return'0';const[a,b]=p.toExponential(d-1).split('e');return`${a}\\times10^{${+b}}`;};
  const bold=t=>String.raw`\mathbf{${t}}`;
  const facs=(r,sm)=>r.factors.map(f=>sm?frac(`${f.c}+1`,`${f.ch}+${V}`):frac(f.c,f.ch)).join(String.raw`\times `);
  const simp=(r,sm)=>r.factors.map(f=>sm?frac(f.c+1,f.ch+V):frac(f.c,f.ch)).join(String.raw`\times `);
  const names=r=>r.factors.map(f=>P(f.w,f.h)).join(String.raw`\times `);
  const u0=ngTok('I am like pizza'),ru0=ngSentence(m1,u0,false),ru1=ngSentence(m1,u0,true);
  const cnt=(m,h,w)=>`C(${[...(h?h.split(' '):[]),w].map(x=>ngPlain(x).replace('<s>','\\langle s\\rangle')).join(' ')})`;

  step('S','What is a language model?','Corpus → counts → probabilities',
    ['A **language model** gives the probability of a sentence, or of the next word given the words before it.','Our whole world is **4 short sentences**. The model learns only from them.','An **N-gram** model uses one idea: count how often words follow each other.','Our task: how likely is the test sentence **“'+test.join(' ')+'”**?'],
    [String.raw`P(\text{next word}\mid\text{words so far})`,String.raw`P(\text{${test.join(' ')}})=\;?`],
    'Phone keyboards, speech recognition and spell checkers all need this: which word is likely to come next, and is this sentence likely at all?',dCorpus(false),
    L('lm','Language model','A model that gives the probability of a sentence or of the next word given the words before it.','It lets a computer rank sentences, correct mistakes and generate text.'));

  step('F','Start and end tokens','Add <s> and </s> to every sentence',
    ['Every sentence gets a **start token** <s> in front and an **end token** </s> at the back.','<s> lets us ask “which word starts a sentence?”. It is only ever used as history, never predicted.','</s> lets the model decide when a sentence stops.','The test sentence is written the same way: <s> I am like green Ali </s>.'],
    [String.raw`\text{S1: }\langle s\rangle\ \text{I am Ali}\ \langle /s\rangle`,String.raw`\text{Test: }\langle s\rangle\ \text{I am like green Ali}\ \langle /s\rangle`],
    'Without </s> the model would never know that a sentence can end.',dCorpus(true),
    L('tok','Start and end tokens','Special markers added at the beginning (<s>) and end (</s>) of every sentence.','They give the first word a history, and they let the model learn where sentences end.'));

  step('F','Step 1: calculate N and V','Counting rule: include </s>, exclude <s>',
    ['**N** is the number of tokens in the corpus. Count every word and every </s>, but not <s>.',`S1, S2 and S3 have 3 words + </s> = 4 tokens each. S4 has 8 words + </s> = 9. So **N = ${m1.sents.map(s=>s.length+1).join(' + ')} = ${N}**.`,`**V** is the number of different tokens: ${m1.words.map(ngPlain).join(', ')}. So **V = ${V}**.`],
    [String.raw`N=${m1.sents.map(s=>s.length+1).join('+')}=${bold(N)}`,String.raw`V=${bold(V)}\;\text{(including }\langle /s\rangle\text{)}`],
    'We need N for the unigram model and V for smoothing. Agree on the counting rule first, otherwise the numbers will not match.',dNV(m1),
    L('nv','N and V','N = number of tokens in the corpus, V = number of different tokens. Both include </s> and exclude <s>.','N is the denominator of the unigram model and V is used by smoothing.'));

  step('F','What is an N-gram?','Slide a window of N tokens over the sentence',
    ['An **N-gram** is N tokens in a row: 1 = unigram, 2 = bigram, 3 = trigram.','For every position, the earlier tokens are the **history** and the last token is the one being **predicted**.','Bigram: one <s> in front. Trigram: this course uses **one <s>**, so the first word gets no trigram of its own.'],
    [String.raw`\text{unigram: }P(w_i)\qquad\text{bigram: }P(w_i\mid w_{i-1})\qquad\text{trigram: }P(w_i\mid w_{i-2},w_{i-1})`],
    'A bigram model remembers one token, a trigram model remembers two. Nothing else.',dWindows(),
    L('ngram','N-gram','N tokens that appear next to each other. The first N−1 are the history, the last is the predicted token.','Counting N-grams in a text is the simplest way to learn which words usually follow which.'));

  const pu=w=>ngProb(m1,'',w,false);
  step('F','Unigram model: count and divide','No history: how common is each token?',
    [`There are **N = ${N}** tokens. Divide each token’s count by N.`,`“I” appears ${m1.vocab.get('I')} times, so P(I) = ${m1.vocab.get('I')}/${N}.`,'The probabilities of all tokens add up to 1.'],
    [String.raw`P(w)=\dfrac{C(w)}{N}`,`${P('I')}=${frac(m1.vocab.get('I'),N)}=${ngTex(pu('I'))}`,`${P('am')}=${frac(m1.vocab.get('am'),N)}=${ngTex(pu('am'))}`,`${P('like')}=${frac(m1.vocab.get('like'),N)}=${ngTex(pu('like'))}`],
    'This is the simplest model: it only knows how popular each token is.',dUnigram(m1),
    L('mle','Counting and probability','The probability of an event is how often it happened divided by how often it could have happened.','This is called maximum likelihood estimation: choose the probabilities that make the training text most likely.'));

  step('F','Unigram model: probability of the test sentence','Multiply the token probabilities (chain rule)',
    ['The probability of the sentence is the **product** of the probabilities of its tokens, including </s>.','Every test token appears in the corpus, so **no probability is 0 and no smoothing is needed** for the unigram model.','The result is tiny, because six small numbers are multiplied.'],
    [String.raw`P_{\text{uni}}(S)=${names(r1)}`,String.raw`=${facs(r1,false)}`,String.raw`P_{\text{uni}}(S)=${bold(sci(r1.prob))}`],
    'A unigram model ignores order completely: “Ali green like am I” would get exactly the same probability.',dChain(m1,test,false,'Unigram model: “'+test.join(' ')+'”'),
    L('chain','Chain rule','The probability of a sentence is the product of the probability of each token given the tokens before it.','It turns one hard question (how likely is the whole sentence?) into many small ones.'));

  step('F','When does a unigram model need smoothing?','Only when a token was never seen',
    ['Try the sentence “I am like pizza”. “pizza” is not in the corpus, so **C(pizza) = 0** and P(pizza) = 0.','One zero makes the whole product 0, a sensible sentence is called impossible.','The cure is **Laplace (add-one) smoothing**: add 1 to every count and V to the denominator.'],
    [`${P('pizza')}=${frac(0,N)}=0\\quad\\Rightarrow\\quad P_{\\text{uni}}=0`,String.raw`P_{+1}(w)=\dfrac{C(w)+1}{N+V}`,`${P('pizza')}=${frac('0+1',`${N}+${V}`)}=${ngTex(ngProb(m1,'','pizza',true))}\\qquad ${P('I')}=${frac(`${m1.vocab.get('I')}+1`,`${N}+${V}`)}=${ngTex(ngProb(m1,'','I',true))}`],
    'For the test sentence of this lesson every token was seen, so the unigram uses plain counts. Bigram and trigram need smoothing, as the next steps show.',dChain(m1,u0,false,'Unigram, no smoothing: “'+u0.join(' ')+'”'),
    L('zero','Zero probability','A token or N-gram that never appeared in the text gets probability 0.','One zero turns the probability of the whole sentence into 0, so unseen but possible sentences are rejected.'));

  step('F','Bigram model: count the pairs','Row = previous token, column = next token',
    ['Now the window has 2 tokens. For every pair we add 1 to a table.',`Row <s> has a total of **${ngHist(m2,'<s>')}**: it counts the sentences. After “I” the corpus continues with “am” ${ngCount(m2,'I','am')} times and “do” once.`,'Most cells are empty: most pairs never happened, for example “am like”.'],
    [`${cnt(m2,'I','am')}=${ngCount(m2,'I','am')}\\qquad C(\\text{I})=${ngHist(m2,'I')}`,`C(\\langle s\\rangle\\ \\text{I})=${ngCount(m2,'<s>','I')}\\qquad C(\\langle s\\rangle)=${ngHist(m2,'<s>')}`,`C(\\text{am like})=${ngCount(m2,'am','like')}\\qquad C(\\text{am})=${ngHist(m2,'am')}`],
    'The last column is the row total: how often the previous token occurred.',dMatrix(m2,{h:'I',w:'am'}),
    L('cond','Conditional probability','P(next | history): the probability of the next token when we already know the history.','A language model is nothing but a table of conditional probabilities.'));

  step('F','Bigram model: Laplace smoothing','Add 1 to every count, add V to every row total',
    ['If we used plain counts, P(like | am) would be 0/3 = 0, because “am like” never happened.','**Laplace smoothing** gives every pair a head start of 1, and adds V to the denominator so each row still adds up to 1.',`After “am” (seen ${ngHist(m2,'am')} times) every one of the ${V} tokens now has a probability above 0.`],
    [String.raw`P(w_i\mid w_{i-1})=\dfrac{C(w_{i-1}\,w_i)+1}{C(w_{i-1})+V}`,`${P('like','am')}=${frac(`${ngCount(m2,'am','like')}+1`,`${ngHist(m2,'am')}+${V}`)}=${ngTex(ngProb(m2,'am','like',true))}`,`${P('Ali','am')}=${frac(`${ngCount(m2,'am','Ali')}+1`,`${ngHist(m2,'am')}+${V}`)}=${ngTex(ngProb(m2,'am','Ali',true))}`],
    'The price: tokens that really happened lose some probability (Ali: 2/3 becomes 3/13).',dSmooth(m2,'am'),
    L('smooth','Laplace (add-one) smoothing','Add 1 to every count and V to the denominator so no probability is 0.','It stops one unseen pair from making a whole sentence impossible.'));

  step('F','Bigram model: probability of the test sentence','Chain rule with one token of history',
    ['Every factor now looks at the previous token, and all factors use Laplace smoothing.','The first factor uses <s>: P(I | <s>) = (3+1)/(4+10).','The last factor uses the end token: P(</s> | Ali) = (3+1)/(4+10).'],
    [String.raw`P_{\text{bi}}(S)=${names(r2)}`,String.raw`=${facs(r2,true)}`,String.raw`=${simp(r2,true)}`,String.raw`P_{\text{bi}}(S)=${bold(sci(r2.prob))}`],
    `The bigram model gives this sentence about ${Math.round(r2.prob/r1.prob)} times more probability than the unigram model: it knows which words like to follow each other.`,dChain(m2,test,true,'Bigram model + Laplace: “'+test.join(' ')+'”'));

  step('F','Trigram model: count the triples','The history is now two tokens',
    ['Now the window has 3 tokens: the history is 2 tokens, the prediction is the 3rd.','**Course convention:** only one <s> is added, so trigram factors start from the **second word**: P(am | <s>, I), P(like | I, am), ...','Histories that never occurred, such as “am like”, have a total of 0.'],
    [String.raw`P(w_i\mid w_{i-2},w_{i-1})=\dfrac{C(w_{i-2}\,w_{i-1}\,w_i)+1}{C(w_{i-2}\,w_{i-1})+V}`,`C(\\langle s\\rangle\\ \\text{I am})=${ngCount(m3,'<s> I','am')}\\qquad C(\\langle s\\rangle\\ \\text{I})=${ngHist(m3,'<s> I')}`,`C(\\text{am like})=${ngHist(m3,'am like')}\\quad\\Rightarrow\\quad\\text{denominator }0+${V}`],
    'A trigram table is mostly empty. Smoothing handles unseen histories too: their denominator is just V.',dTrigramTable(m3,{h:'<s> I'}));

  step('F','Trigram model: probability of the test sentence','Five factors: the first word has no trigram of its own',
    ['Only five factors: am, like, green, Ali and </s>.',`${r3.factors.filter(f=>!f.ch).length} histories were never seen (${r3.factors.filter(f=>!f.ch).map(f=>'“'+f.h+'”').join(' and ')}), so their denominators are just ${V}.`,'Laplace smoothing is used for every factor.'],
    [String.raw`P_{\text{tri}}(S)=${names(r3)}`,String.raw`=${facs(r3,true)}`,String.raw`=${simp(r3,true)}`,String.raw`P_{\text{tri}}(S)=${bold(sci(r3.prob))}`],
    'The trigram value looks smaller than the bigram one only because it has one factor less and many unseen histories: it knows little about this odd sentence.',dChain(m3,test,true,'Trigram model + Laplace: “'+test.join(' ')+'”'));

  step('F','Linear interpolation','Mix the three models with weights',
    [`Each model knows something different. **Linear interpolation** mixes them: P = λ₁·P(unigram) + λ₂·P(bigram) + λ₃·P(trigram).`,`The weights add up to 1. Here λ₁ = ${c.lam[0]}, λ₂ = ${c.lam[1]}, λ₃ = ${c.lam[2]}.`,'Multiply each sentence probability by its weight and add.'],
    [String.raw`P_{\text{interp}}=\lambda_1P_{\text{uni}}+\lambda_2P_{\text{bi}}+\lambda_3P_{\text{tri}}`,String.raw`=(${c.lam[0]})(${sci(r1.prob)})+(${c.lam[1]})(${sci(r2.prob)})+(${c.lam[2]})(${sci(r3.prob)})`,String.raw`=${sci(c.lam[0]*r1.prob)}+${sci(c.lam[1]*r2.prob)}+${sci(c.lam[2]*r3.prob)}`,String.raw`P_{\text{interp}}=${bold(sci(c.p))}`],
    'Textbooks often mix the models word by word; this course mixes the three sentence probabilities, as in the exercise.',dInterp(c),
    L('interp','Linear interpolation','A weighted average of the unigram, bigram and trigram probabilities, with weights that add up to 1.','It combines the stability of short histories with the sharpness of long ones.'));

  step('F','Perplexity: how good is the model?','Invert the probability and take the n-th root',
    [`**Perplexity** is the inverse probability of the sentence, normalised by its length: PP = P(S)^(−1/n).`,`The test sentence has five words plus the end tag, so **n = ${c.n}**.`,`PP ≈ **${c.pp.toFixed(4)}**: the model is as unsure as if it chose between about ${Math.round(c.pp)} equally likely tokens at each step.`],
    [String.raw`\mathrm{PP}=P(S)^{-1/n}=\sqrt[n]{\dfrac{1}{P(S)}}`,String.raw`\mathrm{PP}=(${sci(c.p)})^{-1/${c.n}}=\left(\dfrac{1}{${sci(c.p)}}\right)^{1/${c.n}}`,String.raw`\mathrm{PP}\approx${bold(c.pp.toFixed(4))}`],
    'A perfect model that always knows the next token has perplexity 1. Lower is better.',dPerp(c),
    L('ppl','Perplexity','The probability of a test text, inverted and normalised by its length: PP = P^(−1/n).','It is the standard score of a language model: the lower, the less “surprised” the model is.'));

  step('F','Limits of N-grams','Why people moved to neural networks',
    ['The number of possible N-grams is V to the power N: for a 10,000-word vocabulary a trigram table already has 10¹² cells.','Most of them will never be seen, even in a huge text.','A fixed window cannot connect words that are far apart.'],
    [String.raw`\text{possible N-grams}=V^{N}\qquad 10{,}000^{3}=10^{12}`],
    'N-grams are still used as a fast baseline, and they explain what every language model is trying to do.',dLimits([null,m1,m2,m3]));

  st.gloss=ls.gloss;
  return st;
}
