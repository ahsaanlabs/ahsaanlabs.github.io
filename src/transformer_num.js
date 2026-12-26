/* ================= Step by step with real numbers: every value below is computed by transformer_model.js ================= */
const NS={pair:0,pass:1};
/* the eight components, as concept cards for the PDF and PowerPoint export */
const GLOSS=[
 {title:'Embedding',what:'Turns each word (token) into a vector of numbers by looking it up in a learned table.',why:'A network can only calculate with numbers, and words with similar meanings should get similar vectors.'},
 {title:'Positional encoding',what:'A vector added to each word vector that tells the model **where** the word is in the sentence.',why:'Attention ignores order by itself. Without positions, “dog bites man” and “man bites dog” would look the same.'},
 {title:'Multi-head attention',what:'Every word makes a **query**, a **key** and a **value**. It compares its query with all keys, turns the scores into weights with softmax, and mixes the values. Several heads do this in parallel.',why:'Every word can look at every other word at once, and different heads can follow different relations together.'},
 {title:'Add & Norm',what:'**Add:** the input is added back to the output of a sub-layer (a skip connection). **Norm:** the numbers are rescaled to a stable range (layer normalisation).',why:'Nothing is lost on the way, gradients flow back easily, and deep stacks can be trained.'},
 {title:'Feed-forward network',what:'A small two-layer network applied to every word separately: expand, apply a non-linearity, shrink back.',why:'Attention moves information between words; this layer processes what each word has gathered.'},
 {title:'Masked attention',what:'Self-attention in the decoder where a word may only look at the words **before** it.',why:'While writing, the decoder must not peek at words it has not produced yet.'},
 {title:'Cross-attention',what:'The decoder makes queries and uses the **encoder output** as keys and values.',why:'It connects the French being written to the English sentence that was read.'},
 {title:'Linear + Softmax',what:'A linear layer gives a score to every word in the vocabulary; softmax turns the scores into probabilities.',why:'The word with the highest probability is the next word of the translation.'}];
let CALC=[];
const f2=v=>v===-Infinity?'−∞':fix(v).replace('-','−');
const par=v=>v<0?`(${f2(v)})`:f2(v);
const wd=w=>w.replace('<','&lt;').replace('>','&gt;');

/* a matrix as a table. calc(i,j) makes a cell clickable and returns the text of its calculation */
function mx(name,M,o={}){
  const rows=o.rows,cols=o.cols;
  let h=`<div class="mx">${name?`<div class="mxn">${name}</div>`:''}<table>`;
  if(cols)h+=`<tr>${rows?'<th></th>':''}${cols.map(c=>`<th>${c}</th>`).join('')}</tr>`;
  M.forEach((r,i)=>{h+=`<tr class="${o.lit&&o.lit.includes(i)?'lit':''}">${rows?`<th class="rl">${rows[i]}</th>`:''}${r.map((v,j)=>{
    let a='';if(o.calc){a=` data-c="${CALC.length}" tabindex="0"`;CALC.push(()=>o.calc(i,j));}
    const bg=o.heat&&v>0?` style="background:rgba(13,148,136,${(v*.55).toFixed(2)})"`:'';
    return`<td${a}${bg}>${typeof v==='string'?v:f2(v)}</td>`;}).join('')}</tr>`;});
  return h+'</table></div>';
}
const eq=(...p)=>`<div class="mxrow">${p.map(x=>x.startsWith('<')?x:`<span class="op">${x}</span>`).join('')}</div>`;
/* calculation texts */
const prodCalc=(name,A,B,b)=>(i,j)=>`<b>${name}</b>, row ${i+1}, column ${j+1}: `+A[i].map((v,k)=>`${par(v)}×${par(B[k][j])}`).join(' + ')+(b?` + bias ${par(b[j])}`:'')+` = <b>${f2(A[i].reduce((s,v,k)=>s+v*B[k][j],0)+(b?b[j]:0))}</b>`;
const addCalc=(name,A,B)=>(i,j)=>`<b>${name}</b>, row ${i+1}, column ${j+1}: ${f2(A[i][j])} + ${par(B[i][j])} = <b>${f2(A[i][j]+B[i][j])}</b>`;
const reluCalc=(X,fw,F)=>(i,j)=>prodCalc('hidden',X,fw.w1,fw.b1)(i,j)+`; ReLU: max(0, ${f2(F.lin[i][j])}) = <b>${f2(F.act[i][j])}</b>`;
const softCalc=(sc,labels)=>(i,j)=>{const row=sc[i],fin=row.filter(v=>v>-Infinity),den=fin.reduce((s,v)=>s+Math.exp(v),0);
  return row[j]===-Infinity?`The score is −∞ (a future word), and e<sup>−∞</sup> = 0, so the weight is <b>0</b>.`
   :`weight on <b>${labels[j]}</b> = e<sup>${f2(row[j])}</sup> / (${fin.map(v=>`e<sup>${f2(v)}</sup>`).join(' + ')}) = ${f2(Math.exp(row[j]))} / ${f2(den)} = <b>${f2(Math.exp(row[j])/den)}</b>`;};
