/* ================= a complete, tiny Transformer =================
   4 numbers per word, 2 heads of 2, one encoder layer, one decoder layer, feed-forward width 8.
   The same code trained the weights (transformer_weights.js) and runs the lab, so every number shown is really computed.
   Vectors are rows: output = input x W, where W[i][j] connects input number i to output number j. */
const TM={D:4,H:2,DK:2,FF:8,
  SRC:['The','cat','dog','sleeps','eats'],
  TGT:['<start>','Le','chat','chien','dort','mange','<end>'],
  PAIRS:[['The cat sleeps','Le chat dort'],['The dog sleeps','Le chien dort'],['The cat eats','Le chat mange'],['The dog eats','Le chien mange']]};

const mm=(A,B)=>A.map(r=>B[0].map((_,j)=>{let s=0;for(let k=0;k<B.length;k++)s+=r[k]*B[k][j];return s;}));
const madd=(A,B)=>A.map((r,i)=>r.map((v,j)=>v+B[i][j]));
const mT=A=>A[0].map((_,j)=>A.map(r=>r[j]));
const smax=a=>{let m=-Infinity;for(const v of a)if(v>m)m=v;const e=a.map(v=>Math.exp(v-m));let s=0;for(const v of e)s+=v;return e.map(v=>v/s);};
const posEnc=(pos,d=TM.D)=>Array.from({length:d},(_,i)=>{const a=pos/Math.pow(10000,2*Math.floor(i/2)/d);return i%2?Math.cos(a):Math.sin(a);});
const lnorm=r=>{const mu=r.reduce((a,b)=>a+b,0)/r.length,sd=Math.sqrt(r.reduce((a,b)=>a+(b-mu)*(b-mu),0)/r.length+1e-5);return{mu,sd,out:r.map(v=>(v-mu)/sd)};};

/* attention from the rows of Xq over the rows of Xkv; W={q:[head0,head1],k,v,o} */
function attention(Xq,Xkv,W,masked){
  const heads=[];
  for(let h=0;h<TM.H;h++){
    const Q=mm(Xq,W.q[h]),Kk=mm(Xkv,W.k[h]),V=mm(Xkv,W.v[h]);
    const raw=mm(Q,mT(Kk)),sc=raw.map((r,i)=>r.map((v,j)=>masked&&j>i?-Infinity:v/Math.sqrt(TM.DK)));
    const A=sc.map(smax),Z=mm(A,V);
    heads.push({Q,K:Kk,V,raw,sc,A,Z});
  }
  const concat=Xq.map((_,i)=>heads.flatMap(h=>h.Z[i]));
  return{heads,concat,out:mm(concat,W.o)};
}
function addNorm(x,sub){const sum=madd(x,sub),n=sum.map(lnorm);return{sum,stats:n,out:n.map(v=>v.out)};}
function feedForward(X,W){
  const lin=mm(X,W.w1).map(r=>r.map((v,j)=>v+W.b1[j])),act=lin.map(r=>r.map(v=>v>0?v:0));
  return{lin,act,out:mm(act,W.w2).map(r=>r.map((v,j)=>v+W.b2[j]))};
}
function embed(ids,table){const emb=ids.map(i=>table[i].slice()),pe=ids.map((_,p)=>posEnc(p));return{ids,emb,pe,x:madd(emb,pe)};}
function encode(words,W){
  const e=embed(words.map(w=>TM.SRC.indexOf(w)),W.srcE);
  const att=attention(e.x,e.x,W.enc),an1=addNorm(e.x,att.out),ff=feedForward(an1.out,W.encF),an2=addNorm(an1.out,ff.out);
  return{...e,att,an1,ff,an2,out:an2.out};
}
function decode(words,enc,W){
  const e=embed(words.map(w=>TM.TGT.indexOf(w)),W.tgtE);
  const self=attention(e.x,e.x,W.dec,true),an1=addNorm(e.x,self.out),cross=attention(an1.out,enc,W.crs),an2=addNorm(an1.out,cross.out),
    ff=feedForward(an2.out,W.decF),an3=addNorm(an2.out,ff.out);
  const logits=mm(an3.out,W.outW).map(r=>r.map((v,j)=>v+W.outB[j]));
  return{...e,self,an1,cross,an2,ff,an3,logits,probs:logits.map(smax)};
}
/* greedy generation: add the most likely word until <end> */
function translate(srcWords,W){
  const enc=encode(srcWords,W),input=['<start>'],passes=[];
  for(let n=0;n<6;n++){
    const d=decode(input,enc.out,W),p=d.probs[d.probs.length-1];
    let best=0;p.forEach((v,i)=>{if(v>p[best])best=i;});
    passes.push({input:input.slice(),probs:p,word:TM.TGT[best]});
    if(TM.TGT[best]==='<end>')break;
    input.push(TM.TGT[best]);
  }
  return{enc,passes,words:passes.map(p=>p.word).filter(w=>w!=='<end>')};
}
