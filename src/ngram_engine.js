/* ================= N-gram language model: unigram, bigram, trigram =================
   Everything the lab shows is computed here from the text, nothing is typed in by hand.
   A sentence is padded with N-1 start tokens and one end token, then every window of N tokens is counted. */
const NG={START:'<s>',END:'</s>',
  CORPUS:['I am Ali','Ali I am','I am Ali','I do not like green eggs and Ali'],TEST:'I am like green Ali',LAMBDA:[.2,.3,.5],
  lower:false,/* true = capital letters are ignored (the playground can switch this on) */
  MAXLINES:60,MAXCHARS:3000,MAXWORDS:30};

function ngTok(line){const t=String(line);return(NG.lower?t.toLowerCase():t).replace(/[^A-Za-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean).slice(0,NG.MAXWORDS);}
/* a sentence is padded with `starts` start tokens (normally N-1) and one end token */
const ngPad=(words,n,starts=n-1)=>[...Array(starts).fill(NG.START),...words,NG.END];
const hkey=h=>h.join(' ');

/* build the counts for N = 1, 2 or 3 */
function ngModel(lines,n,starts=n-1){
  const sents=lines.map(ngTok).filter(s=>s.length),next=new Map(),hist=new Map(),vocab=new Map();
  let total=0;
  for(const s of sents){
    const p=ngPad(s,n,starts);
    for(let i=n-1;i<p.length;i++){
      const h=hkey(p.slice(i-n+1,i)),w=p[i];
      if(!next.has(h))next.set(h,new Map());const m=next.get(h);m.set(w,(m.get(w)||0)+1);
      hist.set(h,(hist.get(h)||0)+1);vocab.set(w,(vocab.get(w)||0)+1);total++;
    }
  }
  /* the words the model may predict: every word in the text plus the end token (the start token is never predicted) */
  const words=[...vocab.keys()].sort((a,b)=>a===NG.END?1:b===NG.END?-1:a<b?-1:1);
  return{n,starts,sents,next,hist,vocab,words,V:words.length,total,lines:sents.length};
}
const ngCount=(m,h,w)=>{const x=m.next.get(h);return x&&x.get(w)||0;};
const ngHist=(m,h)=>m.hist.get(h)||0;
/* probability of word w after history h (a string of N-1 tokens). smooth: false or true (add-one) */
function ngProb(m,h,w,smooth){
  const c=ngCount(m,h,w),ch=ngHist(m,h);
  if(smooth)return(c+1)/(ch+m.V);
  return ch?c/ch:0;
}
/* all next words after h, most likely first */
function ngDist(m,h,smooth){
  return m.words.map(w=>({w,c:ngCount(m,h,w),p:ngProb(m,h,w,smooth)})).sort((a,b)=>b.p-a.p||(a.w<b.w?-1:1));
}
/* chain rule over a sentence: one factor per predicted token */
function ngSentence(m,words,smooth){
  const p=ngPad(words,m.n,m.starts),f=[];
  for(let i=m.n-1;i<p.length;i++){
    const h=hkey(p.slice(i-m.n+1,i)),w=p[i],c=ngCount(m,h,w),ch=ngHist(m,h);
    f.push({h,w,c,ch,p:ngProb(m,h,w,smooth)});
  }
  const prob=f.reduce((a,x)=>a*x.p,1);
  const ppl=prob>0?Math.exp(-f.reduce((a,x)=>a+Math.log(x.p),0)/f.length):Infinity;
  return{factors:f,prob,ppl,T:f.length};
}
/* write text: greedy takes the most likely word, random draws from the distribution */
function ngGenerate(m,mode,rnd,smooth,maxWords=12){
  const out=[],steps=[];let ctx=Array(m.n-1).fill(NG.START),stop=null;
  for(let i=0;i<maxWords+1;i++){
    const h=hkey(ctx),d=ngDist(m,h,smooth);
    if(!ngHist(m,h)&&!smooth){stop='dead end: the history “'+h.replace(/<s> ?/g,'').trim()+'” was never seen, so there is nothing to choose from';break;}
    let w;
    if(mode==='greedy')w=d[0].w;else{let r=rnd(),a=0;w=d[d.length-1].w;for(const x of d){a+=x.p;if(r<a){w=x.w;break;}}}
    steps.push({h,w,p:ngProb(m,h,w,smooth)});
    if(w===NG.END)break;
    if(out.length>=maxWords){stop='stopped after '+maxWords+' words without reaching the end token';break;}
    out.push(w);ctx=[...ctx.slice(1),w];
  }
  return{words:out,steps,stop};
}
const ngFmt=p=>p===0?'0':p>=0.001?trimZ(p.toFixed(3)):p.toExponential(2);
const ngTex=p=>{if(p===0)return'0';if(p>=0.001)return trimZ(p.toFixed(3));const[a,b]=p.toExponential(2).split('e');return`${a}\\times10^{${+b}}`;};
const ngPlain=h=>h;
/* a token inside a formula: words in text style, the start and end tokens as angle brackets */
const txw=w=>w===NG.START?String.raw`\langle s\rangle`:w===NG.END?String.raw`\langle /s\rangle`:String.raw`\text{${w}}`;
const txh=h=>h.split(' ').map(txw).join(String.raw`\ `);

/* The course method (see the lesson): unigram, bigram and trigram probabilities of one test sentence, mixed with the weights lam.
   N and V count the end token and not the start token. The bigram and trigram use add-one (Laplace) smoothing.
   The unigram is smoothed only when the test sentence has a word that never appeared in the corpus (otherwise no probability is 0).
   The trigram uses ONE start token, so it has no factor for the first word. Perplexity uses n = words + 1 (the end token). */
function ngCourse(lines,words,lam=NG.LAMBDA){
  const m1=ngModel(lines,1),m2=ngModel(lines,2,1),m3=ngModel(lines,3,1),uniSmooth=words.some(w=>!m1.vocab.has(w));
  const r1=ngSentence(m1,words,uniSmooth),r2=ngSentence(m2,words,true),r3=ngSentence(m3,words,true);
  const p=lam[0]*r1.prob+lam[1]*r2.prob+lam[2]*r3.prob,n=words.length+1;
  return{m1,m2,m3,r1,r2,r3,uniSmooth,lam,p,n,pp:p>0?Math.pow(p,-1/n):Infinity,N:m1.total,V:m1.V};
}
