/* The Learning Universe (home page): disciplines orbit the logo. All data comes from labs-data.js. */
(function(){
var D=window.AL_DOMAINS||[],L=window.AL_LABS||[],NS='http://www.w3.org/2000/svg';
var hub=document.getElementById('hub');if(!hub||!D.length)return;
var stage=document.getElementById('hubStage'),svg=document.getElementById('hubSvg'),tip=document.getElementById('hubTip'),info=document.getElementById('hubInfo'),mob=document.getElementById('hubM');
var rings=document.getElementById('hubRings'),lines=document.getElementById('hubLines'),nodes=document.getElementById('hubNodes');
var CX=700,CY=425,TILT=-20*Math.PI/180,R=54,RX=600,RY=290,PERIOD=140,CORE=200,FEATURED=4;
var ICON={
 ai:'<path d="M0 -14 L-11 0 M0 -14 L11 0 M-11 0 L-16 13 M-11 0 L-6 13 M11 0 L6 13" stroke-width="1.3" stroke-opacity=".6"/><path d="M0 -14 L11 0 L6 13" stroke-width="2.2"/><circle class="f" cx="0" cy="-14" r="3.4"/><circle cx="-11" cy="0" r="2.8"/><circle class="f" cx="11" cy="0" r="3"/><circle cx="-16" cy="13" r="2.4"/><circle cx="-6" cy="13" r="2.4"/><circle class="f" cx="6" cy="13" r="3"/>',
 ml:'<circle class="f" cx="-11" cy="-9" r="2.6"/><circle class="f" cx="-5" cy="-14" r="2.6"/><circle class="f" cx="-14" cy="-1" r="2.6"/><circle cx="9" cy="8" r="2.6"/><circle cx="14" cy="1" r="2.6"/><circle cx="3" cy="13" r="2.6"/><path d="M-15 14 L15 -14" stroke-dasharray="3 3"/>',
 dl:'<path d="M-14 -8 L0 -12 M-14 -8 L0 0 M-14 -8 L0 12 M-14 8 L0 -12 M-14 8 L0 0 M-14 8 L0 12 M0 -12 L14 0 M0 0 L14 0 M0 12 L14 0" stroke-width="1.2" stroke-opacity=".7"/><circle class="f" cx="-14" cy="-8" r="3.2"/><circle class="f" cx="-14" cy="8" r="3.2"/><circle class="f" cx="0" cy="-12" r="3.2"/><circle class="f" cx="0" cy="0" r="3.2"/><circle class="f" cx="0" cy="12" r="3.2"/><circle class="f" cx="14" cy="0" r="3.2"/>',
 nlp:'<path d="M-16 -13 H16 a3 3 0 0 1 3 3 V4 a3 3 0 0 1 -3 3 H-2 L-10 15 V7 H-16 a3 3 0 0 1 -3 -3 V-10 a3 3 0 0 1 3 -3 Z"/><path d="M-11 -6 H-3 M1 -6 H11 M-11 0 H5" stroke-width="1.6"/>',
 gen:'<path d="M-3 -17 C-1 -7 3 -3 13 -1 C3 1 -1 5 -3 15 C-5 5 -9 1 -19 -1 C-9 -3 -5 -7 -3 -17 Z"/><path d="M12 -16 C12.6 -13 14 -11.6 17 -11 C14 -10.4 12.6 -9 12 -6 C11.4 -9 10 -10.4 7 -11 C10 -11.6 11.4 -13 12 -16 Z" class="f"/><circle class="f" cx="11" cy="12" r="1.8"/>',
 math:'<path d="M5 -16 C0 -19 -3 -15 -3 -8 V8 C-3 15 -6 19 -11 16"/><path d="M-16 4 Q-9 -6 -2 4 T14 4" stroke-width="1.5" stroke-opacity=".7"/><path d="M8 -4 L16 -4 M12 -8 V0" stroke-width="1.5"/>'
};
var FALLBACK='<circle cx="0" cy="0" r="13"/><circle class="f" cx="0" cy="0" r="3.4"/><ellipse cx="0" cy="0" rx="18" ry="6" stroke-opacity=".7"/>';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce)svg.querySelectorAll('animateMotion').forEach(function(a){a.parentNode.removeChild(a)});
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function stats(id){var a=L.filter(function(l){return l.d===id});return{live:a.filter(function(l){return l.s==='live'}),soon:a.filter(function(l){return l.s==='soon'})}}
function shortName(n){return n.replace('Natural Language Processing','Language & Text').replace('Generative AI & LLMs','Generative AI')}
function panelHTML(d){var st=stats(d.id);
  var feat=st.live.slice().sort(function(a,b){return(b.f?1:0)-(a.f?1:0)}).slice(0,FEATURED);
  var more=st.live.length-feat.length;
  return'<span class="k">'+(st.live.length?'Featured labs':'Category')+'</span><h3>'+esc(d.name)+'</h3>'
   +'<p>'+esc(d.blurb)+'</p>'+(feat.length?'<div class="chips">'+feat.map(function(l){return'<a href="'+esc(l.href)+'">'+esc(l.t)+'</a>'}).join('')+'</div>':'')
   +'<a class="go" href="labs.html?d='+d.id+'">All '+esc(shortName(d.name))+' labs'+(more>0?' (+'+more+')':'')+' →</a>'
   +(st.soon.length?'<p>'+st.soon.length+' more coming soon.</p>':'')}
/* planets: one shared orbit and one speed, so they keep their spacing and never overlap */
var P=[];
[0.78,0.89,1].forEach(function(f,k){el('ellipse',{cx:CX,cy:CY,rx:(RX*f).toFixed(0),ry:(RY*f).toFixed(0),transform:'rotate('+(TILT*180/Math.PI)+' '+CX+' '+CY+')','class':'rg'+(k===2?' main':'')},rings)});
D.forEach(function(d,i){
  var st=stats(d.id);
  var ln=el('line',{x1:CX,y1:CY,x2:CX,y2:CY,'class':'ln'},lines);
  var a=el('a',{href:'labs.html?d='+d.id,'class':'nd','aria-label':d.name+', '+st.live.length+' labs live, '+st.soon.length+' coming soon'},nodes);
  el('circle',{r:R+4,'class':'ring'},a);
  var ic=el('g',{'class':'ic',transform:'scale(1.7)'},a);ic.innerHTML=ICON[d.id]||FALLBACK;
  var lb=el('text',{'class':'lb',y:R+32},a);lb.textContent=shortName(d.name);
  var ct=el('text',{'class':'ct',y:R+52},a);ct.textContent=st.live.length?st.live.length+(st.live.length===1?' lab':' labs'):'Coming soon';
  var p={d:d,a:a,ln:ln,i:i,ang:(-90+i*360/D.length)*Math.PI/180,x:0,y:0};P.push(p);
  ['mouseenter','focus'].forEach(function(ev){a.addEventListener(ev,function(){show(p)})});
  a.addEventListener('pointerdown',function(e){hub._touch=e.pointerType==='touch'});
  a.addEventListener('click',function(e){if(hub._touch&&hub._cur!==p){e.preventDefault();show(p)}hub._touch=false});
  a.addEventListener('keydown',function(e){
    if(e.key==='Tab'&&!e.shiftKey&&!tip.hidden){var f=tip.querySelector('a');if(f){e.preventDefault();f.focus()}}
    else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();P[(p.i+1)%P.length].a.focus()}
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();P[(p.i+P.length-1)%P.length].a.focus()}
    else if(e.key==='Escape'){reset();a.blur()}});
});
tip.addEventListener('keydown',function(e){
  if(e.key==='Escape'){var c=hub._cur;reset();if(c)c.a.focus()}
  if(e.key==='Tab'&&e.shiftKey&&e.target===tip.querySelector('a')&&hub._cur){e.preventDefault();hub._cur.a.focus()}});
