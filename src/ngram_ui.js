/* ================= page controls ================= */
const S={i:0,cfg:{Corpus:NG.CORPUS.length+' short sentences ('+NG.CORPUS.map(l=>'“'+l+'”').join(', ')+')','Special tokens':'<s> start, </s> end',Models:'unigram, bigram, trigram','Vocabulary V':String(ngModel(NG.CORPUS,1).V),Smoothing:'none, then add-one'}};
const steps=buildSteps();let tab='step',playTimer=null;
/* the export dialogs use the words of the other labs; say what this lab means */
PH_NAMES.S='Intro';PH_NAMES.F='Lesson';
function paint(){
  const s=steps[S.i];
  $('#kick').innerHTML=`Step <b>${S.i+1}</b> of ${steps.length} · ${s.ph==='S'?'Intro':'Lesson'}`;
  $('#title').textContent=s.title;$('#path').textContent=s.path;
  $('#learn').innerHTML=conceptBlock(s.lr);
  $('#what').innerHTML=s.what.map(w=>`<li>${rt(w)}</li>`).join('');
  $('#say').innerHTML=rt(s.say||'');
  $('#res').innerHTML=s.res.map(r=>K(r,true)).join('');
  $('#svg').innerHTML=s.svg;
  $('#slider').max=steps.length-1;$('#slider').value=S.i;$('#cnt').textContent=`${S.i+1} / ${steps.length}`;
  $('#prev').disabled=S.i===0;$('#next').disabled=S.i===steps.length-1;
}
function go(i){S.i=Math.max(0,Math.min(steps.length-1,i));paint();}
function stopPlay(){if(playTimer){clearInterval(playTimer);playTimer=null;$('#play').textContent='▶ Play';}}
function setTab(t){tab=t;stopPlay();
  document.querySelectorAll('#tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  for(const id of ['step','play','quiz'])$('#p-'+id).classList.toggle('hide',id!==t);
  if(t==='play'&&!$('#playroot').firstChild)pgBuild();
  if(t==='quiz'&&!$('#quizroot').firstChild)quizBuild();}
function init(){
  /* the PowerPoint dialog is shared: rename its step groups (before the button is created) */
  const _op=openPptx;openPptx=function(){_op();const lab=(id,t)=>{const l=document.querySelector('#'+id);if(l&&l.parentElement)l.parentElement.lastChild.textContent=' '+t;};
    const n=ph=>steps.filter(s=>s.ph===ph).length;lab('px-s',`Intro (${n('S')})`);lab('px-f',`Lesson steps (${n('F')})`);
    for(const id of ['px-b','px-u']){const l=document.querySelector('#'+id);if(l&&l.parentElement)l.parentElement.style.display='none';}};
  initConcepts();
  document.querySelectorAll('#tabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
  $('#prev').onclick=()=>{stopPlay();go(S.i-1);};$('#next').onclick=()=>{stopPlay();go(S.i+1);};
  $('#slider').oninput=e=>{stopPlay();go(+e.target.value);};
  $('#play').onclick=()=>{if(playTimer){stopPlay();return;}if(S.i>=steps.length-1)go(0);$('#play').textContent='⏸ Pause';playTimer=setInterval(()=>{if(S.i>=steps.length-1){stopPlay();return;}go(S.i+1);},6000);};
  document.addEventListener('keydown',e=>{if(tab!=='step'||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'){stopPlay();go(S.i+1);}if(e.key==='ArrowLeft'){stopPlay();go(S.i-1);}});
  paint();
}
init();
