/* ================= Quiz and exam question. The numeric answers are computed from the same counts as the lesson. ================= */
function quizData(){
  NG.lower=false;
  const C=NG.CORPUS,test=ngTok(NG.TEST),c=ngCourse(C,test),m1=c.m1,m2=c.m2,m3=c.m3,V=c.V,N=c.N,fm=x=>x.toFixed(4);
  return[
   {t:'mcq',q:'A bigram model predicts the next token using…',o:['no previous tokens','only the previous token','the previous two tokens','the whole sentence so far'],a:1,why:'Bigram: N = 2, so the history is N − 1 = 1 token.'},
   {t:'mcq',q:'Why do we add the start token <s> to every sentence?',o:['so the first word has a history and we can ask which words start sentences','to make the corpus longer','to mark the most important word','because the model cannot read the first word otherwise'],a:0,why:'Without <s> the first word would have no history, so P(first word) could not be a conditional probability.'},
   {t:'mcq',q:'In this course, which tokens are counted in N and in V?',o:['every word, <s> and </s>','every word and </s>, but not <s>','the words only','only the different words'],a:1,why:'The end token </s> is a token the model can predict, so it counts. <s> is only ever history and is never predicted, so it is left out.'},
   {t:'num',q:'For the lesson corpus, what is N, the number of tokens (including </s>, excluding <s>)?',a:N,why:`${m1.sents.map(s=>s.length+1).join(' + ')} = ${N}.`},
   {t:'num',q:'What is V, the number of different tokens (including </s>)?',a:V,why:`The different tokens are ${m1.words.map(ngPlain).join(', ')}: V = ${V}.`},
   {t:'num',q:'Unigram model (plain counts): what is P(Ali)? (a number, e.g. 0.25 or 1/4)',a:ngProb(m1,'','Ali'),why:`C(Ali) = ${m1.vocab.get('Ali')} and N = ${N}, so ${m1.vocab.get('Ali')}/${N} = ${fm(ngProb(m1,'','Ali'))}.`},
   {t:'num',q:'Bigram model with Laplace smoothing: what is P(like | am)?',a:ngProb(m2,'am','like',true),why:`(C(am like) + 1) / (C(am) + V) = (${ngCount(m2,'am','like')} + 1) / (${ngHist(m2,'am')} + ${V}) = ${fm(ngProb(m2,'am','like',true))}.`},
   {t:'num',q:'Bigram model with Laplace smoothing: what is P(I | <s>)?',a:ngProb(m2,'<s>','I',true),why:`C(<s> I) = ${ngCount(m2,'<s>','I')} and C(<s>) = ${ngHist(m2,'<s>')} (one per sentence), so (${ngCount(m2,'<s>','I')} + 1) / (${ngHist(m2,'<s>')} + ${V}) = ${fm(ngProb(m2,'<s>','I',true))}.`},
   {t:'mcq',q:'Which formula is Laplace (add-one) smoothing for a bigram?',o:['(C(w₁ w₂) + 1) / (C(w₁) + V)','(C(w₁ w₂) + 1) / C(w₁)','C(w₁ w₂) / (C(w₁) + V)','(C(w₁ w₂) + V) / (C(w₁) + 1)'],a:0,why:'Every count gets +1, and the denominator gets +V (one extra count for each of the V possible tokens) so the probabilities still add up to 1.'},
   {t:'num',q:'Trigram model with Laplace smoothing (one <s>): what is P(am | <s> I)?',a:ngProb(m3,'<s> I','am',true),why:`(C(<s> I am) + 1) / (C(<s> I) + V) = (${ngCount(m3,'<s> I','am')} + 1) / (${ngHist(m3,'<s> I')} + ${V}) = ${fm(ngProb(m3,'<s> I','am',true))}.`},
   {t:'mcq',q:'The history “am like” never appears in the corpus. With Laplace smoothing, what is the denominator of P(green | am like)?',o:['0','V (0 + V)','1','N'],a:1,why:'C(am like) = 0, so the denominator is 0 + V. The numerator is C + 1 = 1.'},
   {t:'mcq',q:'When does the unigram model need smoothing?',o:['always','only when a token of the test sentence never appeared in the corpus','never','only for sentences longer than 10 words'],a:1,why:'A unigram probability is 0 only for a token that was never seen. If every test token was seen, plain counts work.'},
   {t:'num',q:`Perplexity of the interpolated model for “${NG.TEST}” (λ = ${NG.LAMBDA.join(', ')}, n = ${c.n}). Give 2 decimals.`,a:c.pp,why:`P = ${ngFmt(c.p)}, n = ${c.n}, so PP = P^(−1/${c.n}) = ${fm(c.pp)}.`},
   {t:'mcq',q:'Model A has perplexity 8 and model B has perplexity 30 on the same test text. Which is better?',o:['A, lower perplexity means less surprised','B, higher perplexity means more information','they are equal','it cannot be compared'],a:0,why:'Perplexity is roughly the number of equally likely tokens the model is choosing between. Lower is better.'},
   {t:'mcq',q:'What is the main problem of using a very large N?',o:['the model becomes too fast','most N−1 token histories were never seen in the training text, and the tables get huge','the probabilities no longer add up to 1','it cannot use the end token'],a:1,why:'The number of possible N-grams grows like V^N, so counts become sparse and most contexts are unseen.'}];
}
function examData(){
  NG.lower=false;
  const C=NG.CORPUS,test=ngTok(NG.TEST),c=ngCourse(C,test),{m1,m2,m3,r1,r2,r3}=c,V=c.V,N=c.N,line=(r,sm)=>r.factors.map(f=>sm?`(${f.c}+1)/(${f.ch}+${V})`:`${f.c}/${f.ch}`).join(' × ');
  return[
   ['Calculate N and V for the corpus. State the counting rule.',`N = ${m1.sents.map(s=>s.length+1).join(' + ')} = ${N} (every word and </s>, never <s>). V = ${V}: ${m1.words.map(ngPlain).join(', ')}.`],
   [`Unigram model: compute P(${test.join(' ')} </s>). Is smoothing needed? Why?`,`${line(r1,false)} = ${ngFmt(r1.prob)}. No smoothing is needed: every test token appears in the corpus, so no probability is 0.`],
   ['Bigram model with Laplace smoothing: compute the probability of the test sentence, including </s>.',`${line(r2,true)} = ${ngFmt(r2.prob)}.`],
   ['Trigram model with Laplace smoothing (one <s>, factors start from the second word): compute the probability. Why is the denominator sometimes just V?',`${line(r3,true)} = ${ngFmt(r3.prob)}. A history such as “am like” never occurred, so C(history) = 0 and the denominator is 0 + V = ${V}.`],
   [`Linear interpolation with λ₁ = ${c.lam[0]}, λ₂ = ${c.lam[1]}, λ₃ = ${c.lam[2]}: compute the mixed probability.`,`(${c.lam[0]})(${ngFmt(r1.prob)}) + (${c.lam[1]})(${ngFmt(r2.prob)}) + (${c.lam[2]})(${ngFmt(r3.prob)}) = ${ngFmt(c.lam[0]*r1.prob)} + ${ngFmt(c.lam[1]*r2.prob)} + ${ngFmt(c.lam[2]*r3.prob)} = ${ngFmt(c.p)}.`],
   [`Compute the perplexity. Here n = ${c.n}: five words plus the end tag.`,`PP = P^(−1/n) = (${ngFmt(c.p)})^(−1/${c.n}) = ${c.pp.toFixed(4)}.`]];
}
function quizBuild(){
  const Q=quizData(),E=examData();
  $('#quizroot').innerHTML=`<div class="qz"><h2 style="margin:0 0 4px;font-size:22px">Test yourself</h2><div class="note" style="margin-bottom:12px">${Q.length} questions on the lesson corpus. Nothing is stored: your answers stay on this page.</div>
  ${Q.map((q,i)=>`<div class="qcard" id="q${i}"><div class="qn">Question ${i+1} of ${Q.length}</div><div class="qt">${esc(q.q)}</div>${q.t==='mcq'?q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> <span>${esc(o)}</span></label>`).join(''):`<input type="text" id="qa${i}" autocomplete="off" inputmode="decimal" aria-label="Your answer">`}<div class="qwhy"></div></div>`).join('')}
  <div class="pgrow"><button class="btn pri" id="qcheck">Check my answers</button><button class="btn" id="qreset">Start again</button></div><div class="qscore" id="qscore"></div>
  <div class="exam" id="exam"><h3>Exam question</h3><p style="margin:0 0 6px"><b>Corpus:</b> ${NG.CORPUS.map(esc).join(' · ')} (add <s> and </s> to every sentence). <b>Test sentence:</b> ${esc(NG.TEST)}. Use Laplace smoothing for the bigram and trigram.</p><ol>${E.map(([q,a])=>`<li>${esc(q)}<div class="ans">${esc(a)}</div></li>`).join('')}</ol><button class="btn" id="eshow">Show model answers</button></div></div>`;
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
