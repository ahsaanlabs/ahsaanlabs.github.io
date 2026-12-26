/* ================= Transformer walkthrough: one step per idea, in the order data flows =================
   Follows the lecture deck: eight numbered components, "The cat sleeps" -> "Le chat dort".
   Values marked "illustrative" are teaching values, not the output of a trained model. */
const COMPS=[[1,'Embedding','#3B6FD4'],[2,'Positional encoding','#64748B'],[3,'Multi-head attention','#D6418A'],[4,'Add & Norm','#C99A12'],
  [5,'Feed-forward','#2E9E6B'],[6,'Masked attention','#D6418A'],[7,'Cross-attention','#D6418A'],[8,'Linear + Softmax','#0D9488']];

const vbox=(h,c,bg)=>`<div class="vbox" style="--c:${c};--bg:${bg}">${h}</div>`;
const arrowDown='<div class="varr">↓</div>',arrowRight='<span class="varr">→</span>';
const table=(head,rows,cls='')=>`<table class="vt ${cls}"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
const tr=(...c)=>`<tr>${c.map(v=>`<td>${v}</td>`).join('')}</tr>`;
const bars=list=>{const mx=Math.max(...list.map(l=>l[1]));return`<div class="vbars">${list.map(([w,v])=>`<div class="${v===mx?'top':''}"><span>${w}</span><span><i style="width:${(v/mx*100).toFixed(1)}%"></i></span><span>${v.toFixed(2)}</span></div>`).join('')}</div>`;};
const words=(list,col)=>`<div class="words">${list.map(([w,v])=>`<span style="background:rgba(${col},${Math.min(.75,v*1.15).toFixed(2)})">${w}<small>${v.toFixed(2)}</small></span>`).join('')}</div>`;
const fix=(v,n=2)=>trimZ((Math.abs(v)<.5/10**n?0:v).toFixed(n));
const softmax=a=>{const m=Math.max(...a),e=a.map(v=>Math.exp(v-m)),s=e.reduce((p,q)=>p+q,0);return e.map(v=>v/s);};

/* ---------- pictures inside the side panel ---------- */
function vizOverview(){return`<div class="vflow">${vbox('<b>English</b>The cat sleeps','#3B6FD4','#EEF4FE')}${arrowRight}${vbox('<b>Encoder</b>reads it all','#D6418A','#FDF0F6')}${arrowRight}${vbox('<b>Decoder</b>writes word by word','#7C3AED','#F4EFFD')}${arrowRight}${vbox('<b>French</b>Le chat dort','#2E9E6B','#EEF9F3')}</div>`;}
function vizEmbed(){return`<div class="vrow">${[['The',12,'0.12 &nbsp;−0.40<br>0.83 &nbsp;0.05 …','#2E9E6B','#EEF9F3'],['cat',345,'0.77 &nbsp;0.31<br>−0.20 &nbsp;0.64 …','#D6418A','#FDF0F6'],['sleeps',678,'−0.52 &nbsp;0.18<br>0.09 &nbsp;0.91 …','#C99A12','#FFF8E1']]
  .map(([w,id,v,c,bg])=>`<div class="vcol">${vbox('token: <b>'+w+'</b>','#3B6FD4','#fff')}${arrowDown}${vbox('ID: '+id,'#94A3B8','#fff')}${arrowDown}${vbox('<b>vector</b>'+v,c,bg)}</div>`).join('')}</div><div class="vcap">IDs and values are illustrative.</div>`;}
function vizPosition(){const D=16,P=8;let h='<div class="heat"><span></span>'+Array.from({length:D},(_,i)=>`<span style="text-align:center">${i}</span>`).join('');
  for(let p=0;p<P;p++){h+=`<span>pos ${p}</span>`;for(let i=0;i<D;i++){const a=p/Math.pow(10000,2*Math.floor(i/2)/D),v=i%2?Math.cos(a):Math.sin(a);h+=`<i title="position ${p}, dimension ${i}: ${fix(v,4)}" style="background:${v>=0?`rgba(13,148,136,${(.08+.9*v).toFixed(2)})`:`rgba(217,115,13,${(.08-.9*v).toFixed(2)})`}"></i>`;}}
  return`<div class="vflow" style="margin-bottom:10px">${vbox('dog bites man','#3B6FD4','#fff')}<span class="varr">≠</span>${vbox('man bites dog','#3B6FD4','#fff')}</div>${K(R`PE_{(pos,\,2i)}=\sin\!\frac{pos}{10000^{2i/d}},\qquad PE_{(pos,\,2i+1)}=\cos\!\frac{pos}{10000^{2i/d}}`,true)}${h}</div>
  <div class="vcap">Computed with the formula above for 8 positions and 16 dimensions: teal is positive, orange is negative. Every row is different.</div>`;}
function vizQKV(){return`<div class="vrow">${[['Query (Q)','What this word is looking for','#D9730D','#FFF3E6'],['Key (K)','The label each word shows, so others can match it','#7C3AED','#F4EFFD'],['Value (V)','The information a word shares when chosen','#C99A12','#FFF8E1']].map(([a,b,c,bg])=>`<div class="vcol">${vbox('<b>'+a+'</b>'+b,c,bg)}</div>`).join('')}</div>
  ${K(R`q=W_Q\,x,\qquad k=W_K\,x,\qquad v=W_V\,x`,true)}<div class="vcap">Library: you ask a question (Q), compare it with the labels on the books (K) and read the best books (V).</div>`;}
const IT={tired:[['The',.02],['animal',.55],["didn't",.03],['cross',.04],['the',.02],['street',.15],['because',.03],['it',.06],['was',.02],['too',.02],['tired',.06]],
  wide:[['The',.02],['animal',.12],["didn't",.03],['cross',.05],['the',.03],['street',.58],['because',.03],['it',.06],['was',.02],['too',.02],['wide',.04]]};
function vizIt(){const w=window.__it||'tired';return`<div class="seg2" id="itseg"><button data-w="tired" class="${w==='tired'?'on':''}">… too tired</button><button data-w="wide" class="${w==='wide'?'on':''}">… too wide</button></div>
  ${words(IT[w],'59,111,212')}<div class="vcap">How much the word “it” looks at each word. The weights add up to 1.00 (illustrative values).</div>`;}
/* a tiny attention example that is really computed here */
function vizScores(){const names=['The','cat','sleeps'],q=[1,1],Kk=[[1,0],[1,1],[0,1]],V=[[1,0],[0,2],[2,1]],dk=2;
  const dot=Kk.map(k=>q[0]*k[0]+q[1]*k[1]),sc=dot.map(v=>v/Math.sqrt(dk)),w=softmax(sc),out=[0,1].map(j=>w.reduce((s,a,i)=>s+a*V[i][j],0));
  return`${K(R`\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\!\left(\dfrac{QK^{\mathrm{T}}}{\sqrt{d_k}}\right)V`,true)}
  <div class="vcap" style="margin:0 0 6px">Tiny example: the query of “cat” is q = [1, 1], key size d<sub>k</sub> = 2.</div>
  ${table(['word','key','1 compare q·k','2 scale ÷√2','3 softmax','value'],names.map((n,i)=>tr(n,`[${Kk[i]}]`,dot[i],fix(sc[i]),`<b>${fix(w[i],3)}</b>`,`[${V[i]}]`)))}
  ${K(R`\begin{gathered}\textbf{4 mix: }\ ${w.map((a,i)=>`${fix(a,3)}\\,[${V[i]}]`).join('+')}\\ \approx[${out.map(v=>fix(v)).join(',\\ ')}]\end{gathered}`,true)}`;}
function vizHeads(){return`<div class="vflow" style="justify-content:center">${vbox('Input<br>vectors','#3B6FD4','#EEF4FE')}${arrowRight}<div style="display:flex;flex-direction:column;gap:6px">${[['Head 1: grammar','#D9730D','#FFF3E6'],['Head 2: pronouns','#3B6FD4','#EEF4FE'],['Head 3: nearby words','#2E9E6B','#EEF9F3'],['… Head 8: meaning','#D6418A','#FDF0F6']].map(([a,c,bg])=>vbox(a,c,bg)).join('')}</div>${arrowRight}${vbox('Concat','#D9730D','#fff')}${arrowRight}${vbox('Linear<br>mix','#D9730D','#fff')}</div>
  ${K(R`\mathrm{MultiHead}(Q,K,V)=\mathrm{Concat}(\mathrm{head}_1,\dots,\mathrm{head}_h)\,W_O,\qquad d_k=\dfrac{d_{model}}{h}=\dfrac{512}{8}=64`,true)}<div class="vcap">The head roles are examples: a trained model finds its own.</div>`;}
function vizAddNorm(){const x=[2,-1,.5,.5],f=[.4,.6,-.2,1.2],s=x.map((v,i)=>v+f[i]),mu=s.reduce((a,b)=>a+b,0)/4,sd=Math.sqrt(s.reduce((a,b)=>a+(b-mu)**2,0)/4),n=s.map(v=>(v-mu)/sd),V=a=>`[${a.map(v=>fix(v)).join(', ')}]`;
  return`<div class="vflow">${vbox('Input x','#3B6FD4','#EEF4FE')}${arrowRight}${vbox('Sublayer','#D9730D','#FFF3E6')}${arrowRight}${vbox('<b>+ x</b>','#C99A12','#FFF8E1')}${arrowRight}${vbox('Layer norm','#D9730D','#fff')}${arrowRight}${vbox('Out','#2E9E6B','#EEF9F3')}</div>
  ${table(['step','numbers'],[tr('x (input)',V(x)),tr('sublayer(x)',V(f)),tr('<b>Add:</b> x + sublayer(x)',V(s)),tr(`<b>Norm:</b> (sum − ${fix(mu)}) ÷ ${fix(sd)}`,V(n))])}
  <div class="vcap">A computed example with 4 numbers. After Norm the mean is 0 and the spread is 1. (Real layer norm also learns a scale and a shift.)</div>`;}
function vizFFN(){const bar=(w,t,c,bg)=>`<div class="vbox" style="--c:${c};--bg:${bg};width:${w};text-align:center"><b>${t}</b></div>`;
  return`<div class="vflow" style="justify-content:center">${bar('78px','512','#3B6FD4','#EEF4FE')}<span class="vcap">expand →</span>${bar('180px','2048','#2E9E6B','#EEF9F3')}<span class="vcap">shrink →</span>${bar('78px','512','#3B6FD4','#EEF4FE')}</div>
  ${K(R`\mathrm{FFN}(x)=W_2\,\max(0,\;W_1x+b_1)+b_2`,true)}<div class="vcap">The same two weight matrices are used for every word position.</div>`;}
function vizStack(rows){return`<div style="display:flex;flex-direction:column-reverse;gap:6px">${rows.map(([a,b,c,bg])=>vbox(`<b>${a}</b>${b}`,c,bg)).join('')}</div><div class="vcap">Read from bottom to top, like the big picture. The whole group is repeated N = 6 times in the original model.</div>`;}
const PINK=['#D6418A','#FDF0F6'],YEL=['#C99A12','#FFF8E1'],GRN=['#2E9E6B','#EEF9F3'];
const vizEncoder=()=>vizStack([['Multi-head attention','Words look at each other',...PINK],['Add & Norm','Skip + normalise',...YEL],['Feed-forward','Process each word',...GRN],['Add & Norm','Skip + normalise',...YEL]]);
const vizDecoder=()=>vizStack([['Masked attention','Looks back only',...PINK],['Add & Norm','Skip + normalise',...YEL],['Cross-attention','Reads the encoder',...PINK],['Add & Norm','Skip + normalise',...YEL],['Feed-forward','Process each word',...GRN],['Add & Norm','Skip + normalise',...YEL]]);
function vizShift(){return`${table(['position','0','1','2','3'],[tr('<b>decoder input</b>','&lt;start&gt;','Le','chat','dort'),tr('<b>should predict</b>','Le','chat','dort','&lt;end&gt;')])}
  <div class="vcap">“Shifted right”: the output sentence starts with a start token, so every position predicts the word that comes after it.</div>`;}
function vizMask(){const w=['&lt;start&gt;','Le','chat','dort'],sel=window.__mask??2;
  return`<table class="vt pick" id="masktab"><thead><tr><th>asking ↓ &nbsp; may look at →</th>${w.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${w.map((x,i)=>`<tr data-i="${i}" class="${i===sel?'sel':''}" tabindex="0"><th>${x}</th>${w.map((_,j)=>j<=i?'<td class="yes">✓</td>':'<td class="no">✕</td>').join('')}</tr>`).join('')}</tbody></table>
  <div class="vcap">Click a row. “${w[sel]}” may look at: <b>${w.slice(0,sel+1).join(', ')}</b>.</div>
  ${K(R`\text{blocked score}=-\infty\ \Rightarrow\ \mathrm{softmax\ weight}=0`,true)}`;}
function vizCross(){return`<div class="vflow">${vbox('<b>Encoder output</b>one vector per English word','#2E9E6B','#EEF9F3')}<span class="vcap">keys + values →</span>${vbox('<b>Cross-attention</b>writing “chat”',...PINK)}<span class="vcap">← queries</span>${vbox('<b>Decoder state</b>words written so far','#D9730D','#FFF3E6')}</div>
  <div style="margin-top:12px">${words([['The',.10],['cat',.82],['sleeps',.08]],'214,65,138')}</div><div class="vcap">While writing “chat” the decoder looks mostly at “cat” (illustrative values).</div>`;}
function vizSoftmax(){return`<div class="vflow" style="margin-bottom:12px">${vbox('Decoder vector','#3B6FD4','#EEF4FE')}${arrowRight}${vbox('Linear: a score per word','#D9730D','#FFF3E6')}${arrowRight}${vbox('Softmax: probabilities','#D9730D','#FFF3E6')}${arrowRight}${vbox('Pick the best word','#2E9E6B','#EEF9F3')}</div>
  ${bars([['dort',.71],['mange',.12],['est',.07],['joue',.05],['other',.05]])}<div class="vcap">Next word after “Le chat” (illustrative).</div>`;}
const GEN=[['&lt;start&gt;','Le'],['&lt;start&gt; Le','chat'],['&lt;start&gt; Le chat','dort'],['&lt;start&gt; Le chat dort','&lt;end&gt;']];
function vizGenerate(){const n=window.__gen??0;return`<div class="vcap" style="margin:0 0 8px">Source sentence (the encoder runs only once): <b>The cat sleeps</b></div>
  <div class="seg2" id="genseg">${GEN.map((_,i)=>`<button data-i="${i}" class="${i===n?'on':''}">Word ${i+1}</button>`).join('')}</div>
  ${table(['pass','decoder input','predicts'],GEN.slice(0,n+1).map(([a,b],i)=>tr(i+1,a,`<b>${b}</b>`)))}`;}
function vizTrain(){return`${table(['decoder input (correct words)','target (label)'],[tr('&lt;start&gt;','Le'),tr('Le','chat'),tr('chat','dort'),tr('dort','&lt;end&gt;')])}
  ${K(R`L=-\frac1T\sum_{t=1}^{T}\ln p_t(\text{correct word at }t)`,true)}`;}
function vizNumbers(){return table(['setting','original (base) model','meaning'],[tr('Layers N','6 encoder + 6 decoder','how often each stack is repeated'),tr('Model size d<sub>model</sub>','512','length of every word vector'),tr('Attention heads','8 (64 numbers each)','parallel views'),tr('Feed-forward size','2048','width of the expanded layer'),tr('Vocabulary','about 37,000 word pieces','number of output choices'),tr('Parameters','about 65 million','total learned numbers')]);}

/* ---------- the walkthrough ----------
   on: blocks lit in the picture (empty = whole picture); comp: component number; tok: words shown under the two columns */
const ENC=['e_att','e_an1','e_ff','e_an2'],DEC=['d_mask','d_an1','d_cross','d_an2','d_ff','d_an3'];
const ARCH_STEPS=[
 {ph:'S',title:'The complete Transformer on one page',comp:0,on:[],viz:vizOverview,
  what:['Invented for machine translation (2017).','The **encoder** (left) reads the whole English sentence and understands it.','The **decoder** (right) writes the French sentence one word at a time, looking back at what the encoder understood.'],
  say:'Instead of reading one word at a time like an RNN, the Transformer looks at **all words at once**: every word can look at every other word, in parallel.'},
 {ph:'F',title:'Input embedding: words become vectors',comp:1,on:['e_emb','e_in'],viz:vizEmbed,
  what:['Text is split into **tokens**, each with a number (ID).','A lookup table turns each ID into a **vector** (512 numbers in the original model).','Similar meanings get similar vectors. The table is learned in training.'],
  say:'A network can only calculate with numbers, so every word has to become a list of numbers first.'},
 {ph:'F',title:'Positional encoding: where is each word?',comp:2,on:['e_emb','e_pos','e_w0'],viz:vizPosition,
  what:['Attention by itself ignores word order, so a **position vector** is added to every word vector.','The original model uses fixed sine and cosine waves. Word vector + position vector = input to the first layer.','Many modern models use rotary positions (RoPE) instead.'],
  say:'Without positions, “dog bites man” and “man bites dog” would look the same to the model.'},
 {ph:'F',title:'Self-attention: query, key, value',comp:3,on:['e_att','e_w1'],viz:vizQKV,
  what:['Every word makes its own **query**, **key** and **value** from its vector, using three learned matrices.','A word compares its query with the keys of all words, including itself.'],
  say:'This is the heart of the Transformer: each word decides for itself which other words matter to it.'},
 {ph:'F',title:'Attention in action: what does “it” refer to?',comp:3,on:['e_att','e_w1'],viz:vizIt,
  what:['Sentence: “The animal didn’t cross the street because it was too …”','With **tired**, “it” looks mostly at **animal**. With **wide**, the weight moves to **street**.'],
  say:'The same word gets a different meaning from its context. Switch between the two endings above.'},
 {ph:'F',title:'Self-attention in four steps',comp:3,on:['e_att','e_w1'],viz:vizScores,
  what:['**Compare** each query with every key (dot product).','**Scale** by the square root of the key size, so the scores do not grow too large.','**Softmax** turns the scores into weights that add up to 1.','**Mix**: the output is the weighted sum of the values.'],
  say:'The output for a word is a blend of all values, weighted by relevance.'},
 {ph:'F',title:'Multi-head attention: several views at once',comp:3,on:['e_att','e_w1'],viz:vizHeads,
  what:['**8 heads** (original) run in parallel, each with its own Q, K and V.','Their results are joined (concatenated) and mixed by one more matrix.'],
  say:'One head can only learn one kind of relation at a time. Several heads can follow grammar, pronouns and neighbours together.'},
 {ph:'F',title:'Add & Norm: skip connection and normalisation',comp:4,on:['e_an1','e_an2','d_an1','d_an2','d_an3','e_s1','e_s2','d_s1','d_s2','d_s3'],viz:vizAddNorm,
  what:['**Add:** output = x + sublayer(x). Nothing is lost on the way, and gradients flow back easily.','**Norm:** rescale the numbers to a stable range, so deep stacks can be trained.','It follows **every** attention and feed-forward block, in the encoder and in the decoder.'],
  say:'The grey side lines in the big picture are these skip connections.'},
 {ph:'F',title:'Feed-forward network: thinking about each word',comp:5,on:['e_ff','d_ff','e_w2'],viz:vizFFN,
  what:['A small two-layer network applied to **every word separately**.','It expands the vector (512 to 2048), applies a non-linearity, and shrinks it back.','Attention moves information **between** words; this layer processes each word **on its own**.'],
  say:'Much of the knowledge stored in the model is thought to live in these layers.'},
 {ph:'F',title:'The encoder layer: four blocks, repeated N times',comp:0,on:[...ENC,'e_s1','e_s2','e_w1','e_w2','e_w3','e_frame'],viz:vizEncoder,
  what:['Attention → Add & Norm → Feed-forward → Add & Norm.','After layer 1 a word already knows about the others; deeper layers build richer meaning.','The last layer gives **one context-rich vector per input word**.'],
  say:'The encoder output is sent to every decoder layer.'},
 {ph:'F',title:'Decoder input: the words written so far',comp:1,on:['d_emb','d_pos','d_in','d_w0'],viz:vizShift,
  what:['The decoder has its own **embedding** (1) and **positions** (2).','It starts with only the start token and adds each word it writes.'],
  say:'This is why the picture says “outputs so far (shifted right)”.'},
 {ph:'F',title:'Masked self-attention: no peeking at the future',comp:6,on:['d_mask','d_w1'],viz:vizMask,
  what:['A word may look only at **itself and earlier words**.','Without the mask, training could simply copy the answer from future words.'],
  say:'The decoder writes left to right, so at the time of writing a word the later words do not exist yet.'},
 {ph:'F',title:'Cross-attention: the decoder reads the encoder',comp:7,on:['d_cross','e_an2','kv'],viz:vizCross,
  what:['**Queries** come from the decoder; **keys and values** come from the encoder output.','This is the only place where the decoder sees the source sentence.'],
  say:'The decoder asks: which English words matter for the French word I am writing now?'},
 {ph:'F',title:'The decoder layer: six blocks, repeated N times',comp:0,on:[...DEC,'d_s1','d_s2','d_s3','d_w1','d_w2','d_w3','d_w4','d_w5','kv','d_frame'],viz:vizDecoder,
  what:['The same pieces as the encoder, plus the **mask** and a **bridge to the encoder**.','N = 6 in the original model.'],
  say:'Masked attention looks at the French words so far, cross-attention looks at the English sentence.'},
 {ph:'F',title:'Linear and softmax: choosing the next word',comp:8,on:['linear','softmax','d_w6','d_w7','d_out'],viz:vizSoftmax,
  what:['A **linear** layer gives one score for every word in the vocabulary.','**Softmax** turns the scores into probabilities.','Greedy decoding picks the largest one; sampling is also common.'],
  say:'The vocabulary can have tens of thousands of words, so this layer is very wide.'},
 {ph:'F',title:'Generating the translation, one word at a time',comp:0,on:['d_emb','d_pos','d_in',...DEC,'linear','softmax','d_out','kv','e_an2'],viz:vizGenerate,
  what:['Each new word is added to the decoder input and the decoder runs again.','The loop stops at the end token.'],
  say:'Chat assistants write their answers with this same loop.'},
 {ph:'F',title:'Training: teacher forcing',comp:0,on:[],viz:vizTrain,
  what:['During training the decoder is fed the **correct** previous words, not its own guesses.','All positions are predicted at once; the mask stops each one from peeking ahead.','The loss is small when the correct next word gets a high probability.'],
  say:'Dropout and label smoothing reduce over-confidence and overfitting.'},
 {ph:'F',title:'The numbers of the original model',comp:0,on:[],viz:vizNumbers,
  what:['These are the settings of the base model in “Attention Is All You Need” (2017).'],
  say:'Small by today’s standards, but the blueprint is the same.'}];
