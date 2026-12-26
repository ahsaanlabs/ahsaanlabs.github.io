/* ================= page controls ================= */
const S={i:0,cfg:{Corpus:NG.CORPUS.length+' short sentences ('+NG.CORPUS.map((l,i)=>'S'+(i+1)+': “'+l+'”').join(', ')+')','Test sentence':'“'+NG.TEST+'”','Counting rule':'N and V include </s> and exclude <s>',Models:'unigram, bigram, trigram',Smoothing:'Laplace (add-one) for bigram and trigram; the unigram only if a word is unseen','Mixing weights':'λ₁ = '+NG.LAMBDA[0]+', λ₂ = '+NG.LAMBDA[1]+', λ₃ = '+NG.LAMBDA[2]}};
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
  ngTrim();
  $('#slider').max=steps.length-1;$('#slider').value=S.i;$('#cnt').textContent=`${S.i+1} / ${steps.length}`;
  $('#prev').disabled=S.i===0;$('#next').disabled=S.i===steps.length-1;
  $('#cnt2').textContent=`${S.i+1} / ${steps.length}`;$('#fabn').textContent=S.i+1;$('#bar').style.width=((S.i+1)/steps.length*100)+'%';$('#prev2').disabled=S.i===0;$('#next2').disabled=S.i===steps.length-1;
}
function go(i){S.i=Math.max(0,Math.min(steps.length-1,i));paint();}
function stopPlay(){if(playTimer){clearInterval(playTimer);playTimer=null;$('#play').textContent='▶ Play';}}
function setTab(t){tab=t;stopPlay();
  document.querySelectorAll('#tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  for(const id of ['step','play','quiz'])$('#p-'+id).classList.toggle('hide',id!==t);
  syncPanel();
  if(t==='play'&&!$('#playroot').firstChild)pgBuild();
  if(t==='quiz'&&!$('#quizroot').firstChild)quizBuild();}
function init(){
  /* the PowerPoint dialog is shared: rename its step groups (before the button is created) */
  const _op=openPptx;openPptx=function(){_op();const lab=(id,t)=>{const l=document.querySelector('#'+id);if(l&&l.parentElement)l.parentElement.lastChild.textContent=' '+t;};
    const n=ph=>steps.filter(s=>s.ph===ph).length;lab('px-s',`Intro (${n('S')})`);lab('px-f',`Lesson steps (${n('F')})`);
    for(const id of ['px-b','px-u']){const l=document.querySelector('#'+id);if(l&&l.parentElement)l.parentElement.style.display='none';}};
  initConcepts();
  document.body.appendChild(panel);$('#fmin').onclick=closePanel;placeFab();
  $('#prev2').onclick=()=>{stopPlay();go(S.i-1);};$('#next2').onclick=()=>{stopPlay();go(S.i+1);};
  document.querySelectorAll('#tabs .tab').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
  $('#prev').onclick=()=>{stopPlay();go(S.i-1);};$('#next').onclick=()=>{stopPlay();go(S.i+1);};
  $('#slider').oninput=e=>{stopPlay();go(+e.target.value);};
  $('#play').onclick=()=>{if(playTimer){stopPlay();return;}if(S.i>=steps.length-1)go(0);$('#play').textContent='⏸ Pause';playTimer=setInterval(()=>{if(S.i>=steps.length-1){stopPlay();return;}go(S.i+1);},6000);};
  document.addEventListener('keydown',e=>{if(tab!=='step'||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'){stopPlay();go(S.i+1);}if(e.key==='ArrowLeft'){stopPlay();go(S.i-1);}});
  paint();
  if(innerWidth<700){panelOpen=false;syncPanel();}else openPanel();
}
init();

/* cut the empty space under the picture so the numbers and the explanation come up on the same screen */
function ngTrim(){const sv=$('#svg');if(!sv)return;sv.setAttribute('viewBox','0 0 960 430');
  try{const b=sv.getBBox();const h=Math.max(150,Math.min(430,Math.ceil(b.y+b.height+14)));sv.setAttribute('viewBox','0 0 960 '+h);}catch(e){}
  /* tall picture: numbers go beside it; short picture: numbers go under it, so neither column is left empty */
  const ps=$('#p-step');if(ps){ps.classList.remove('tall');const g=q=>(ps.querySelector(q)||{}).offsetHeight||0,st=g('.ng-stage'),m=g('.ng-math'),t=g('.ng-text');ps.classList.toggle('tall',Math.abs(st-(m+t))<Math.abs((st+m)-t));}}