function place(p){var lx=RX*Math.cos(p.ang),ly=RY*Math.sin(p.ang);p.x=CX+lx*Math.cos(TILT)-ly*Math.sin(TILT);p.y=CY+lx*Math.sin(TILT)+ly*Math.cos(TILT);
  p.a.setAttribute('transform','translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+')');
  p.ln.setAttribute('x2',p.x.toFixed(1));p.ln.setAttribute('y2',p.y.toFixed(1))}
P.forEach(place);
var rate=1,target=1,last=0,dots=[];
var dg=el('g',{id:'hubDots'},svg);svg.insertBefore(dg,document.getElementById('hubNodes').nextSibling);
for(var di=0;di<4;di++)dots.push(el('circle',{r:3.6,'class':'dot',opacity:0},dg));
function tick(t){
  var dt=last?Math.min(.05,(t-last)/1000):0;last=t;
  rate+=(target-rate)*Math.min(1,dt*4); /* eases to a stop and back, never jumps */
  if(!reduce&&rate>.003){P.forEach(function(p){p.ang+=dt*rate*2*Math.PI/PERIOD;place(p)})}
  var cur=hub._cur;
  for(var k=0;k<dots.length;k++){var d=dots[k];
    if(cur&&!reduce){var u=((t/3200)+k/dots.length)%1,sx=CX+(cur.x-CX)*.2,sy=CY+(cur.y-CY)*.2,ex=cur.x-(cur.x-CX)*.12,ey=cur.y-(cur.y-CY)*.12;
      d.setAttribute('cx',(sx+(ex-sx)*u).toFixed(1));d.setAttribute('cy',(sy+(ey-sy)*u).toFixed(1));d.setAttribute('opacity',(Math.sin(u*Math.PI)).toFixed(2))}
    else d.setAttribute('opacity',cur?.9:0)}
  requestAnimationFrame(tick)}
