/* ================= Playground: the learner's own text. It stays in the browser and is never sent anywhere. ================= */
const PG={text:NG.CORPUS.join('\n'),n:2,smooth:true,hist:'I am',sent:NG.TEST,mode:'greedy',seed:1,run:0,ic:false,lam:[...NG.LAMBDA]};
const pgSeg=(id,items,cur)=>`<div class="seg2" id="${id}">${items.map(([v,l])=>`<button data-v="${v}" class="${String(v)===String(cur)?'on':''}">${l}</button>`).join('')}</div>`;
function pgBuild(){
  $('#playroot').innerHTML=`<div class="pg"><div>
    <div class="pgcard"><h3>1 · Your text</h3><div class="note" style="margin-bottom:6px">One sentence per line. Punctuation is ignored. Capital letters make different words unless you tick the box. Your text stays in your browser.</div>
      <textarea id="pg-text" spellcheck="false" maxlength="${NG.MAXCHARS}" aria-label="Your text, one sentence per line"></textarea>
      <div class="pgrow"><span class="lbl">N</span>${pgSeg('pg-n',[[1,'1 · unigram'],[2,'2 · bigram'],[3,'3 · trigram']],PG.n)}<span class="lbl">Smoothing</span>${pgSeg('pg-s',[[0,'none'],[1,'add-one']],PG.smooth?1:0)}<button class="btn" id="pg-reset">Reset example</button><label class="chk"><input type="checkbox" id="pg-ic"> Ignore capital letters</label></div>
      <div class="pgstat" id="pg-info"></div></div>
    <div class="pgcard"><h3>2 · Counts</h3><div id="pg-counts"></div></div>
  </div><div>
    <div class="pgcard"><h3>3 · What comes next?</h3><div class="pgrow"><span class="lbl">After the words</span><input type="text" id="pg-hist" maxlength="80" autocomplete="off" aria-label="History words"></div><div id="pg-next"></div></div>
    <div class="pgcard"><h3>4 · Probability and perplexity of a sentence</h3><div class="pgrow"><input type="text" id="pg-sent" maxlength="200" autocomplete="off" aria-label="Sentence to score"></div><div id="pg-sentout"></div></div>
    <div class="pgcard"><h3>5 · Interpolation and perplexity (course method)</h3><div class="note" style="margin-bottom:6px">Unigram, bigram and trigram (one start token, Laplace) mixed with your weights. N and V count the end token and not the start token.</div><div class="pgrow"><span class="lbl">Weights λ₁ λ₂ λ₃</span><input type="number" id="pg-l0" min="0" max="1" step="0.1" aria-label="Weight of the unigram"><input type="number" id="pg-l1" min="0" max="1" step="0.1" aria-label="Weight of the bigram"><input type="number" id="pg-l2" min="0" max="1" step="0.1" aria-label="Weight of the trigram"></div><div id="pg-int"></div></div>
    <div class="pgcard"><h3>6 · Write new text</h3><div class="pgrow"><span class="lbl">Choose</span>${pgSeg('pg-m',[['greedy','most likely word'],['random','random by probability']],PG.mode)}<span class="lbl" id="pg-sl">Seed</span><input type="number" id="pg-seed" min="1" max="9999" value="${PG.seed}"><button class="btn pri" id="pg-go">Write a sentence</button></div><div id="pg-gen"></div></div>
  </div></div>`;
  $('#pg-text').value=PG.text;$('#pg-hist').value=PG.hist;$('#pg-sent').value=PG.sent;
  [0,1,2].forEach(i=>{$('#pg-l'+i).value=PG.lam[i];$('#pg-l'+i).oninput=e=>{PG.lam[i]=Math.max(0,Math.min(1,+e.target.value||0));pgRefresh();};});
  $('#pg-ic').onchange=e=>{PG.ic=e.target.checked;pgRefresh();};
  $('#pg-text').oninput=e=>{PG.text=e.target.value;pgRefresh();};
  $('#pg-hist').oninput=e=>{PG.hist=e.target.value;pgRefresh();};$('#pg-sent').oninput=e=>{PG.sent=e.target.value;pgRefresh();};
  const seg=(id,fn)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;fn(b.dataset.v);$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));pgRefresh();};
  seg('#pg-n',v=>{PG.n=+v;});seg('#pg-s',v=>{PG.smooth=v==='1';});seg('#pg-m',v=>{PG.mode=v;});
  $('#pg-reset').onclick=()=>{PG.text=NG.CORPUS.join('\n');PG.hist='I am';PG.sent=NG.TEST;$('#pg-text').value=PG.text;$('#pg-hist').value=PG.hist;$('#pg-sent').value=PG.sent;pgRefresh();};
  $('#pg-go').onclick=()=>{PG.seed=Math.max(1,Math.min(9999,+$('#pg-seed').value||1));PG.run++;pgGen();};
  pgRefresh();
}
const pgM=()=>{NG.lower=PG.ic;return ngModel(PG.text.split('\n').slice(0,NG.MAXLINES),PG.n);};
/* the last N-1 words the learner typed, padded with start tokens in front */
function pgHistory(m){const w=ngTok(PG.hist),need=m.n-1;if(!need)return{h:'',shown:'(nothing: a unigram model has no history)'};
  const used=w.slice(-need),h=[...Array(need-used.length).fill(NG.START),...used];return{h:h.join(' '),shown:ngPlain(h.join(' '))};}
