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
  let s=T(40,36,show?'The same sentences with start and end tokens':'The corpus: five short sentences',{fs:16,w:700,fill:'#334155'});
  NG.CORPUS.forEach((line,i)=>{const y=62+i*60;s+=T(40,y+21,String(i+1),{fs:13,fill:'#94A3B8',w:700});let x=66;
    for(const t of show?[NG.START,...ngTok(line),NG.END]:ngTok(line)){const w=chipW(t,16);s+=chip(x,y,t,{...tokStyle(t),w,fs:16,h:34,bold:isTag(t)});x+=w+10;}});
  if(show)s+=chip(66,376,NG.START,{...tokStyle(NG.START),fs:14,bold:1})+T(120,395,'marks the start of a sentence',{fs:13.5,fill:'#475569'})+chip(400,376,NG.END,{...tokStyle(NG.END),fs:14,bold:1})+T(462,395,'marks the end of a sentence',{fs:13.5,fill:'#475569'});
  return s;}

function dWindows(){
  const words=ngTok(NG.CORPUS[0]);let s=T(40,34,'Sentence 1:  '+words.join(' '),{fs:16,w:700,fill:'#334155'});
  [[1,'N = 1  unigram: no history, each word on its own'],[2,'N = 2  bigram: 1 word of history'],[3,'N = 3  trigram: 2 words of history']].forEach(([n,lab],r)=>{
    const y=96+r*110;s+=T(40,y-14,lab,{fs:14,w:700,fill:'#0F766E'});const p=ngPad(words,n);let x=40;
    for(let i=n-1;i<p.length;i++){const[g,w]=gramChip(x,y,p.slice(i-n+1,i).join(' '),p[i],13.5);s+=g;x+=w+9;}
    s+=T(40,y+50,r===0?'7 grams: the 6 words and the end token':r===1?'7 grams: the window slides one word at a time':'7 grams: the window needs 2 start tokens at the beginning',{fs:12.5,fill:'#64748B'});});
  return s+T(40,410,'Grey = history (the words before), teal = the word being predicted.',{fs:13,fill:'#475569'});}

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
  return s+`<line x1="40" y1="${y-6}" x2="920" y2="${y-6}" stroke="#CBD5E1"/>`+T(40,y+18,'Probability of the whole sentence (the product)',{fs:14.5,w:700})+T(570,y+18,ngFmt(r.prob),{fs:15,w:800,fill:r.prob?'#115E59':'#B42318'})+(r.prob?T(700,y+18,'perplexity '+trimZ(r.ppl.toFixed(2)),{fs:13,fill:'#64748B'}):'');}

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

function dSmooth(m3){
  const h='on the',d0=ngDist(m3,h,false),d1=Object.fromEntries(ngDist(m3,h,true).map(x=>[x.w,x]));
  let s=T(40,30,'Next-word probabilities after “on the”',{fs:15.5,w:700,fill:'#334155'})+T(60,64,'before: counts only',{fs:14,w:700,fill:'#B42318'})+T(500,64,'after: add-one smoothing',{fs:14,w:700,fill:'#0F766E'});
  d0.forEach((x,i)=>{const y=76+i*31,y1=d1[x.w];
    s+=T(120,y+15,ngPlain(x.w),{a:'end',fs:13.5,w:600})+bar(132,y,x.p*330,x.p?'#7DB8B1':'#E3A59D',18)+T(132+x.p*330+8,y+14,trimZ(x.p.toFixed(3)),{fs:12.5,w:x.p?600:800,fill:x.p?'#334155':'#B42318'});
    s+=T(560,y+15,ngPlain(x.w),{a:'end',fs:13.5,w:600})+bar(572,y,y1.p*330,'#0D9488',18)+T(572+y1.p*330+8,y+14,trimZ(y1.p.toFixed(3)),{fs:12.5,w:600,fill:'#134E4A'});});
  return s;}

function dPerplexity(rows){
  const fin=rows.filter(r=>isFinite(r.v)),mx=Math.max(...fin.map(r=>r.v));let s=T(40,30,'Perplexity of “the dog sat on the mat” (lower is better)',{fs:15.5,w:700,fill:'#334155'});
  rows.forEach((r,i)=>{const y=70+i*70;s+=T(40,y+18,r.l,{fs:14.5,w:700})+T(40,y+38,r.sub,{fs:12,fill:'#64748B'});
    if(isFinite(r.v))s+=bar(300,y,r.v/mx*500,r.c,28)+T(300+r.v/mx*500+12,y+20,trimZ(r.v.toFixed(2)),{fs:15,w:800,fill:'#134E4A'});
    else s+=`<rect x="300" y="${y}" width="500" height="28" rx="6" fill="#FDECEA" stroke="#E3A59D" stroke-dasharray="5 4"/>`+T(550,y+19,'∞  (probability 0)',{a:'middle',fs:14.5,w:800,fill:'#B42318'});});
  return s;}

