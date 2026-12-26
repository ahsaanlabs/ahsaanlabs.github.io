/* ================= K-Means: the data and every calculation =================
   Nothing in the lesson is typed in by hand: distances, assignments, centroids and the
   error (SSE) are all computed here from the toy data below, with Euclidean distance. */
const KM={
  pts:[['A1',2,10],['A2',2,5],['A3',8,4],['A4',5,8],['A5',7,5],['A6',6,4],['A7',1,2],['A8',4,9]].map(([n,x,y])=>({n,x,y})),
  init:[0,3,6],            /* A1, A4, A7 are the first three centres */
  initB:[1,2,4],           /* a second, worse start used on the "limits" step */
  cols:[{col:'#EA580C',tint:'#FFEDD5'},{col:'#2563EB',tint:'#DBEAFE'},{col:'#7C3AED',tint:'#EDE9FE'},{col:'#0F766E',tint:'#CCFBF1'},{col:'#B45309',tint:'#FEF3C7'},{col:'#BE185D',tint:'#FCE7F3'}],
  MAXPTS:60,MAXK:6};
const kmD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* assign every point to its nearest centre (a tie goes to the lower-numbered cluster) */
function kmAssign(pts,cent){
  const d=pts.map(p=>cent.map(c=>kmD(p,c)));
  const a=d.map(row=>row.indexOf(Math.min(...row)));
  return{d,a};}
const kmSSE=(pts,cent,a)=>pts.reduce((s,p,i)=>s+kmD(p,cent[a[i]])**2,0);
/* the mean of each cluster; an empty cluster keeps its old centre */
function kmUpdate(pts,cent,a){
  return cent.map((c,k)=>{const m=pts.filter((_,i)=>a[i]===k);
    return m.length?{x:m.reduce((s,p)=>s+p.x,0)/m.length,y:m.reduce((s,p)=>s+p.y,0)/m.length,n:m.length}:{x:c.x,y:c.y,n:0};});}
/* run until the assignment stops changing. init: indices of the points used as the first centres */
function kmRun(pts,init,max=30){
  let cent=init.map(i=>({x:pts[i].x,y:pts[i].y})),prev=null;const its=[];
  for(let t=0;t<max;t++){
    const {d,a}=kmAssign(pts,cent),same=prev&&a.every((v,i)=>v===prev[i]);
    const next=kmUpdate(pts,cent,a);
    its.push({cent,d,a,next,sse:kmSSE(pts,cent,a),same:!!same});
    if(same)break;prev=a;cent=next;}
  return{its,final:its[its.length-1]};}
/* farthest-point start, used so that the elbow chart is the same every time */
function kmSpread(pts,k){
  const idx=[0];
  while(idx.length<k){let bi=-1,bd=-1;pts.forEach((p,i)=>{if(idx.includes(i))return;const d=Math.min(...idx.map(j=>kmD(p,pts[j])));if(d>bd){bd=d;bi=i;}});idx.push(bi);}
  return idx;}
const kmF=(v,d=2)=>{const s=(+v).toFixed(d);return /\./.test(s)?s.replace(/\.?0+$/,''):s;};
const kmName=k=>'C'+(k+1);