function pgCounts(m){
  if(!m.lines)return'<div class="warn">Type at least one sentence.</div>';
  const tot=[...m.vocab.entries()].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));
  if(m.n===1){const mx=tot[0][1];return`<div class="ngbars">${tot.slice(0,16).map(([w,c],i)=>`<div class="${i===0?'top':''}"><span>${esc(ngPlain(w))}</span><span><i style="width:${c/mx*100}%"></i></span><small>${c} / ${m.total} = ${trimZ((c/m.total).toFixed(3))}</small></div>`).join('')}</div>${tot.length>16?`<div class="note">Showing the 16 most frequent of ${tot.length} tokens.</div>`:''}`;}
  if(m.n===2){const hs=[...m.hist.entries()].sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]),cs=tot.slice(0,12).map(x=>x[0]);let mx=1;m.next.forEach(v=>v.forEach(c=>mx=Math.max(mx,c)));
    return`<div class="scrollx"><table class="tbl"><tr><th></th>${cs.map(w=>`<th>${esc(ngPlain(w))}</th>`).join('')}<th style="color:#7C3AED">total</th></tr>${hs.map(h=>`<tr><th class="rl">${esc(ngPlain(h))}</th>${cs.map(w=>{const c=ngCount(m,h,w);return`<td class="${c?'v':''}"${c?` style="background:rgba(13,148,136,${(.14+.66*c/mx).toFixed(2)});color:${c/mx>.55?'#fff':'#134E4A'}"`:''}>${c||'·'}</td>`;}).join('')}<td class="tot">${ngHist(m,h)}</td></tr>`).join('')}</table></div><div class="note">Row = previous word, column = next word.${m.hist.size>14||tot.length>12?' The most frequent rows and columns are shown.':''}</div>`;}
  const hs=[...m.hist.entries()].sort((a,b)=>b[1]-a[1]).slice(0,24).map(x=>x[0]);
  return`<div class="scrollx">${hs.map(h=>`<div class="gl" style="margin:4px 0"><span class="h">${esc(ngPlain(h))}</span><b>→</b>${[...m.next.get(h).entries()].sort((a,b)=>b[1]-a[1]).map(([w,c])=>`<span>${esc(ngPlain(w))} ×${c}</span>`).join('')}</div>`).join('')}</div><div class="note">${m.hist.size} different histories were seen${m.hist.size>24?' (the 24 most frequent are shown)':''}.</div>`;}
function pgNext(m){
  if(!m.lines)return'';const{h,shown}=pgHistory(m),d=ngDist(m,h,PG.smooth),ch=ngHist(m,h);
  if(!ch&&!PG.smooth)return`<div class="warn">The history “${esc(shown)}” never appeared, so a model with no smoothing has nothing to say. Try add-one smoothing or other words.</div>`;
  const top=d.slice(0,8),mx=top[0].p||1,t=top[0];
  return`<div class="note" style="margin-bottom:6px">History used: <b>${esc(shown)}</b> · seen ${ch} time${ch===1?'':'s'}</div><div class="ngbars">${top.map((x,i)=>`<div class="${i===0?'top':''}"><span>${esc(ngPlain(x.w))}</span><span><i style="width:${x.p/mx*100}%"></i></span><small>${PG.smooth?`(${x.c}+1)/(${ch}+${m.V})`:`${x.c}/${ch}`} = ${trimZ(x.p.toFixed(3))}</small></div>`).join('')}</div>${d.length>8?`<div class="note">Top 8 of ${d.length} possible words. All probabilities add up to 1.</div>`:''}
  <div class="note" style="margin-top:6px">${K(`P(${txw(t.w)}${m.n>1?String.raw`\mid ${txh(h)}`:''})=${PG.smooth?frac(`${t.c}+1`,`${ch}+${m.V}`):frac(t.c,ch)}=${ngTex(t.p)}`)}</div>`;}