requestAnimationFrame(tick);
/* panel: choose the free spot next to the planet that avoids the logo, other planets and the sticky navbar */
function rel(node,hr){var q=node.getBoundingClientRect();return{l:q.left-hr.left,r:q.right-hr.left,t:q.top-hr.top,b:q.bottom-hr.top}}
function ov(a,b){var w=Math.min(a.r,b.r)-Math.max(a.l,b.l),h=Math.min(a.b,b.b)-Math.max(a.t,b.t);return w>0&&h>0?w*h:0}
function placeTip(p){
  var hr=stage.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,g=8;
  var minL=12-hr.left,maxR=innerWidth-12-hr.left,top0=Math.max(0,92-hr.top),bot0=Math.min(hr.height,innerHeight-14-hr.top);
  var self=rel(p.a,hr),obs=[],cr=rel(svg.querySelector('.core-bg'),hr);
  obs.push({l:cr.l-8,r:cr.r+8,t:cr.t-8,b:cr.b+8,wt:16});
  [hub.querySelector('.hub-head'),info].forEach(function(e){if(e){var o=rel(e,hr);obs.push({l:o.l-6,r:o.r+6,t:o.t-6,b:o.b+6,wt:8})}});
  P.forEach(function(q){if(q!==p){var o=rel(q.a,hr);obs.push({l:o.l-6,r:o.r+6,t:o.t-6,b:o.b+6,wt:14})}});
  var cx=(self.l+self.r)/2,cy=(self.t+self.b)/2,cand=[];
  [-1,-.9,-.8,-.7,-.6,-.5,-.4,-.3,-.2,-.1,0].forEach(function(k){cand.push([self.r+g,cy+k*h],[self.l-g-w,cy+k*h])});
  [-.5,-.25,0,.25,.5].forEach(function(k){cand.push([cx-w/2+k*w,self.b+g],[cx-w/2+k*w,self.t-g-h])});
  var best=null;
  cand.forEach(function(q){
    var l=Math.max(minL,Math.min(maxR-w,q[0])),t=Math.max(top0,Math.min(bot0-h,q[1]));
    var rc={l:l,r:l+w,t:t,b:t+h},dx=l+w/2-cx,dy=t+h/2-cy,sc=Math.abs(l-q[0])*h*2+Math.abs(t-q[1])*w*2+ov(rc,self)*8+Math.sqrt(dx*dx+dy*dy)*25;
    obs.forEach(function(o){sc+=ov(rc,o)*o.wt});
    if(!best||sc<best.sc)best={sc:sc,l:l,t:t}});
  tip.style.left=best.l+'px';tip.style.top=best.t+'px';
  var tr={l:best.l,r:best.l+w,t:best.t,b:best.t+h}; /* a planet that still sits under the panel fades out instead of showing through */
  P.forEach(function(q){q.a.classList.toggle('cov',q!==p&&ov(tr,rel(q.a,hr))>0)})}
