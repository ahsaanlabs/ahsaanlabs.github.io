/* ================= K-Nearest Neighbours: the data and every calculation =================
   Nothing in the lesson is typed in by hand: distances, ranks, votes, scaling and averages
   are all computed here from the toy data below. */
const KN={
  /* Example 1: is the food a fruit or a vegetable? two features, each from 1 to 10 */
  D1:{title:'Fruit or vegetable?',fx:'Sweetness',fy:'Crunchiness',qname:'Tomato',
    cls:{F:{name:'Fruit',col:'#EA580C',tint:'#FFEDD5'},V:{name:'Vegetable',col:'#2563EB',tint:'#DBEAFE'}},
    pts:[['A',4,7,'F'],['B',2,3,'V'],['C',8,10,'V'],['D',4,10,'F'],['E',2,6,'V'],['F',2,9,'V'],['G',10,10,'F'],['H',4,2,'F'],['I',5,8,'V']].map(([n,x,y,c])=>({n,x,y,c})),
    q:{x:4,y:3}},
  /* Example 2: will the customer buy? the two features have very different sizes */
  D2:{title:'Will the customer buy?',fx:'Age (years)',fy:'Salary (Rs)',qname:'New customer',
    cls:{B:{name:'Buys',col:'#EA580C',tint:'#FFEDD5'},S:{name:'Skips',col:'#2563EB',tint:'#DBEAFE'}},
    pts:[['1',25,40000,'S'],['2',28,58000,'B'],['3',45,52500,'S'],['4',32,61000,'B'],['5',50,49000,'S'],['6',35,90000,'B']].map(([n,x,y,c])=>({n,x,y,c})),
    q:{x:30,y:52000}},
  /* Example 3: regression, predict a number. x = hours studied, y = marks */
  D3:{title:'Marks from study hours',fx:'Hours studied',fy:'Marks',
    pts:[[1,35],[2,45],[3,50],[4,62],[5,70],[6,80]].map(([x,y],i)=>({n:'abcdef'[i],x,y})),q:{x:3.6}},
  MAXPTS:60};

const knDist=(a,b,m)=>m==='man'?Math.abs(a.x-b.x)+Math.abs(a.y-b.y):Math.hypot(a.x-b.x,a.y-b.y);
/* every training point with its distance to q, nearest first (ties keep the data order) */
const knRank=(pts,q,m)=>pts.map((p,i)=>({i,p,d:knDist(p,q,m)})).sort((a,b)=>a.d-b.d||a.i-b.i);
const knRank1=(pts,q)=>pts.map((p,i)=>({i,p,d:Math.abs(p.x-q.x)})).sort((a,b)=>a.d-b.d||a.i-b.i);
/* the vote of the K nearest. weighted: each neighbour counts 1/distance. A tie has no winner. */
function knVote(cls,r,k,weighted){
  const n=r.slice(0,k),t={};for(const c of Object.keys(cls))t[c]=0;
  for(const x of n)t[x.p.c]+=weighted?(x.d===0?1e9:1/x.d):1;
  const ks=Object.keys(t).sort((a,b)=>t[b]-t[a]),tie=ks.length>1&&Math.abs(t[ks[0]]-t[ks[1]])<1e-9;
  return{t,win:tie?null:ks[0],tie,n};}
const knMean=(r,k)=>{const n=r.slice(0,k);return n.reduce((a,x)=>a+x.p.y,0)/n.length;};
/* min-max scaling: (v - min) / (max - min), the minimum and maximum come from the training data */
function knScale(pts,q){
  const mn={x:Math.min(...pts.map(p=>p.x)),y:Math.min(...pts.map(p=>p.y))},mx={x:Math.max(...pts.map(p=>p.x)),y:Math.max(...pts.map(p=>p.y))};
  const s=p=>({...p,x:(p.x-mn.x)/(mx.x-mn.x),y:(p.y-mn.y)/(mx.y-mn.y)});
  return{pts:pts.map(s),q:s(q),mn,mx};}
const knF=(v,d=2)=>{const s=(+v).toFixed(d);return /\./.test(s)?s.replace(/\.?0+$/,''):s;};
const knTex=(v,d=2)=>knF(v,d);
const knLetter=i=>String.fromCharCode(65+i);
/* the winner of every K from 1 up to n */
const knByK=(D,r,w)=>r.map((_,i)=>knVote(D.cls,r,i+1,w));
/* the class of a point on the plane, used for the decision-boundary shading */
const knClassAt=(D,x,y,k,m,w)=>knVote(D.cls,knRank(D.pts,{x,y},m),k,w).win;