function pgSent(m){
  const w=ngTok(PG.sent);if(!w.length||!m.lines)return'<div class="note">Type a sentence above.</div>';
  const r=ngSentence(m,w,PG.smooth);
  return`<div class="scrollx"><table class="fac"><tr><th>token | history</th><th>${PG.smooth?'(count+1) / (history+V)':'count / history'}</th><th>probability</th></tr>${r.factors.map(f=>`<tr class="${f.p===0?'z':''}"><td>${esc(ngPlain(f.w))}${m.n>1?' | '+esc(ngPlain(f.h)):''}</td><td>${PG.smooth?`(${f.c}+1) / (${f.ch}+${m.V})`:`${f.c} / ${f.ch||'?'}`}</td><td>${ngFmt(f.p)}</td></tr>`).join('')}</table></div>
  <div class="pgrow"><span>Sentence probability <span class="big">${ngFmt(r.prob)}</span></span><span>Perplexity <span class="big">${isFinite(r.ppl)?trimZ(r.ppl.toFixed(2)):'∞'}</span></span></div>
  ${r.prob===0?'<div class="warn">A factor is 0, so the whole sentence is impossible for this model. Switch on add-one smoothing to see the difference.</div>':''}`;}
function pgGen(){
  const m=pgM();if(!m.lines){$('#pg-gen').innerHTML='<div class="warn">Type at least one sentence.</div>';return;}
  const rnd=mulberry(PG.seed*1000+PG.run),g=ngGenerate(m,PG.mode,rnd,PG.smooth,15);
  $('#pg-gen').innerHTML=`<div class="gen ${g.stop?'bad':''}">${g.words.length?esc(g.words.join(' ')):'(empty sentence)'}${g.stop?' …':''}</div>${g.stop?`<div class="warn">${esc(g.stop)}.</div>`:''}<div class="scrollx"><table class="fac"><tr><th>history</th><th>chosen</th><th>probability</th></tr>${g.steps.map(s=>`<tr><td>${esc(ngPlain(s.h)||'(none)')}</td><td>${esc(ngPlain(s.w))}</td><td>${trimZ(s.p.toFixed(3))}</td></tr>`).join('')}</table></div>${PG.mode==='random'?'<div class="note">Random mode: change the seed or press the button again for a different sentence.</div>':''}`;}
function pgRefresh(){
  const m=pgM(),raw=PG.text.split('\n').length,over=raw>NG.MAXLINES;
  $('#pg-info').innerHTML=m.lines?`${m.lines} sentence${m.lines===1?'':'s'} · ${m.total} tokens · vocabulary V = ${m.V} (including the end token)${over?` · only the first ${NG.MAXLINES} lines are used`:''}`:'No sentences yet.';
  $('#pg-int').innerHTML=pgInterp();$('#pg-counts').innerHTML=pgCounts(m);$('#pg-next').innerHTML=pgNext(m);$('#pg-sentout').innerHTML=pgSent(m);
  $('#pg-sl').style.display=$('#pg-seed').style.display=PG.mode==='random'?'':'none';pgGen();}

function pgInterp(){
  const words=ngTok(PG.sent),lines=PG.text.split('\n').slice(0,NG.MAXLINES);
  if(!words.length||!ngModel(lines,1).lines)return'<div class="note">Type a sentence in box 4.</div>';
  const c=ngCourse(lines,words,PG.lam),sum=PG.lam.reduce((a,b)=>a+b,0);
  return`<div class="scrollx"><table class="fac"><tr><th>model</th><th>probability of the sentence</th><th>weight</th><th>weight × probability</th></tr>
    ${[['Unigram'+(c.uniSmooth?' (add-one, a word was unseen)':' (plain counts)'),c.r1.prob,PG.lam[0]],['Bigram (add-one)',c.r2.prob,PG.lam[1]],['Trigram (add-one, one &lt;s&gt;)',c.r3.prob,PG.lam[2]]].map(([n,p,l])=>`<tr><td>${n}</td><td>${ngFmt(p)}</td><td>${l}</td><td>${ngFmt(p*l)}</td></tr>`).join('')}</table></div>
    <div class="pgrow"><span>Mixed probability <span class="big">${ngFmt(c.p)}</span></span><span>Perplexity (n = ${c.n}) <span class="big">${isFinite(c.pp)?trimZ(c.pp.toFixed(4)):'∞'}</span></span></div>
    <div class="note">N = ${c.N} · V = ${c.V}.${Math.abs(sum-1)>1e-9?' <span class="warn">The weights add up to '+trimZ(sum.toFixed(2))+', they should add up to 1.</span>':''}</div>`;}