function show(p){
  hub._cur=p;hub.classList.add('hv');target=0;rate=0; /* pause at once, resume by easing */
  P.forEach(function(q){var on=q===p;q.a.classList.toggle('on',on);q.ln.classList.toggle('on',on)});
  tip.innerHTML=panelHTML(p.d);tip.hidden=false;placeTip(p)}
function reset(){
  hub._cur=null;hub.classList.remove('hv');target=1;tip.hidden=true;
  P.forEach(function(q){q.a.classList.remove('on','cov');q.ln.classList.remove('on')});
  var live=L.filter(function(l){return l.s==='live'}).length;
  info.innerHTML='<p>Hover a planet to see its featured labs. Click to open the whole category.</p><a class="go" href="labs.html">Browse all labs →</a>'}
hub.addEventListener('mouseleave',reset);
/* release the pause as soon as the pointer is away from the active planet and its panel (also after scrolling) */
var relT=0,lastPt=null;
function overActive(x,y){var e=document.elementFromPoint(x,y);return !!(e&&(e.closest&&(e.closest('.nd')||e.closest('.hub-tip'))))}
function arm(){if(!hub._cur||relT)return;relT=setTimeout(function(){relT=0;if(hub._cur&&lastPt&&!overActive(lastPt[0],lastPt[1])&&!hub.contains(document.activeElement&&document.activeElement.matches&&document.activeElement.matches(':focus-visible')?document.activeElement:null))reset()},220)}
document.addEventListener('mousemove',function(e){lastPt=[e.clientX,e.clientY];if(hub._cur){if(overActive(e.clientX,e.clientY)){clearTimeout(relT);relT=0}else arm()}},{passive:true});
window.addEventListener('scroll',function(){if(hub._cur&&lastPt)arm()},{passive:true});
hub.addEventListener('focusout',function(e){if(!hub.contains(e.relatedTarget))reset()});
window.addEventListener('resize',function(){if(hub._cur)placeTip(hub._cur)});
/* phones: compact static list; tap a discipline to open its panel */
var mh='<div class="grid">';
D.forEach(function(d){var st=stats(d.id);
  mh+='<button type="button" data-d="'+d.id+'" aria-expanded="false"><svg viewBox="-22 -22 44 44" aria-hidden="true"><g class="ic">'+(ICON[d.id]||FALLBACK)+'</g></svg><b>'+esc(shortName(d.name))+'</b><span>'+(st.live.length?st.live.length+(st.live.length===1?' lab':' labs'):'Coming soon')+'</span></button>'});
mob.innerHTML=mh+'</div><div class="hub-m-panel" id="hubMP" hidden></div>';
mob.addEventListener('click',function(e){var b=e.target.closest('button[data-d]');if(!b)return;
  var open=b.getAttribute('aria-expanded')==='true',pn=document.getElementById('hubMP');
  mob.querySelectorAll('button[data-d]').forEach(function(x){x.setAttribute('aria-expanded','false')});
  if(open){pn.hidden=true;return}
  b.setAttribute('aria-expanded','true');pn.innerHTML=panelHTML(D.filter(function(d){return d.id===b.dataset.d})[0]);pn.hidden=false});
reset();
})();