const normCalc=an=>(i,j)=>`<b>Layer norm</b>, row ${i+1}: mean μ = ${f2(an.stats[i].mu)}, spread σ = ${f2(an.stats[i].sd)}. Cell: (${f2(an.sum[i][j])} − ${par(an.stats[i].mu)}) / ${f2(an.stats[i].sd)} = <b>${f2(an.out[i][j])}</b>`;

const dims=['1','2','3','4'];
const SHAPE=(a)=>`<div class="vcap">${a}</div>`;

function buildNumSteps(){
  const [sentence,target]=TM.PAIRS[NS.pair],src=sentence.split(' '),W=TW;
  const run=translate(src,W),out=run.words,all=['<start>',...out],E=run.enc;
  const pass=Math.min(NS.pass,run.passes.length-1),input=all.slice(0,pass+1),D=decode(input,E.out,W),pred=run.passes[pass].word;
  const sl=src.map(wd),dl=input.map(wd),last=input.length-1,vocab=TM.TGT.map(wd);
  const L=[];
  const step=(ph,title,comp,on,viz,what,say)=>L.push({ph:ph==='L'?'F':ph,title,comp,on,viz,what,say,src,dec:input,out:null,phName:ph==='L'?'Training':comp?`Component ${comp} · ${COMPS[comp-1][1]}`:'The big picture'});

  step('S','Our tiny Transformer',0,[],()=>`${mx('',[['4 (original: 512)'],['2 heads of 2 numbers (original: 8 of 64)'],['8 (original: 2048)'],['1 encoder + 1 decoder (original: 6 + 6)'],['5 English words, 7 French tokens']],{rows:['numbers per word','attention','feed-forward width','layers','vocabulary']})}
    <div class="vcap">It was trained on just these four sentences:</div>${mx('',TM.PAIRS.map(p=>[p[0],p[1]]),{cols:['English','French'],lit:[NS.pair]})}`,
    ['Same architecture as the big picture, small enough to read every number.','Choose a sentence above. Click any number in a result to see how it was calculated.','Training included a small hint about where to look, so the attention weights are easy to read. A large model finds such patterns on its own.'],
    `The model really computes the translation: for “${sentence}” it writes “${out.join(' ')}”.`);

  step('F','Encoder: look up the word vectors',1,['e_in','e_emb'],()=>eq(mx('embedding table (learned)',W.srcE,{rows:TM.SRC,lit:E.ids}),'→',mx('vectors of our words',E.emb,{rows:sl,cols:dims})),
    [`Each word has an ID: ${src.map((w,i)=>`${w} = ${E.ids[i]+1}`).join(', ')}.`,'The embedding is simply the row of the table with that ID.'],'These numbers were learned during training. On their own they know nothing about word order or neighbours.');

  step('F','Positional encoding',2,['e_pos'],()=>`${K(R`PE_{(pos,2i)}=\sin\frac{pos}{10000^{2i/4}},\quad PE_{(pos,2i+1)}=\cos\frac{pos}{10000^{2i/4}}`,true)}${eq(mx('position vectors',E.pe,{rows:sl.map((w,i)=>`pos ${i}`),cols:dims,calc:(i,j)=>`position ${i}, number ${j+1}: ${j%2?'cos':'sin'}(${i} / ${j<2?1:100}) = <b>${f2(E.pe[i][j])}</b>`}))}`,
    ['Position vectors are not learned: they come from sine and cosine waves.','Every position gets a different pattern.'],'This is how the model can tell the first word from the third.');

  step('F','Word vector + position vector',2,['e_pos','e_w0'],()=>eq(mx('words',E.emb,{rows:sl}),'+',mx('positions',E.pe),'=',mx('encoder input X',E.x,{calc:addCalc('X',E.emb,E.pe)})),
    ['Added number by number.','X has one row per word: this goes into the encoder layer.'],'');

  const h0=E.att.heads[0],h1=E.att.heads[1],w=W.enc;
  step('F','Head 1: make queries, keys and values',3,['e_att','e_w1'],()=>['q','k','v'].map(t=>{const R2={q:h0.Q,k:h0.K,v:h0.V}[t],n={q:'Q',k:'K',v:'V'}[t];
      return eq(mx('X',E.x,{rows:sl}),'×',mx(`W<sub>${n}</sub>`,w[t][0]),'=',mx(n,R2,{calc:prodCalc(n,E.x,w[t][0])}));}).join(''),
    ['Three learned matrices turn each word vector into a query, a key and a value (2 numbers each for this head).'],'Query: what am I looking for? Key: what do I offer? Value: what I pass on.');

  step('F','Head 1: compare and scale',3,['e_att','e_w1'],()=>`${K(R`\text{score}=\dfrac{QK^{\mathrm T}}{\sqrt{d_k}},\qquad d_k=2`,true)}${eq(mx('Q·Kᵀ (compare)',h0.raw,{rows:sl,cols:sl,calc:(i,j)=>`query of <b>${sl[i]}</b> · key of <b>${sl[j]}</b> = `+h0.Q[i].map((v,k)=>`${par(v)}×${par(h0.K[j][k])}`).join(' + ')+` = <b>${f2(h0.raw[i][j])}</b>`}),'→',mx('÷ √2 (scale)',h0.sc,{rows:sl,cols:sl,calc:(i,j)=>`${f2(h0.raw[i][j])} / 1.414 = <b>${f2(h0.sc[i][j])}</b>`}))}`,
    ['Row = the word that is asking. Column = the word being looked at.','Every word is compared with every word, including itself.'],'A larger score means the key matches the query better.');

  step('F','Head 1: softmax gives attention weights',3,['e_att','e_w1'],()=>eq(mx('scaled scores',h0.sc,{rows:sl,cols:sl}),'→ softmax →',mx('attention weights A',h0.A,{rows:sl,cols:sl,heat:true,calc:softCalc(h0.sc,sl)})),
    ['Softmax is applied to each row separately.','Every row adds up to 1.'],'A row tells how much one word listens to each word.'+((t=>t.every(j=>j===t[0])?` In this head every word listens mostly to “${src[t[0]]}”, the subject of the sentence.`:'')(h0.A.map(r=>r.indexOf(Math.max(...r))))));

  step('F','Head 1: mix the values',3,['e_att','e_w1'],()=>eq(mx('A',h0.A,{rows:sl,heat:true}),'×',mx('V',h0.V,{rows:sl}),'=',mx('head 1 output Z₁',h0.Z,{rows:sl,calc:prodCalc('Z₁',h0.A,h0.V)})),
    ['Each output row is a weighted average of the value rows.'],'Each word now carries information gathered from the other words.');

  step('F','Head 2 works in parallel',3,['e_att','e_w1'],()=>`${eq(mx('Q',h1.Q,{rows:sl,calc:prodCalc('Q (head 2)',E.x,w.q[1])}),mx('K',h1.K,{rows:sl,calc:prodCalc('K (head 2)',E.x,w.k[1])}),mx('V',h1.V,{rows:sl,calc:prodCalc('V (head 2)',E.x,w.v[1])}))}${eq(mx('weights A',h1.A,{rows:sl,cols:sl,heat:true,calc:softCalc(h1.sc,sl)}),'×V =',mx('Z₂',h1.Z,{rows:sl,calc:prodCalc('Z₂',h1.A,h1.V)}))}
    <details><summary>Weight matrices of head 2</summary>${eq(mx('W_Q',w.q[1]),mx('W_K',w.k[1]),mx('W_V',w.v[1]))}</details>`,
    ['Same four steps, with its own three matrices, so it can look at the sentence differently.'],'');

  step('F','Join the heads and mix them',3,['e_att','e_a1'],()=>eq(mx('Z₁ , Z₂ side by side',E.att.concat,{rows:sl}),'×',mx('W_O',w.o),'=',mx('attention output',E.att.out,{calc:prodCalc('output',E.att.concat,w.o)})),
    ['Concatenate: 2 + 2 numbers = 4 again.','W_O lets the two heads share what they found.'],'');

  step('F','Add & Norm',4,['e_an1','e_s1','e_a1'],()=>`${eq(mx('X (skip)',E.x,{rows:sl}),'+',mx('attention',E.att.out),'=',mx('sum',E.an1.sum,{calc:addCalc('sum',E.x,E.att.out)}))}${eq('Norm each row →',mx('after Add & Norm',E.an1.out,{rows:sl,calc:normCalc(E.an1)}))}`,
    ['The skip connection adds the input back.','Layer norm gives every row mean 0 and spread 1.'],'This tiny model uses layer norm without the extra learned scale and shift.');

  const F=E.ff,fw=W.encF;
  step('F','Feed-forward: each word on its own',5,['e_ff','e_w2'],()=>`${eq(mx('input',E.an1.out,{rows:sl}),'×W₁+b₁, then ReLU →',mx('8 hidden numbers',F.act,{rows:sl,calc:reluCalc(E.an1.out,fw,F)}))}${eq('×W₂+b₂ →',mx('feed-forward output',F.out,{rows:sl,calc:prodCalc('output',F.act,fw.w2,fw.b2)}))}
    <details><summary>Weight matrices W₁ (4×8) and W₂ (8×4)</summary>${eq(mx('W₁',fw.w1),mx('b₁',[fw.b1]),mx('W₂',fw.w2),mx('b₂',[fw.b2]))}</details>`,
    ['Expand 4 → 8, set negative numbers to 0 (ReLU), shrink 8 → 4.','The same weights are used for all three words.'],'');

  step('F','Add & Norm: the encoder output',4,['e_an2','e_s2','e_w3'],()=>`${eq(mx('skip',E.an1.out,{rows:sl}),'+',mx('feed-forward',F.out),'=',mx('sum',E.an2.sum,{calc:addCalc('sum',E.an1.out,F.out)}))}${eq('Norm each row →',mx('ENCODER OUTPUT',E.out,{rows:sl,calc:normCalc(E.an2)}))}`,
    ['One context-rich vector for every English word.','The encoder runs only once. The decoder reuses this output for every French word.'],'');

  step('F',`Decoder input: ${input.join(' ')}`,1,['d_in','d_emb','d_pos','d_w0'],()=>`${eq(mx('French word vectors',D.emb,{rows:dl}),'+',mx('positions',D.pe),'=',mx('decoder input Y',D.x,{calc:addCalc('Y',D.emb,D.pe)}))}`,
    [`The decoder has written ${pass?'“'+out.slice(0,pass).join(' ')+'”':'nothing yet'} and must now predict the next word.`,'Outputs are shifted right: it always starts with the start token.'],'Change “Decoder is writing” above to follow another word.');

  const s=D.self,s0=s.heads[0],s1=s.heads[1];
  step('F','Masked self-attention',6,['d_mask','d_w1'],()=>`${eq(mx('head 1 scores (masked)',s0.sc,{rows:dl,cols:dl}),'→',mx('weights',s0.A,{rows:dl,cols:dl,heat:true,calc:softCalc(s0.sc,dl)}))}${eq(mx('head 2 scores (masked)',s1.sc,{rows:dl,cols:dl}),'→',mx('weights',s1.A,{rows:dl,cols:dl,heat:true,calc:softCalc(s1.sc,dl)}))}${eq('joined, ×W_O →',mx('output',s.out,{rows:dl,calc:prodCalc('output',s.concat,W.dec.o)}))}`,
    ['Same four steps as in the encoder, on the French words.','Scores for future words are −∞, so their weight is exactly 0.'],input.length===1?'With only the start token there is nothing else to look at yet.':'Look at the upper right corner: all zero.');

  step('F','Add & Norm',4,['d_an1','d_s1','d_w2'],()=>eq(mx('Y + attention',D.an1.sum,{rows:dl,calc:addCalc('sum',D.x,s.out)}),'→ norm →',mx('decoder state',D.an1.out,{calc:normCalc(D.an1)})),
    ['The same skip connection and layer norm as before.'],'These rows will ask the encoder for information.');

  const c=D.cross,c0=c.heads[0],c1=c.heads[1],cw=W.crs;
  step('F','Cross-attention: queries meet the English words',7,['d_cross','d_w3','kv','e_an2'],()=>`${eq(mx('Q from the decoder',c0.Q,{rows:dl,calc:prodCalc('Q',D.an1.out,cw.q[0])}))}${eq(mx('K from the encoder',c0.K,{rows:sl,calc:prodCalc('K',E.out,cw.k[0])}),mx('V from the encoder',c0.V,{rows:sl,calc:prodCalc('V',E.out,cw.v[0])}))}${eq('Q·Kᵀ/√2 =',mx('head 1 scores',c0.sc,{rows:dl,cols:sl,calc:(i,j)=>`(`+c0.Q[i].map((v,k)=>`${par(v)}×${par(c0.K[j][k])}`).join(' + ')+`) / 1.414 = <b>${f2(c0.sc[i][j])}</b>`}))}`,
    ['**Queries** come from the French side, **keys and values** from the encoder output.','This is the bridge between the two languages.'],'Head 1 is shown; head 2 does the same with its own matrices.');

  const avg=src.map((_,j)=>(c0.A[last][j]+c1.A[last][j])/2),bi=avg.indexOf(Math.max(...avg));
  step('F','Cross-attention weights: where does it look?',7,['d_cross','kv','e_an2'],()=>`${eq(mx('head 1',c0.A,{rows:dl,cols:sl,heat:true,calc:softCalc(c0.sc,sl)}),mx('head 2',c1.A,{rows:dl,cols:sl,heat:true,calc:softCalc(c1.sc,sl)}))}
    <div class="vcap">While predicting the next word (last row), average of the two heads:</div>${words(src.map((w2,j)=>[w2,avg[j]]),'214,65,138')}`,
    [`To write “**${wd(pred)}**”, the decoder looks mostly at “**${src[bi]}**”.`],'These weights are not typed in: they are computed from the trained matrices.');

  step('F','Cross-attention output, then Add & Norm',4,['d_an2','d_s2','d_w4'],()=>`${eq('heads joined, ×W_O →',mx('cross output',c.out,{rows:dl,calc:prodCalc('output',c.concat,cw.o)}))}${eq(mx('skip + cross',D.an2.sum,{rows:dl,calc:addCalc('sum',D.an1.out,c.out)}),'→ norm →',mx('result',D.an2.out,{calc:normCalc(D.an2)}))}`,
    ['The decoder state now contains information from the English sentence.'],'');

  const G=D.ff,gw=W.decF;
  step('F','Feed-forward and the last Add & Norm',5,['d_ff','d_an3','d_s3','d_w5','d_a3'],()=>`${eq('×W₁+b₁, ReLU, ×W₂+b₂ →',mx('feed-forward output',G.out,{rows:dl,calc:prodCalc('output',G.act,gw.w2,gw.b2)}))}${eq(mx('skip + FFN',D.an3.sum,{rows:dl,calc:addCalc('sum',D.an2.out,G.out)}),'→ norm →',mx('DECODER OUTPUT',D.an3.out,{calc:normCalc(D.an3)}))}
    <details><summary>Hidden numbers and weight matrices</summary>${eq(mx('hidden (after ReLU)',G.act,{rows:dl,calc:reluCalc(D.an2.out,gw,G)}))}${eq(mx('W₁',gw.w1),mx('b₁',[gw.b1]),mx('W₂',gw.w2),mx('b₂',[gw.b2]))}</details>`,
    ['The same two blocks that close the encoder layer.'],'The last row is the one that predicts the next word.');

  const lg=D.logits[last],pr=D.probs[last],lastRow=[D.an3.out[last]];
  step('F','Linear layer: one score for every French token',8,['linear','d_w6'],()=>`${eq(mx('last row of the decoder output',lastRow,{rows:[dl[last]]}),'×',mx('W (4×7)',W.outW,{cols:vocab}),'+ b')}${eq(mx('bias b',[W.outB],{cols:vocab}))}${eq(mx('scores (logits)',[lg],{cols:vocab,calc:(i,j)=>prodCalc('score of '+vocab[j],lastRow,W.outW,W.outB)(0,j)}))}`,
    ['One column of W per token in the vocabulary.'],'A real model does this for tens of thousands of tokens.');

  step('F',`Softmax: the next word is “${pred}”`,8,['softmax','d_w7','d_out'],()=>`${K(R`p_j=\dfrac{e^{z_j}}{\sum_k e^{z_k}}`,true)}${eq(mx('probabilities',[pr],{cols:vocab,heat:true,calc:softCalc([lg],vocab)}))}${bars(TM.TGT.map((t,j)=>[wd(t),pr[j]]))}`,
    [`The highest probability is “**${wd(pred)}**” (${f2(pr[TM.TGT.indexOf(pred)])}).`,'Greedy decoding picks it.'],`The decoder has predicted the next word of “${sentence}”.`);
  L[L.length-1].out=pred;

  step('F','Word by word until <end>',0,['d_in','d_emb','d_pos',...DEC,'linear','softmax','d_out','kv','e_an2'],()=>mx('',run.passes.map((p,i)=>[p.input.map(wd).join(' '),`<b>${wd(p.word)}</b>`,f2(Math.max(...p.probs))]),{rows:run.passes.map((_,i)=>`pass ${i+1}`),cols:['decoder input','predicts','probability'],lit:[pass]}),
    ['Each predicted word is added to the input, and the decoder runs again.','Generation stops when the model predicts the end token.'],`Result: “${sentence}” → “${out.join(' ')}”.`);

  const tin=['<start>',...target.split(' ')],tar=[...target.split(' '),'<end>'],T=decode(tin,E.out,W),ps=tar.map((t,i)=>T.probs[i][TM.TGT.indexOf(t)]),loss=-ps.reduce((a,p)=>a+Math.log(p),0)/ps.length;
  step('L','Training: teacher forcing and the loss',0,[],()=>`${mx('',tar.map((t,i)=>[wd(tin[i]),wd(t),ps[i].toFixed(3),(-Math.log(ps[i])).toFixed(3)]),{cols:['decoder input','target','p(target)','−ln p']})}${K(R`L=\frac14\sum_{t=1}^{4}-\ln p_t=${loss.toFixed(4)}`,true)}`,
    ['In training the decoder gets all the correct words at once and predicts every next word in parallel.','Training changes all the matrices to make this loss smaller. Guessing at random among 7 tokens would give about ln 7 = 1.95.'],'Our weights are already trained, which is why the loss is small.');
  L[L.length-1].dec=tin;
  L.gloss=GLOSS;
  return L;
}
