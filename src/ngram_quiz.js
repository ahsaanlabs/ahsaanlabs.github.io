/* ================= Quiz and exam question. The numeric answers are computed from the same counts as the lesson. ================= */
function quizData(){
  const C=NG.CORPUS,m1=ngModel(C,1),m2=ngModel(C,2),m3=ngModel(C,3),V=m1.V,s=ngTok('the cat ate the fish');
  const p2=ngSentence(m2,s).prob,p3=ngSentence(m3,s).prob;
  return[
   {t:'mcq',q:'A bigram model predicts the next word using…',o:['no previous words','only the previous word','the previous two words','the whole sentence so far'],a:1,why:'Bigram: N = 2, so the history is N − 1 = 1 word.'},
   {t:'mcq',q:'Why do we add the start token <s> to every sentence?',o:['so the first word has a history and we can ask which words start sentences','to make the corpus longer','to mark the most important word','because the model cannot read the first word otherwise'],a:0,why:'Without <s> the first word would have no history, so P(first word) could not be a conditional probability.'},
   {t:'num',q:`Bigram model on the lesson corpus: what is P(cat | the)? (a number, e.g. 0.25 or 1/4)`,a:ngProb(m2,'the','cat'),why:`C(the cat) = ${ngCount(m2,'the','cat')} and C(the) = ${ngHist(m2,'the')}, so ${ngCount(m2,'the','cat')}/${ngHist(m2,'the')} = ${ngProb(m2,'the','cat').toFixed(3)}.`},
   {t:'num',q:'Trigram model: what is P(sat | the cat)?',a:ngProb(m3,'the cat','sat'),why:`C(the cat sat) = ${ngCount(m3,'the cat','sat')} and C(the cat) = ${ngHist(m3,'the cat')}, so ${ngProb(m3,'the cat','sat').toFixed(3)}.`},
   {t:'mcq',q:'Trigram model: the sentence “the cat sat on the fish” contains “on the fish”, which never appears in the corpus. What is P(fish | on the) without smoothing?',o:['0','1/10','1/3','it cannot be written'],a:0,why:'C(on the fish) = 0, so the probability is 0/3 = 0, and the whole sentence gets probability 0.'},
   {t:'num',q:`Add-one smoothing with V = ${V}: what is P(fish | on the) for the trigram model?`,a:ngProb(m3,'on the','fish',true),why:`(C + 1) / (C(on the) + V) = (0 + 1) / (${ngHist(m3,'on the')} + ${V}) = ${ngProb(m3,'on the','fish',true).toFixed(3)}.`},
   {t:'mcq',q:'Which formula is add-one (Laplace) smoothing?',o:['(C(h w) + 1) / (C(h) + V)','(C(h w) + 1) / C(h)','C(h w) / (C(h) + V)','(C(h w) + V) / (C(h) + 1)'],a:0,why:'Every count gets +1, and the denominator gets +V (one extra count for each of the V possible words) so the probabilities still add up to 1.'},
   {t:'mcq',q:'Model A has perplexity 8 and model B has perplexity 30 on the same test text. Which is better?',o:['A, lower perplexity means less surprised','B, higher perplexity means more information','they are equal','it cannot be compared'],a:0,why:'Perplexity is roughly the number of equally likely words the model is choosing between. Lower is better.'},
   {t:'mcq',q:'What is the main problem of using a very large N?',o:['the model becomes too fast','most N−1 word histories were never seen in the training text, and the tables get huge','the probabilities no longer add up to 1','it cannot use the end token'],a:1,why:'The number of possible N-grams grows like V^N, so counts become sparse and most contexts are unseen.'},
   {t:'mcq',q:'Which model can connect the word “cats” with “were” in “the cats that I saw in the park were hungry”?',o:['a unigram model','a bigram model','a trigram model','none of the N-gram models up to trigram; this needs longer memory (RNN, LSTM, Transformer)'],a:3,why:'The two words are 8 positions apart, far beyond a window of 2 history words.'},
   {t:'num',q:`Bigram probability of the sentence “the cat ate the fish” (including </s>). Give your answer to 3 decimals, e.g. 0.012.`,a:p2,why:`Multiply every factor: ${ngSentence(m2,s).factors.map(f=>ngFmt(f.p)).join(' × ')} = ${p2.toFixed(4)}.`}];
}
function examData(){
  const C=NG.CORPUS,m2=ngModel(C,2),m3=ngModel(C,3),V=m2.V,a=ngTok('the dog sat on the mat'),b=ngTok('the cat sat on the fish');
  const r2=ngSentence(m2,a),r3=ngSentence(m3,a),z3=ngSentence(m3,b),z3s=ngSentence(m3,b,true);
  return[
   ['Using the bigram model, compute P(dog | the).',`${ngCount(m2,'the','dog')}/${ngHist(m2,'the')} = ${ngProb(m2,'the','dog').toFixed(3)}`],
   ['Compute the bigram probability of “the dog sat on the mat”, including the start and end tokens.',`${r2.factors.map(f=>`P(${ngPlain(f.w)}|${ngPlain(f.h)}) = ${ngFmt(f.p)}`).join(', ')}. Product = ${ngFmt(r2.prob)}.`],
   ['Compute the same probability with the trigram model. Which model gives the higher value, and why?',`Trigram product = ${ngFmt(r3.prob)}. The trigram value is ${r3.prob>r2.prob?'higher':'lower'}: with two words of history the model is more certain about the next word (for example P(sat | the dog) = ${ngProb(m3,'the dog','sat').toFixed(3)} against P(sat | dog) = ${ngProb(m2,'dog','sat').toFixed(3)}).`],
   ['What is the trigram probability of “the cat sat on the fish”? Explain the problem.',`P(fish | on the) = 0/${ngHist(m3,'on the')} = 0, so the whole product is ${ngFmt(z3.prob)}. A sentence made of known words is declared impossible because one three-word combination was never seen.`],
   [`Apply add-one smoothing (V = ${V}) to the factor P(fish | on the). What is the new value, and what happens to P(mat | on the)?`,`P(fish | on the) = (0+1)/(${ngHist(m3,'on the')}+${V}) = ${ngProb(m3,'on the','fish',true).toFixed(3)}. P(mat | on the) falls from ${ngProb(m3,'on the','mat').toFixed(3)} to ${ngProb(m3,'on the','mat',true).toFixed(3)}: probability is taken from seen words and given to unseen ones. The smoothed sentence probability is ${ngFmt(z3s.prob)}.`]];
}
function quizBuild(){
  const Q=quizData(),E=examData();
  $('#quizroot').innerHTML=`<div class="qz"><h2 style="margin:0 0 4px;font-size:22px">Test yourself</h2><div class="note" style="margin-bottom:12px">${Q.length} questions on the lesson corpus. Nothing is stored: your answers stay on this page.</div>
  ${Q.map((q,i)=>`<div class="qcard" id="q${i}"><div class="qn">Question ${i+1} of ${Q.length}</div><div class="qt">${esc(q.q)}</div>${q.t==='mcq'?q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join(''):`<input type="text" id="qa${i}" autocomplete="off" inputmode="decimal" aria-label="Your answer">`}<div class="qwhy"></div></div>`).join('')}
  <div class="pgrow"><button class="btn pri" id="qcheck">Check my answers</button><button class="btn" id="qreset">Start again</button></div><div class="qscore" id="qscore"></div>
  <div class="exam" id="exam"><h3>Exam question</h3><p style="margin:0 0 6px"><b>Corpus:</b> ${NG.CORPUS.map(esc).join(' · ')} (add <s> and </s> to every sentence)</p><ol>${E.map(([q,a])=>`<li>${esc(q)}<div class="ans">${esc(a)}</div></li>`).join('')}</ol><button class="btn" id="eshow">Show model answers</button></div></div>`;
  const num=s=>{s=String(s).trim().replace(/,/g,'.');if(/^-?\d*\.?\d+\s*\/\s*\d*\.?\d+$/.test(s)){const[a,b]=s.split('/').map(Number);return b?a/b:NaN;}return s===''?NaN:Number(s);};
  $('#qcheck').onclick=()=>{let ok=0,done=0;Q.forEach((q,i)=>{const c=$('#q'+i);let right=false,answered=false;
      if(q.t==='mcq'){const r=c.querySelector('input:checked');answered=!!r;right=answered&&+r.value===q.a;}
      else{const v=num($('#qa'+i).value);answered=!isNaN(v);right=answered&&Math.abs(v-q.a)<=Math.max(.005,q.a*.02);}
      c.classList.remove('ok','no');if(answered){c.classList.add(right?'ok':'no');done++;if(right)ok++;}
      c.querySelector('.qwhy').innerHTML=answered?(right?'<b>Correct.</b> ':'<b>Not quite.</b> ')+esc(q.why):'';});
    $('#qscore').textContent=done<Q.length?`${ok} correct so far. ${Q.length-done} question${Q.length-done===1?'':'s'} left unanswered.`:`Score: ${ok} / ${Q.length}`;};
  $('#qreset').onclick=()=>{quizBuild();};
  $('#eshow').onclick=()=>{const e=$('#exam');e.classList.toggle('show');$('#eshow').textContent=e.classList.contains('show')?'Hide model answers':'Show model answers';};
}