function dLimits(ms){
  let s=T(40,30,'Why we cannot just use a bigger N',{fs:15.5,w:700,fill:'#334155'})+T(40,64,'Possible N-grams with a vocabulary of 10,000 words',{fs:13.5,w:700,fill:'#0F766E'});
  [1,2,3,4,5].forEach((n,i)=>{const y=80+i*34;s+=T(40,y+16,'N = '+n,{fs:14,w:600})+bar(110,y,n*4*30*.62,'#0D9488',20)+T(110+n*4*30*.62+10,y+15,'10'+String.fromCharCode(...String(4*n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.charCodeAt(+d))),{fs:16,w:700});});
  s+=`<line x1="296" y1="76" x2="296" y2="258" stroke="#E3A59D" stroke-width="2" stroke-dasharray="5 4"/>`+T(306,100,'dashed line: a huge text collection has about 10¹⁰ words.',{fs:13.5,w:700,fill:'#B42318'})+T(306,122,'Beyond it, almost every N-gram is never seen.',{fs:13,fill:'#B42318'});
  s+=T(40,300,'Our toy corpus (V = '+ms[1].V+')',{fs:13.5,w:700,fill:'#0F766E'});
  [1,2,3].forEach((n,i)=>{const seen=[...ms[n].next.values()].reduce((a,x)=>a+x.size,0),poss=Math.pow(ms[1].V,n),y=316+i*32;
    s+=T(40,y+15,['unigrams','bigrams','trigrams'][i],{fs:14,w:600})+T(150,y+15,`${seen} seen of ${poss} possible`,{fs:14,fill:'#334155'})+bar(380,y,seen/poss*300,'#0D9488',18)+T(380+seen/poss*300+10,y+14,Math.round(seen/poss*100)+'%',{fs:13.5,w:700});});
  return s;}

/* ---------- the lesson ---------- */
function buildSteps(){
  const C=NG.CORPUS,M=[null,1,2,3].map((n,i)=>n&&ngModel(C,i)),m1=M[1],m2=M[2],m3=M[3],V=m1.V,ls=makeLearn(),L=ls.L,s1=ngTok(C[0]),test=ngTok('the dog sat on the mat'),zero=ngTok('the cat sat on the fish');
  const tex=w=>txw(w);const P=(w,h)=>String.raw`P(${txw(w)}${h?String.raw`\mid ${txh(h)}`:''})`;
  const chainLine=(f)=>`${P(f.w,f.h)}=${frac(f.c,f.ch)}=${ngTex(f.p)}`;
  const prodLine=(r,lab)=>String.raw`${lab}=${r.factors.map(f=>ngTex(f.p)).join(String.raw`\times `)}=${hl2(r.prob)}`;
  const hl2=p=>String.raw`\mathbf{${ngTex(p)}}`;
  const st=[],step=(ph,title,path,what,res,say,svg,lr)=>st.push({ph,title,path,what,res,say,svg,lr:lr||[],ops:{key:[]}});
  const r1=ngSentence(m1,s1),r2=ngSentence(m2,s1),r3=ngSentence(m3,s1);
  const shuffled=ngSentence(m1,[...s1].reverse());
  const g2=ngGenerate(m2,'greedy',null,false,12),g3=ngGenerate(m3,'greedy',null,false,12);
  const z3=ngSentence(m3,zero),z2=ngSentence(m2,zero),z3s=ngSentence(m3,zero,true);
  const t1=ngSentence(m1,test),t2=ngSentence(m2,test),t3=ngSentence(m3,test),t3s=ngSentence(m3,test,true);
  const hel=m2.next.get('the');

  step('S','What is a language model?','Corpus → counts → probabilities → text',
    ['A **language model** gives the probability of the next word, given the words so far.','Our whole world here is 5 short sentences. The model learns only from them.','An **N-gram** model does it with one idea: count how often words follow each other.'],
    [String.raw`P(\text{next word}\mid\text{words so far})`,String.raw`P(\text{sat}\mid\text{the cat})=\;?`],
    'Phone keyboards, speech recognition and spell checkers all need this: which word is likely to come next?',dCorpus(false),
    L('lm','Language model','A model that gives the probability of the next word given the words before it.','It lets a computer rank sentences ("the cat sat" is more likely than "cat the sat"), correct mistakes and generate text.'));

  step('F','Start and end tokens','Add <s> and </s> to every sentence',
    ['Every sentence gets a **start token** <s> in front and an **end token** </s> at the back.','<s> lets us ask “which word starts a sentence?”.','</s> lets the model decide when to stop.','<s> is only ever used as history, it is never predicted.'],
    [String.raw`\text{the cat sat on the mat}\;\rightarrow\;\langle s\rangle\ \text{the cat sat on the mat}\ \langle /s\rangle`],
    'Without </s> a generated sentence would never know when to end.',dCorpus(true),
    L('tok','Start and end tokens','Special markers added at the beginning (<s>) and end (</s>) of every sentence.','They give the first word a history, and they let the model learn where sentences end.'));

  step('F','What is an N-gram?','Slide a window of N words over the sentence',
    ['An **N-gram** is N words in a row: 1 = unigram, 2 = bigram, 3 = trigram.','For every position we look at the window: the earlier words are the **history**, the last word is the one being **predicted**.','For a trigram the first word has no two words before it, so we put two <s> in front.'],
    [String.raw`\text{unigram: }P(w_i)\qquad\text{bigram: }P(w_i\mid w_{i-1})\qquad\text{trigram: }P(w_i\mid w_{i-2},w_{i-1})`],
    'A bigram model only remembers one word, a trigram model remembers two. Nothing else.',dWindows(),
    L('ngram','N-gram','N words that appear next to each other. The first N−1 are the history, the last is the predicted word.','Counting N-grams in a text is the simplest way to learn which words usually follow which.'));

  step('F','Unigram: count every word','No history: just how common is each word?',
    [`There are **${m1.total}** tokens in the corpus (28 words and 5 end tokens).`,'Divide each word’s count by the total.','“the” appears 10 times, so it is the most common word.'],
    [String.raw`P(w)=\dfrac{C(w)}{N}`,`${P('the')}=${frac(m1.vocab.get('the'),m1.total)}=${ngTex(m1.vocab.get('the')/m1.total)}`,`${P('mat')}=${frac(1,m1.total)}=${ngTex(1/m1.total)}`],
    'The probabilities of all tokens add up to 1.',dUnigram(m1),
    L('mle','Counting and probability','The probability of an event is how often it happened divided by how often it could have happened.','This is called maximum likelihood estimation: choose the probabilities that make the training text most likely.'));

  step('F','Unigram: probability of a sentence','Multiply the word probabilities (chain rule)',
    ['The probability of a sentence is the **product** of the probabilities of its tokens.','Each factor is small, so the product is tiny.',`**Problem:** the same words in reverse order get exactly the same probability: ${ngFmt(shuffled.prob)}.`],
    [prodLine(r1,String.raw`P(\text{the cat sat on the mat}\ \langle /s\rangle)`),String.raw`P(\text{mat on the sat cat the}\ \langle /s\rangle)=${hl2(shuffled.prob)}\quad\text{(the same!)}`],
    'A unigram model ignores order completely. That is why we need history.',dChain(m1,s1,false,'Unigram model: “the cat sat on the mat”'),
    L('chain','Chain rule','The probability of a sentence is the product of the probability of each word given the words before it.','It turns one hard question (how likely is the whole sentence?) into many small ones.'));

  step('F','Bigram: count the pairs','Row = previous word, column = next word',
    ['Now the window has 2 words. For every pair we add 1 to a table.','Read a row: after “the” the corpus continues with cat (3 times), dog, rug (2 times each), mat, fish, bone (once each).','The last column is the total of the row: how often the previous word occurred.'],
    [`C(\\text{the cat})=${ngCount(m2,'the','cat')}\\qquad C(\\text{the})=${ngHist(m2,'the')}`,`C(\\text{cat sat})=${ngCount(m2,'cat','sat')}\\qquad C(\\text{cat ate})=${ngCount(m2,'cat','ate')}\\qquad C(\\text{cat})=${ngHist(m2,'cat')}`],
    'Most cells are empty: most word pairs never happened in our tiny corpus.',dMatrix(m2,{h:'the',w:'cat'}));

  step('F','Bigram: from counts to probabilities','Divide each count by its row total',
    ['The probability of the next word is the count of the pair divided by the count of the previous word.','Every row now adds up to 1.','After “cat” the model thinks “sat” (2/3) is more likely than “ate” (1/3).'],
    [String.raw`P(w_i\mid w_{i-1})=\dfrac{C(w_{i-1}\,w_i)}{C(w_{i-1})}`,chainLine({w:'cat',h:'the',c:ngCount(m2,'the','cat'),ch:ngHist(m2,'the'),p:ngProb(m2,'the','cat')}),chainLine({w:'sat',h:'cat',c:ngCount(m2,'cat','sat'),ch:ngHist(m2,'cat'),p:ngProb(m2,'cat','sat')})],
    'This is the whole model. Learning a bigram model means filling in this table.',dRowBars([{m:m2,h:'the'},{m:m2,h:'cat'}],'Bigram probabilities: two rows of the table'),
    L('cond','Conditional probability','P(next | history): the probability of the next word when we already know the history.','A language model is nothing but a table of conditional probabilities.'));

  step('F','Bigram: probability of a sentence','Chain rule with one word of history',
    ['Now every factor looks at the previous word.','The product is larger than the unigram one: the model knows that “cat” likes to follow “the”.','Order matters: “mat on the sat cat the” would be almost impossible.'],
    [prodLine(r2,String.raw`P(\text{the cat sat on the mat}\ \langle /s\rangle)`),`\\text{unigram: }${ngTex(r1.prob)}\\qquad\\text{bigram: }${ngTex(r2.prob)}`],
    `The bigram model gives this sentence ${(r2.prob/r1.prob).toFixed(0)} times more probability than the unigram model.`,dChain(m2,s1,false,'Bigram model: “the cat sat on the mat”'));

  step('F','Trigram: count the triples','The history is now two words',
    [`The window has 3 words. The corpus contains only **${m3.next.size}** different two-word histories.`,'The table would be 11 × 11 × 11, so we list only what was seen.','Look at “on the”: it is followed by mat once and rug twice.'],
    [`C(\\text{on the mat})=${ngCount(m3,'on the','mat')}\\quad C(\\text{on the rug})=${ngCount(m3,'on the','rug')}\\quad C(\\text{on the})=${ngHist(m3,'on the')}`],
    'The first row starts with <s> <s>: both start tokens are history.',dTrigramTable(m3,{h:'on the'}));

  step('F','Trigram: sharper predictions','More history, better guess',
    ['With one word of history “the” can be followed by six different words.','With two words of history, “on the” can only be followed by mat or rug.','So the trigram model is more certain.'],
    [String.raw`P(w_i\mid w_{i-2},w_{i-1})=\dfrac{C(w_{i-2}\,w_{i-1}\,w_i)}{C(w_{i-2}\,w_{i-1})}`,`${P('rug','on the')}=${frac(ngCount(m3,'on the','rug'),ngHist(m3,'on the'))}=${ngTex(ngProb(m3,'on the','rug'))}\\qquad\\text{bigram: }${P('rug','the')}=${ngTex(ngProb(m2,'the','rug'))}`],
    '“rug” is twice as likely after “on the” as after plain “the”.',dRowBars([{m:m2,h:'the'},{m:m3,h:'on the'}],'The same word “the”, with one or two words of history'));

  step('F','Trigram: probability of a sentence','Compare unigram, bigram and trigram',
    ['The trigram chain has the same number of factors.','Most factors are 1 or close to it: after “cat sat” only “on” ever followed.','The more history, the higher the probability of a sentence the model has seen.'],
    [prodLine(r3,String.raw`P_{\text{tri}}`),`P_{\\text{uni}}=${ngTex(r1.prob)}\\quad P_{\\text{bi}}=${ngTex(r2.prob)}\\quad P_{\\text{tri}}=${ngTex(r3.prob)}`],
    'But there is a catch: the more history we ask for, the more often we meet a history that never happened.',dChain(m3,s1,false,'Trigram model: “the cat sat on the mat”'));

  step('F','Writing text with an N-gram model','Start at <s> and keep choosing the most likely next word',
    ['We start with the start token and repeatedly pick the most likely next word.',`The **bigram** model gets stuck: after “the” the most likely word is “cat”, after “cat” “sat”, … and we are back at “the”.`,`The **trigram** model writes a real sentence: “${g3.words.join(' ')}”.`],
    [`\\text{bigram: }\\text{${g2.words.slice(0,9).join(' ')} ...}`,`\\text{trigram: }\\text{${g3.words.join(' ')}}`],
    'Instead of the most likely word you can also draw a random word from the probabilities: try it in the Playground tab.',dGenerate(g2,g3));

  step('F','The zero-probability problem','A history that was never seen',
    ['Test the sentence “the cat sat on the fish”. Every word is known, but “on the fish” never happened.',`So **P(fish | on the) = 0**, and one zero makes the whole product **0**.`,`The bigram model still gives ${ngFmt(z2.prob)}, because “the fish” did happen once.`],
    [chainLine(z3.factors[5]),prodLine(z3,String.raw`P_{\text{tri}}`),`P_{\\text{bi}}=${ngTex(z2.prob)}`],
    'Saying that a perfectly sensible sentence is impossible is a big problem. The fix is smoothing.',dChain(m3,zero,false,'Trigram model: “the cat sat on the fish”'),
    L('zero','Zero probability','A word that never followed a history in the text gets probability 0.','One zero turns the probability of the whole sentence into 0, so unseen but possible sentences are rejected.'));

  step('F','Add-one smoothing','Give every possible word a small head start',
    ['Add 1 to every count, as if we had seen each word once more.','To keep the sum at 1, add the vocabulary size V to the denominator.',`Here V = ${V} (10 words and the end token).`,'The cost: the words that really happened lose some probability.'],
    [String.raw`P_{+1}(w\mid h)=\dfrac{C(h\,w)+1}{C(h)+V}`,`${P('fish','on the')}=${frac('0+1',`${ngHist(m3,'on the')}+${V}`)}=${ngTex(ngProb(m3,'on the','fish',true))}`,`${P('mat','on the')}=${frac(`${ngCount(m3,'on the','mat')}+1`,`${ngHist(m3,'on the')}+${V}`)}=${ngTex(ngProb(m3,'on the','mat',true))}\\quad\\text{(before: }${ngTex(ngProb(m3,'on the','mat'))}\\text{)}`,`P_{\\text{tri, smoothed}}(\\text{the cat sat on the fish})=${hl2(z3s.prob)}`],
    'No sentence is impossible any more, but we have taken probability from the words that really happened. Better methods (backoff, interpolation) share it more cleverly.',dSmooth(m3),
    L('smooth','Smoothing','Moving a little probability from seen N-grams to unseen ones.','It stops one unseen word from making a whole sentence impossible. Add-one is the simplest version.'));

  const ppRows=[{l:'Unigram',sub:'no history',v:t1.ppl,c:'#94A3B8'},{l:'Bigram',sub:'1 word of history',v:t2.ppl,c:'#7DB8B1'},{l:'Trigram',sub:'2 words of history',v:t3.ppl,c:'#0D9488'},{l:'Trigram + add-one',sub:'smoothed',v:t3s.ppl,c:'#115E59'}];
  step('F','Perplexity: how good is the model?','Measure the model on a sentence it did not see',
    ['**Perplexity** is the inverse probability of the sentence, normalised by its length T.','Think of it as “how many words is the model choosing between at each step”: lower is better.',`Test sentence: “the dog sat on the mat”, ${t1.T} tokens. It is not in the corpus as such, but all its pieces are.`],
    [String.raw`\mathrm{PP}=P(w_1\dots w_T)^{-1/T}=\sqrt[T]{\dfrac{1}{P(w_1\dots w_T)}}`,`\\mathrm{PP}_{\\text{uni}}=${trimZ(t1.ppl.toFixed(2))}\\quad\\mathrm{PP}_{\\text{bi}}=${trimZ(t2.ppl.toFixed(2))}\\quad\\mathrm{PP}_{\\text{tri}}=${trimZ(t3.ppl.toFixed(2))}\\quad\\mathrm{PP}_{\\text{tri+1}}=${trimZ(t3s.ppl.toFixed(2))}`],
    'A perfect model that always knows the next word has perplexity 1. Notice that add-one smoothing makes this sentence look worse: it moved probability to words that never occur here. It pays off on text with unseen combinations.',dPerplexity(ppRows),
    L('ppl','Perplexity','The probability of a test text, inverted and normalised by its length: PP = P^(−1/T).','It is the standard score of a language model: the lower, the less “surprised” the model is.'));

  step('F','Limits of N-grams','Why people moved to neural networks',
    ['The number of possible N-grams is V to the power N: for a 10,000-word vocabulary a trigram table already has 10¹² cells.','Most of them will never be seen, even in a huge text.','A fixed window cannot connect “cats” and “were” in “the cats that I saw yesterday in the park were hungry”.','RNNs, LSTMs and Transformers read longer histories with a fixed-size model.'],
    [String.raw`\text{possible N-grams}=V^{N}\qquad 10{,}000^{3}=10^{12}`],
    'N-grams are still used as a fast baseline, and they explain what every language model is trying to do.',dLimits(M));

  st.gloss=ls.gloss;
  return st;
}
