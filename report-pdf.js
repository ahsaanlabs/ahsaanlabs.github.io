/* Ahsaan Labs: client-side PDF reports.
   Writes real PDF files in the browser (no server, no library, nothing is uploaded).
   Text is real text (selectable and searchable), charts and the QR code are vector drawings.
   Public API: ReportPDF.generate(data, 'executive' | 'detailed') -> { bytes: Uint8Array, reportId, pages, check } */
(function(){
'use strict';
var MM=72/25.4,PW=210,PH=297,MX=16,CW=178,BOT=276;
var C={deep:'#102B31',teal:'#087F75',mint:'#5EC4B6',ink:'#172437',muted:'#5C6B80',line:'#D5DEE5',soft:'#EAF6F3',softline:'#BFDDD7',white:'#FFFFFF',warn:'#9A4A07',grey:'#9AA7B5'};
var SITE='https://ahsaanlabs.github.io/',SITE_SHOW='ahsaanlabs.github.io',REPO_SHOW='github.com/ahsaanlabs/ahsaanlabs.github.io';
var LABORDER=['neural-network','cnn','ngram','rnn','lstm','transformer'];
var PRE={'neural-network':[],cnn:['neural-network'],ngram:[],rnn:['neural-network'],lstm:['rnn'],transformer:['rnn']};
var TIME_SINCE='2026-12-03';
var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WDAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

/* ---------- numbers and text ---------- */
function n3(x){return (+x).toFixed(3).replace(/\.?0+$/,'')||'0'}
function n4(x){return (+x).toFixed(4).replace(/\.?0+$/,'')||'0'}
function rgbOps(h){return [1,3,5].map(function(i){return n3(parseInt(h.substr(i,2),16)/255)}).join(' ')}
var CP={0x20AC:0x80,0x201A:0x82,0x0192:0x83,0x201E:0x84,0x2026:0x85,0x2020:0x86,0x2021:0x87,0x02C6:0x88,0x2030:0x89,0x0160:0x8A,0x2039:0x8B,0x0152:0x8C,0x017D:0x8E,0x2018:0x91,0x2019:0x92,0x201C:0x93,0x201D:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x02DC:0x98,0x2122:0x99,0x0161:0x9A,0x203A:0x9B,0x0153:0x9C,0x017E:0x9E,0x0178:0x9F};
var REV={};Object.keys(CP).forEach(function(k){REV[CP[k]]=+k});
/* unicode text -> WinAnsi bytes (as a latin-1 string). Returns lossy count through st.n */
function enc(s,st){
  var o='';
  for(var it=String(s==null?'':s),i=0;i<it.length;){
    var c=it.codePointAt(i);i+=c>0xFFFF?2:1;
    if(c===0xA0||c===9||c===10||c===13){o+=' ';continue}
    if(c<32||c===127)continue;
    if(c<128||(c>=0xA1&&c<=0xFF)){o+=String.fromCharCode(c);continue}
    if(CP[c]){o+=String.fromCharCode(CP[c]);continue}
    o+='?';if(st)st.n++;
  }
  return o;
}
function lossy(s){var st={n:0};enc(s,st);return st.n}
function esc(s){return s.replace(/[\\()]/g,function(m){return'\\'+m})}
/* Arial and Helvetica have identical widths, so the browser's own font metrics give exact PDF text widths */
var WC={},cx2=null;
function emw(ch,bold){
  var key=(bold?'b':'r')+ch,v=WC[key];if(v!=null)return v;
  if(cx2===null){try{cx2=document.createElement('canvas').getContext('2d')}catch(e){cx2=false}}
  var code=ch.charCodeAt(0),u=REV[code]?String.fromCharCode(REV[code]):ch;
  if(cx2){cx2.font=(bold?'bold ':'')+'1000px Arial, Helvetica, "Liberation Sans", sans-serif';v=cx2.measureText(u).width/1000}
  else v=u>='A'&&u<='Z'?.68:.52;
  return WC[key]=v;
}
function twE(e,size,bold,sp){var w=0;for(var i=0;i<e.length;i++)w+=emw(e[i],bold);return(w*size+(sp?sp*size*e.length:0))/MM}
function tw(s,size,bold,sp){return twE(enc(s),size,bold,sp)}
/* word wrap; a word longer than the line is broken by characters so nothing is ever cut off */
function wrap(s,w,size,bold){
  var out=[];
  String(s==null?'':s).split(/\r?\n/).forEach(function(par){
    var words=par.split(/\s+/).filter(Boolean),line='';
    if(!words.length){out.push('');return}
    words.forEach(function(word){
      var t=line?line+' '+word:word;
      if(tw(t,size,bold)<=w){line=t;return}
      if(line){out.push(line);line=''}
      while(tw(word,size,bold)>w){
        var k=word.length;while(k>1&&tw(word.slice(0,k),size,bold)>w)k--;
        out.push(word.slice(0,k));word=word.slice(k);
      }
      line=word;
    });
    out.push(line);
  });
  return out;
}

/* ---------- dates ---------- */
function dparts(k){var p=k.split('-');return{y:+p[0],m:+p[1],d:+p[2]}}
function wd(k){return WDAYS[new Date(k+'T00:00:00Z').getUTCDay()]}
function dLong(k){var p=dparts(k);return p.d+' '+MONTHS[p.m-1]+' '+p.y}
function dRow(k){return wd(k)+' '+dLong(k)}
function dShort(k){var p=dparts(k);return p.d+' '+MONTHS[p.m-1]}
function pktStamp(d){
  var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(d),o={};
  f.forEach(function(x){o[x.type]=x.value});
  return o.day+' '+o.month+' '+o.year+', '+o.hour+':'+o.minute;
}
function fmtStamp(d){return d?pktStamp(d):'Not recorded'}
function dur(s){if(!s)return'0 min';var m=Math.round(s/60);if(m<1)return'<1 min';return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function pct(a,b){return b>0?Math.round(a/b*100)+'%':'0%'}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
function makeId(now){
  var a=new Uint8Array(5);(self.crypto||window.msCrypto).getRandomValues(a);
  var al='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<a.length;i++)s+=al[a[i]%al.length];
  var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now).replace(/-/g,'');
  return'AL-'+p+'-'+s;
}

/* ---------- QR code (byte mode, error correction M, versions 1 to 6) ---------- */
function qrMake(text){
  var data=Array.prototype.slice.call(new TextEncoder().encode(text));
  var TAB={1:[16,10,[[1,16]]],2:[28,16,[[1,28]]],3:[44,26,[[1,44]]],4:[64,18,[[2,32]]],5:[86,24,[[2,43]]],6:[108,16,[[4,27]]]};
  var ver=0;for(var v=1;v<=6;v++){if(4+8+8*data.length<=TAB[v][0]*8){ver=v;break}}
  if(!ver)throw new Error('QR text too long');
  var cap=TAB[ver][0],bits=[];
  function put(val,len){for(var i=len-1;i>=0;i--)bits.push((val>>>i)&1)}
  put(4,4);put(data.length,8);data.forEach(function(b){put(b,8)});
  for(var t=0;t<4&&bits.length<cap*8;t++)bits.push(0);
  while(bits.length%8)bits.push(0);
  var cw=[];for(var i=0;i<bits.length;i+=8){var b=0;for(var j=0;j<8;j++)b=b<<1|bits[i+j];cw.push(b)}
  for(var pad=0xEC;cw.length<cap;pad^=0xEC^0x11)cw.push(pad);
  function mul(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255}
  function gen(deg){var r=[];for(var i=0;i<deg-1;i++)r.push(0);r.push(1);var root=1;for(var i2=0;i2<deg;i2++){for(var j=0;j<r.length;j++){r[j]=mul(r[j],root);if(j+1<r.length)r[j]^=r[j+1]}root=mul(root,2)}return r}
  function rem(d,g){var r=g.map(function(){return 0});d.forEach(function(b){var f=b^r.shift();r.push(0);g.forEach(function(c,i){r[i]^=mul(c,f)})});return r}
  var ecLen=TAB[ver][1],g=gen(ecLen),blocks=[],pos=0;
  TAB[ver][2].forEach(function(bl){for(var n=0;n<bl[0];n++){var d=cw.slice(pos,pos+bl[1]);pos+=bl[1];blocks.push({d:d,e:rem(d,g)})}});
  var all=[],maxD=0;blocks.forEach(function(b){maxD=Math.max(maxD,b.d.length)});
  for(var k=0;k<maxD;k++)blocks.forEach(function(b){if(k<b.d.length)all.push(b.d[k])});
  for(var k2=0;k2<ecLen;k2++)blocks.forEach(function(b){all.push(b.e[k2])});
  var size=17+4*ver,M=[],F=[];
  for(var y=0;y<size;y++){M.push(new Array(size).fill(false));F.push(new Array(size).fill(false))}
  function setFn(x,y,d){if(x>=0&&y>=0&&x<size&&y<size){M[y][x]=d;F[y][x]=true}}
  for(var q=0;q<size;q++){setFn(6,q,q%2===0);setFn(q,6,q%2===0)}
  function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy));setFn(cx+dx,cy+dy,d!==2&&d!==4)}}
  finder(3,3);finder(size-4,3);finder(3,size-4);
  if(ver>=2){var ac=4*ver+10;for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)setFn(ac+dx,ac+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
  function fmt(mask){
    var d=(0<<3)|mask,r=d;for(var i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);
    var bt=((d<<10)|r)^0x5412;function bit(i){return((bt>>>i)&1)!==0}
    for(var i2=0;i2<=5;i2++)setFn(8,i2,bit(i2));
    setFn(8,7,bit(6));setFn(8,8,bit(7));setFn(7,8,bit(8));
    for(var i3=9;i3<15;i3++)setFn(14-i3,8,bit(i3));
    for(var i4=0;i4<8;i4++)setFn(size-1-i4,8,bit(i4));
    for(var i5=8;i5<15;i5++)setFn(8,size-15+i5,bit(i5));
    setFn(8,size-8,true);
  }
  fmt(0);
  var bi=0,total=all.length*8;
  for(var right=size-1;right>=1;right-=2){
    if(right===6)right=5;
    for(var vert=0;vert<size;vert++)for(var j2=0;j2<2;j2++){
      var x=right-j2,up=((right+1)&2)===0,yy=up?size-1-vert:vert;
      if(!F[yy][x]&&bi<total){M[yy][x]=((all[bi>>>3]>>>(7-(bi&7)))&1)!==0;bi++}
    }
  }
  function maskFn(m,x,y){return[(x+y)%2===0,y%2===0,x%3===0,(x+y)%3===0,(Math.floor(x/3)+Math.floor(y/2))%2===0,x*y%2+x*y%3===0,(x*y%2+x*y%3)%2===0,((x+y)%2+x*y%3)%2===0][m]}
  function apply(m){for(var y=0;y<size;y++)for(var x=0;x<size;x++)if(!F[y][x]&&maskFn(m,x,y))M[y][x]=!M[y][x]}
  function penalty(){
    var p=0,y,x,dark=0;
    function runs(get){for(var a=0;a<size;a++){var run=1;for(var b=1;b<size;b++){if(get(a,b)===get(a,b-1)){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}}
    runs(function(a,b){return M[a][b]});runs(function(a,b){return M[b][a]});
    for(y=0;y<size-1;y++)for(x=0;x<size-1;x++){var c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    var pa=[1,0,1,1,1,0,1,0,0,0,0],pb=[0,0,0,0,1,0,1,1,1,0,1];
    function pat(get){for(var a=0;a<size;a++)for(var b=0;b<=size-11;b++){var m1=true,m2=true;for(var k=0;k<11;k++){var v=get(a,b+k)?1:0;if(v!==pa[k])m1=false;if(v!==pb[k])m2=false}if(m1)p+=40;if(m2)p+=40}}
    pat(function(a,b){return M[a][b]});pat(function(a,b){return M[b][a]});
    for(y=0;y<size;y++)for(x=0;x<size;x++)if(M[y][x])dark++;
    p+=10*Math.floor(Math.abs(dark*100/(size*size)-50)/5);
    return p;
  }
  var best=0,bp=1e9;
  for(var m=0;m<8;m++){apply(m);fmt(m);var pe=penalty();if(pe<bp){bp=pe;best=m}apply(m)}
  apply(best);fmt(best);
  return{size:size,get:function(x,y){return M[y][x]},mask:best,version:ver};
}

/* ---------- PDF document ---------- */
function Doc(meta){this.pages=[];this.gs=[];this.stat={n:0};this.meta=meta;this.links=[]}
Doc.prototype.gsName=function(a){a=Math.round(a*1000)/1000;var i=this.gs.indexOf(a);if(i<0){this.gs.push(a);i=this.gs.length-1}return'/G'+i};
Doc.prototype.add=function(s){this.pg.ops.push(s)};
Doc.prototype.newPage=function(){this.pg={ops:[],links:[]};this.pages.push(this.pg);return this.pg};
function X(x){return n3(x*MM)}function Y(y){return n3((PH-y)*MM)}
Doc.prototype.P=function(x,y){return X(x)+' '+Y(y)};
Doc.prototype.fillC=function(c){return rgbOps(c)+' rg'};
Doc.prototype.strokeC=function(c){return rgbOps(c)+' RG'};
Doc.prototype.wrapAlpha=function(a,body){return a!=null&&a<1?'q '+this.gsName(a)+' gs '+body+' Q':body};
Doc.prototype.rect=function(x,y,w,h,o){
  o=o||{};var r=Math.min(o.r||0,w/2,h/2),P=this.P.bind(this),p;
  if(r>0){var k=r*.5523;
    p=P(x+r,y)+' m '+P(x+w-r,y)+' l '+P(x+w-r+k,y)+' '+P(x+w,y+r-k)+' '+P(x+w,y+r)+' c '+P(x+w,y+h-r)+' l '+
      P(x+w,y+h-r+k)+' '+P(x+w-r+k,y+h)+' '+P(x+w-r,y+h)+' c '+P(x+r,y+h)+' l '+P(x+r-k,y+h)+' '+P(x,y+h-r+k)+' '+P(x,y+h-r)+' c '+
      P(x,y+r)+' l '+P(x,y+r-k)+' '+P(x+r-k,y)+' '+P(x+r,y)+' c h';
  }else p=P(x,y)+' '+n3(w*MM)+' '+n3(-h*MM)+' re';
  var s='',op;
  if(o.fill)s+=this.fillC(o.fill)+' ';
  if(o.stroke)s+=this.strokeC(o.stroke)+' '+n3((o.lw||.3)*MM)+' w ';
  op=o.fill&&o.stroke?'B':o.fill?'f':'S';
  this.add(this.wrapAlpha(o.alpha,s+p+' '+op));
};
Doc.prototype.line=function(x1,y1,x2,y2,o){
  o=o||{};var d=o.dash?'['+o.dash.map(function(v){return n3(v*MM)}).join(' ')+'] 0 d ':'';
  this.add(this.wrapAlpha(o.alpha,this.strokeC(o.color||C.line)+' '+n3((o.lw||.3)*MM)+' w '+d+this.P(x1,y1)+' m '+this.P(x2,y2)+' l S'));
};
Doc.prototype.circle=function(cx,cy,r,o){
  o=o||{};var k=r*.5523,P=this.P.bind(this);
  var p=P(cx+r,cy)+' m '+P(cx+r,cy+k)+' '+P(cx+k,cy+r)+' '+P(cx,cy+r)+' c '+P(cx-k,cy+r)+' '+P(cx-r,cy+k)+' '+P(cx-r,cy)+' c '+P(cx-r,cy-k)+' '+P(cx-k,cy-r)+' '+P(cx,cy-r)+' c '+P(cx+k,cy-r)+' '+P(cx+r,cy-k)+' '+P(cx+r,cy)+' c h';
  var s=(o.fill?this.fillC(o.fill)+' ':'')+(o.stroke?this.strokeC(o.stroke)+' '+n3((o.lw||.3)*MM)+' w ':'');
  this.add(this.wrapAlpha(o.alpha,s+p+' '+(o.fill&&o.stroke?'B':o.fill?'f':'S')));
};
/* left half of a disc, used for the "opened only" status icon */
Doc.prototype.halfDisc=function(cx,cy,r,color){
  var k=r*.5523,P=this.P.bind(this);
  this.add(this.fillC(color)+' '+P(cx,cy-r)+' m '+P(cx-k,cy-r)+' '+P(cx-r,cy-k)+' '+P(cx-r,cy)+' c '+P(cx-r,cy+k)+' '+P(cx-k,cy+r)+' '+P(cx,cy+r)+' c h f');
};
Doc.prototype.text=function(s,x,y,o){
  o=o||{};var size=o.size||9,bold=!!o.bold,e=enc(s,this.stat),sp=o.sp||0,w=twE(e,size,bold,sp);
  var xx=o.align==='r'?x-w:o.align==='c'?x-w/2:x;
  var font=bold?'/F2':'/F1';
  this.add(this.wrapAlpha(o.alpha,this.fillC(o.color||C.ink)+' BT '+font+' '+n3(size)+' Tf '+n3(sp*size)+' Tc '+this.P(xx,y)+' Td ('+esc(e)+') Tj ET'));
  return w;
};
Doc.prototype.link=function(x,y,w,h,url){this.pg.links.push({r:[x,y,w,h],url:url})};
Doc.prototype.form=function(bbox,content){this.forms=this.forms||[];this.forms.push({bbox:bbox,content:content});return'/Fm'+(this.forms.length-1)};
Doc.prototype.drawForm=function(name,a,cm){this.add('q '+(a!=null&&a<1?this.gsName(a)+' gs ':'')+cm+' cm '+name+' Do Q')};

/* official logo (assets/logo-atom.svg) as vector drawing, in the SVG's own coordinates */
function ellipsePath(cx,cy,rx,ry){
  var k=.5523;function c(a,b,c2,d,e,f){return n4(a)+' '+n4(b)+' '+n4(c2)+' '+n4(d)+' '+n4(e)+' '+n4(f)+' c '}
  return n4(cx+rx)+' '+n4(cy)+' m '+c(cx+rx,cy+ry*k,cx+rx*k,cy+ry,cx,cy+ry)+c(cx-rx*k,cy+ry,cx-rx,cy+ry*k,cx-rx,cy)+c(cx-rx,cy-ry*k,cx-rx*k,cy-ry,cx,cy-ry)+c(cx+rx*k,cy-ry,cx+rx,cy-ry*k,cx+rx,cy)+'h ';
}
function discPath(cx,cy,r){return ellipsePath(cx,cy,r,r)}
function logoContent(){
  var o=[],rot=function(d){var a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return n4(c)+' '+n4(s)+' '+n4(-s)+' '+n4(c)+' '+n4(16-16*c+17*s)+' '+n4(17-16*s-17*c)};
  o.push(rgbOps(C.teal)+' RG 0.9 w');
  [0,60,120].forEach(function(r){o.push('q '+rot(r)+' cm '+ellipsePath(16,17,20,7)+'S Q')});
  o.push(rgbOps(C.deep)+' RG 1.8 w 1 J 1 j 16 5 m 6 26 l S 16 5 m 26 26 l S 10.5 17 m 21.5 17 l S');
  o.push(rgbOps(C.teal)+' rg '+discPath(16,5,3.4)+'f');
  o.push(rgbOps(C.deep)+' rg '+discPath(6,26,3)+'f '+discPath(26,26,3)+'f');
  o.push(rgbOps(C.mint)+' rg '+discPath(10.5,17,2.4)+'f '+discPath(21.5,17,2.4)+'f');
  return o.join('\n');
}
Doc.prototype.logo=function(x,y,size,a){
  var k=size/44*MM,top=(PH-y)*MM;
  this.drawForm(this.fmLogo,a,n4(k)+' 0 0 '+n4(-k)+' '+n4(x*MM+6*k)+' '+n4(top+5*k));
};
function dotsContent(){
  var o=[rgbOps(C.teal)+' RG '+n3(.5*MM)+' w 1 J'],p=[];
  for(var y=4.5;y<PH;y+=9)for(var x=4.5;x<PW;x+=9)p.push(n3(x*MM)+' '+n3((PH-y)*MM)+' m '+n3(x*MM+.05)+' '+n3((PH-y)*MM)+' l');
  o.push(p.join(' ')+' S');return o.join('\n');
}

/* ---------- serialise ---------- */
function bytesOf(s){var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u}
function serialise(doc){
  var objs=[],B=function(s){objs.push(s);return objs.length};
  var fonts=['Helvetica','Helvetica-Bold'];
  var catalog=B(''),pagesId=B(''),fontIds=fonts.map(function(f){return B('<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>')});
  var formIds=(doc.forms||[]).map(function(f){
    var c=f.content;return B('<< /Type /XObject /Subtype /Form /BBox ['+f.bbox.join(' ')+'] /Group << /S /Transparency >> /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
  });
  var gsDict=doc.gs.map(function(a,i){return'/G'+i+' << /Type /ExtGState /ca '+n3(a)+' /CA '+n3(a)+' >>'}).join(' ');
  var res='<< /Font << /F1 '+fontIds[0]+' 0 R /F2 '+fontIds[1]+' 0 R >> /ExtGState << '+gsDict+' >> /XObject << '+formIds.map(function(id,i){return'/Fm'+i+' '+id+' 0 R'}).join(' ')+' >> /ProcSet [/PDF /Text] >>';
  var resId=B(res),kids=[];
  doc.pages.forEach(function(pg){
    var c=pg.ops.join('\n'),cid=B('<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream'),ann=[];
    pg.links.forEach(function(l){
      var x1=l.r[0]*MM,y1=(PH-l.r[1]-l.r[3])*MM,x2=(l.r[0]+l.r[2])*MM,y2=(PH-l.r[1])*MM;
      ann.push(B('<< /Type /Annot /Subtype /Link /Rect ['+n3(x1)+' '+n3(y1)+' '+n3(x2)+' '+n3(y2)+'] /Border [0 0 0] /A << /S /URI /URI ('+esc(l.url)+') >> >>')+' 0 R');
    });
    kids.push(B('<< /Type /Page /Parent '+pagesId+' 0 R /MediaBox [0 0 '+n3(PW*MM)+' '+n3(PH*MM)+'] /Resources '+resId+' 0 R /Contents '+cid+' 0 R'+(ann.length?' /Annots ['+ann.join(' ')+']':'')+' >>'));
  });
  objs[pagesId-1]='<< /Type /Pages /Kids ['+kids.map(function(k){return k+' 0 R'}).join(' ')+'] /Count '+kids.length+' >>';
  objs[catalog-1]='<< /Type /Catalog /Pages '+pagesId+' 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> >>';
  var m=doc.meta,d=m.created,pad=function(n){return('0'+n).slice(-2)};
  var cd='D:'+d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+pad(d.getUTCHours())+pad(d.getUTCMinutes())+pad(d.getUTCSeconds())+'Z';
  var info=B('<< /Title ('+esc(enc(m.title))+') /Author (Ahsaan Labs) /Subject ('+esc(enc(m.subject))+') /Creator (Ahsaan Labs Admin Studio) /Producer (Ahsaan Labs report-pdf.js) /CreationDate ('+cd+') >>');
  var out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n',offs=[];
  objs.forEach(function(o,i){offs.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
  var xr=out.length;
  out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offs.map(function(o){return('0000000000'+o).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<< /Size '+(objs.length+1)+' /Root '+catalog+' 0 R /Info '+info+' 0 R >>\nstartxref\n'+xr+'\n%%EOF\n';
  return bytesOf(out);
}

/* ---------- report content ---------- */
function statusOf(l,readable){
  if(l.runs>0||(readable&&l.secs>=300))return'explored';
  if(l.visits>0||l.runs>0||l.downloads>0||(readable&&l.secs>0))return'opened';
  return'none';
}
/* suggestions follow the study order of the labs: a lab is only suggested once everything it builds on has been explored */
function allPre(id,seen){seen=seen||{};(PRE[id]||[]).forEach(function(p){if(!seen[p]){seen[p]=1;allPre(p,seen)}});return Object.keys(seen)}
function recommend(labs,status){
  var name={};labs.forEach(function(l){name[l.id]=l.name});
  var E={},recs=[],anyOpened=false;
  labs.forEach(function(l){if(status[l.id]==='explored')E[l.id]=1;if(status[l.id]!=='none')anyOpened=true});
  if(!anyOpened){recs.push({h:'Start with Neural Network',short:'Start with the Neural Network lab',t:'No lab has been opened in this period. Neural Network is the foundation for the CNN, RNN, LSTM and Transformer labs.'});return recs}
  LABORDER.forEach(function(id){
    if(status[id]==='none')return;
    var missing=allPre(id).filter(function(p){return!E[p]});
    if(missing.length)recs.push({h:'Build the foundation first',short:'Review '+missing.map(function(p){return name[p]}).join(' and ')+' before '+name[id],t:name[id]+' was opened, but '+missing.map(function(p){return name[p]}).join(' and ')+' has not been explored yet. Reviewing '+(missing.length>1?'those labs':'that lab')+' first makes '+name[id]+' easier to follow.'});
  });
  LABORDER.forEach(function(id){
    if(status[id]==='opened')recs.push({h:'Run the simulations in '+name[id],short:'Run the simulations in '+name[id],t:name[id]+' was opened, but no runs were recorded. Running the simulation and changing its settings is where most of the learning happens.'});
  });
  var next=LABORDER.filter(function(id){return status[id]==='none'&&allPre(id).every(function(p){return E[p]})}).slice(0,2);
  next.forEach(function(id){
    var pre=PRE[id].length?'It builds on '+PRE[id].map(function(p){return name[p]}).join(' and ')+', which you have explored.':'It does not depend on any other lab.';
    recs.push({h:'Next lab: '+name[id],short:'Open the '+name[id]+' lab',t:pre});
  });
  if(!recs.length)recs.push({h:'All labs explored',short:'Revisit any lab with different settings',t:'Every lab has been explored. Revisit any lab with different settings, or try the lab quizzes to test understanding.'});
  return recs;
}
function insights(d,sum,status){
  var o=[],labs=d.labs,pr=d.period;
  if(!sum.hasActivity){o.push('No activity was recorded for this learner in the selected period.');if(!d.usageReadable)o.push('Learning time could not be read, so it is shown as n/a rather than zero.');return o}
  o.push('Active on '+plural(sum.activeDays,'day')+(pr.allTime?' since the first recorded activity.':' of the '+plural(pr.dayCount,'day')+' in this period.'));
  var tot=sum.secs;
  if(d.usageReadable&&tot>0){var top=labs.slice().sort(function(a,b){return b.secs-a.secs})[0];o.push('Most time was spent in '+top.name+' ('+dur(top.secs)+', '+pct(top.secs,tot)+' of recorded time).')}
  else if(!d.usageReadable)o.push('Learning time could not be read, so time figures are shown as n/a. Runs and visits are still reported.');
  var used=labs.filter(function(l){return status[l.id]!=='none'}).length;
  o.push(plural(sum.runs,'lab run')+' and '+plural(sum.visits,'visit')+' across '+plural(used,'lab')+'.');
  var none=labs.filter(function(l){return status[l.id]==='none'}).map(function(l){return l.name});
  if(none.length)o.push('Not opened in this period: '+none.join(', ')+'.');
  if(sum.lastDay)o.push('Last recorded activity on '+dLong(sum.lastDay)+'.');
  o.push(sum.activeDays>1?'The learner returned on '+sum.activeDays+' different days.':'Activity was recorded on a single day.');
  return o;
}
function niceMax(v){if(v<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p}

/* ---------- build the report ---------- */
function generate(data,format){
  var detailed=format==='detailed',now=data.generated||new Date(),reportId=data.reportId||makeId(now);
  var st=data.student,pr=data.period,labs=data.labs,readable=!!data.usageReadable;
  var doc=new Doc({created:now,title:'Ahsaan Labs learning activity report '+reportId,subject:(detailed?'Detailed analytics':'Executive summary')+' - '+pr.label});
  doc.fmLogo=doc.form([-6,-5,38,39],logoContent());
  doc.fmDots=doc.form([0,0,n3(PW*MM),n3(PH*MM)],dotsContent());
  var status={};labs.forEach(function(l){status[l.id]=statusOf(l,readable)});

  /* summary figures and the cross-check between the summary and the day-by-day records */
  var daily=data.daily.slice().sort(function(a,b){return a.day<b.day?-1:1});
  var dsum={secs:0,runs:0,visits:0,downloads:0},lsum={secs:0,runs:0,visits:0,downloads:0};
  daily.forEach(function(r){dsum.secs+=r.secs;dsum.runs+=r.runs;dsum.visits+=r.visits;dsum.downloads+=r.downloads});
  labs.forEach(function(l){lsum.secs+=l.secs;lsum.runs+=l.runs;lsum.visits+=l.visits;lsum.downloads+=l.downloads});
  var T=data.totals,problems=[];
  ['secs','runs','visits','downloads'].forEach(function(k){
    if(Math.round(dsum[k])!==Math.round(T[k]))problems.push(k+': daily records '+Math.round(dsum[k])+' vs summary '+Math.round(T[k]));
    if(Math.round(lsum[k])!==Math.round(T[k]))problems.push(k+': lab table '+Math.round(lsum[k])+' vs summary '+Math.round(T[k]));
  });
  if(daily.length!==T.activeDays)problems.push('active days: daily records '+daily.length+' vs summary '+T.activeDays);
  var check={ok:!problems.length,problems:problems};
  var sum={secs:T.secs,runs:T.runs,visits:T.visits,downloads:T.downloads,activeDays:T.activeDays,lastDay:daily.length?daily[daily.length-1].day:null,hasActivity:daily.length>0||T.runs>0||T.visits>0||T.secs>0};
  var explored=labs.filter(function(l){return status[l.id]==='explored'}).length,openedOnly=labs.filter(function(l){return status[l.id]==='opened'}).length;
  var tadj=!readable?'n/a':null;

  var y=0,pageNo=0;
  var QRM=qrMake(SITE);

  function bg(){
    doc.add('q '+doc.gsName(.22)+' gs '+doc.fmDots+' Do Q');
    doc.logo(40,82,130,.085);
    doc.text('AHSAAN LABS',PW/2,213,{size:21,bold:true,color:C.teal,align:'c',sp:.32,alpha:.1});
    var steps=36,bw=PW/steps;
    for(var i=0;i<steps;i++){var f=i/(steps-1),r=Math.round(16+(8-16)*f),g=Math.round(43+(127-43)*f),b=Math.round(49+(117-49)*f);
      doc.rect(i*bw,0,bw+.1,5,{fill:'#'+[r,g,b].map(function(v){return('0'+v.toString(16)).slice(-2)}).join('')})}
  }
  function fitName(name,maxW){
    var sizes=[20,17,14];
    for(var i=0;i<sizes.length;i++){var l=wrap(name,maxW,sizes[i],true);if(l.length===1)return{size:sizes[i],lines:l}}
    return{size:14,lines:wrap(name,maxW,14,true)};
  }
  function header(first){
    var h=first?28.5:20;
    doc.logo(MX,first?8.6:8.4,first?16:10,1);
    doc.text('AHSAAN LABS',MX+(first?19:12.5),first?15.4:13.4,{size:first?15:10.5,bold:true,color:C.ink,sp:.12});
    doc.text('LEARNING ACTIVITY REPORT',MX+(first?19:12.5),first?19.8:17.2,{size:first?7:6,color:C.muted,sp:.2});
    if(first)doc.text(detailed?'DETAILED ANALYTICS':'EXECUTIVE SUMMARY',MX+19,24.2,{size:7,bold:true,color:C.teal,sp:.2});
    if(first){
      doc.text('Report ID',PW-MX,12.5,{size:6.5,color:C.muted,align:'r',sp:.1});
      doc.text(reportId,PW-MX,16.4,{size:10,bold:true,align:'r',color:C.deep});
      doc.text('Generated '+pktStamp(now)+' (Pakistan time)',PW-MX,20.8,{size:7,color:C.muted,align:'r'});
      doc.text('Period: '+pr.label+(pr.range?' ('+pr.range+')':''),PW-MX,24.6,{size:7,bold:true,color:C.ink,align:'r'});
    }else{
      doc.text('Report ID '+reportId,PW-MX,13.4,{size:7.5,bold:true,color:C.deep,align:'r'});
      doc.text((st.roll?'Roll '+st.roll+' · ':'')+pr.label,PW-MX,17.4,{size:7,color:C.muted,align:'r'});
    }
    doc.rect(MX,h,CW,.7,{fill:C.teal});
    return h+5;
  }
  function newPage(first){doc.newPage();pageNo++;bg();y=header(first)}
  function need(h){if(y+h>BOT){newPage(false);return true}return false}
  function h2(t,f){need(8+(f||10));doc.rect(MX,y-3.2,1,4.4,{fill:C.teal});doc.text(t,MX+3,y,{size:10.5,bold:true,color:C.deep});y+=detailed?6:5.2}
  function para(txt,o){
    o=o||{};var size=o.size||8,lead=o.lead||size*.42,lines=wrap(txt,o.w||CW,size,o.bold);
    lines.forEach(function(l){need(lead+1);doc.text(l,(o.x||MX),y,{size:size,color:o.color||C.muted,bold:o.bold});y+=lead});
    y+=o.after||0;
  }
  /* table with repeated header row on every page and rows that grow to fit wrapped text */
  function table(cols,rows,o){
    o=o||{};var hh=6.4,pad=1.8,size=o.size||8,lead=size*.43;
    function head(){
      doc.rect(MX,y,CW,hh,{fill:C.deep});
      var x=MX;cols.forEach(function(c){doc.text(c.label.toUpperCase(),c.align==='r'?x+c.w-2:x+2,y+hh*.66,{size:6.4,bold:true,color:C.white,sp:.06,align:c.align==='r'?'r':'l'});x+=c.w});
      y+=hh;
    }
    need(hh+8);head();
    rows.forEach(function(r,ri){
      var lines=cols.map(function(c,i){var v=r.cells[i];if(v&&v.bar!=null)return[''];return wrap(v&&v.text!=null?v.text:v,c.w-4,size,r.bold)});
      var rh=Math.max(o.minH||6,Math.max.apply(null,lines.map(function(l){return l.length}))*lead+pad*1.3);
      if(y+rh>BOT){newPage(false);head()}
      if(r.total){doc.line(MX,y,MX+CW,y,{color:C.teal,lw:.5})}
      else if(ri%2===1)doc.rect(MX,y,CW,rh,{fill:C.soft,alpha:.5});
      var x=MX;
      cols.forEach(function(c,i){
        var v=r.cells[i];
        if(v&&v.bar!=null){var bw=Math.max(0,Math.min(1,v.bar))*(c.w-22);if(bw>.2)doc.rect(x+2,y+rh/2-1.3,bw,2.6,{fill:C.teal,r:.8});doc.text(v.text,x+3+bw,y+rh/2+1.1,{size:size,color:C.ink})}
        else lines[i].forEach(function(l,li){doc.text(l,c.align==='r'?x+c.w-2:x+2,y+pad+size*.3+li*lead+.6,{size:size,bold:r.bold||(v&&v.bold),color:(v&&v.color)||C.ink,align:c.align==='r'?'r':'l'})});
        x+=c.w;
      });
      doc.line(MX,y+rh,MX+CW,y+rh,{color:C.line,lw:.2});
      y+=rh;
    });
    y+=detailed||!rows.length?3:3;
  }

  newPage(true);
  /* identity */
  var nf=fitName(st.name||'Unnamed learner',CW);
  nf.lines.forEach(function(l,i){doc.text(l,MX,y+nf.size*.3+i*nf.size*.42,{size:nf.size,bold:true,color:C.ink})});
  y+=nf.lines.length*nf.size*.42+1.5;
  doc.text('Individual learning summary · interactive AI labs',MX,y+1,{size:8.5,color:C.muted});y+=5.5;
  var fields=[['Email',st.email||'Not recorded'],['Role · Section',st.roleSection],['Roll number',st.roll||'Not applicable'],['First sign-in',fmtStamp(st.firstLogin)],['Last sign-in',fmtStamp(st.lastLogin)],['Sign-ins',st.loginCount==null?'Not recorded':String(st.loginCount)]];
  var colW=(CW-8)/3,rowsH=[0,0],wrapped=fields.map(function(f,i){var l=wrap(f[1],colW-6,8.6,true);rowsH[Math.floor(i/3)]=Math.max(rowsH[Math.floor(i/3)],l.length);return l});
  var ph=5+rowsH[0]*3.7+3.2+rowsH[1]*3.7+3.4+1;
  doc.rect(MX,y,CW,ph,{fill:C.soft,alpha:.55,stroke:C.softline,lw:.3,r:2});
  var py=y+4.4;
  [0,1].forEach(function(r){
    for(var c=0;c<3;c++){var i=r*3+c,x=MX+4+c*(colW+0);
      doc.text(fields[i][0].toUpperCase(),x,py,{size:6,color:C.muted,sp:.1});
      wrapped[i].forEach(function(l,li){doc.text(l,x,py+3.7+li*3.7,{size:8.6,bold:true,color:C.ink})});
    }
    py+=3.7+rowsH[r]*3.7+3.4;
  });
  y+=ph+(detailed?5:4);
  /* KPI cards */
  var kw=(CW-5*2.6)/6,kh=detailed?19:15.5,cards=[
    ['TIME IN LABS',readable?dur(sum.secs):'n/a',readable?'recorded learning time':'not readable'],
    ['LAB RUNS',String(sum.runs),'simulations run'],
    ['VISITS',String(sum.visits),'lab page opens'],
    ['DAYS ACTIVE',String(sum.activeDays),pr.allTime?'since first activity':'of '+pr.dayCount+' days'],
    ['DOWNLOADS',String(sum.downloads),'PDF / PowerPoint'],
    ['LABS EXPLORED',explored+' of '+labs.length,openedOnly?openedOnly+' opened only':'run or 5+ min']];
  cards.forEach(function(c,i){
    var x=MX+i*(kw+2.6);
    doc.rect(x,y,kw,kh,{fill:C.white,alpha:.4,stroke:C.line,lw:.3,r:1.6});
    doc.rect(x,y,kw,1.1,{fill:C.teal,r:.5});
    doc.text(c[0],x+2.4,y+5,{size:5.6,color:C.muted,sp:.08});
    var vs=14;while(vs>8&&tw(c[1],vs,true)>kw-4.4)vs-=.5;
    doc.text(c[1],x+2.4,y+11,{size:vs,bold:true,color:C.ink});
    doc.text(c[2],x+2.4,y+15,{size:5.6,color:C.muted});
  });
  y+=kh+(detailed?7:5);
  /* by lab */
  h2('Activity by lab',26);
  var rowsL=labs.map(function(l){return{cells:[{text:l.name,bold:true},readable?dur(l.secs):'n/a',String(l.runs),String(l.visits),String(l.downloads),{bar:readable&&lsum.secs>0?l.secs/lsum.secs:0,text:readable?(lsum.secs>0?pct(l.secs,lsum.secs):'0%'):'n/a'}]}});
  rowsL.push({total:true,bold:true,cells:['Total',readable?dur(lsum.secs):'n/a',String(lsum.runs),String(lsum.visits),String(lsum.downloads),readable?'100%':'n/a']});
  table([{label:'Lab',w:46},{label:'Time',w:26,align:'r'},{label:'Runs',w:18,align:'r'},{label:'Visits',w:18,align:'r'},{label:'Downloads',w:22,align:'r'},{label:'Share of time',w:48}],rowsL.map(function(r){if(!r.total&&r.cells[5]&&!readable)r.cells[5]='n/a';return r}),{minH:detailed?7.2:5});
  /* distribution */
  y+=1.5;h2('Learning time distribution',20);
  var pal=['#102B31','#087F75','#5EC4B6','#B7DDD7','#4A6DBB','#9AA7B5'];
  if(readable&&lsum.secs>0){
    need(22);var x0=MX,bw2=CW,seg=labs.map(function(l,i){return{l:l,i:i}}).filter(function(s){return s.l.secs>0});
    seg.forEach(function(s){var w=bw2*s.l.secs/lsum.secs;doc.rect(x0,y,w,6.5,{fill:pal[s.i]});if(w>8)doc.text(pct(s.l.secs,lsum.secs),x0+w/2,y+4.3,{size:6.4,bold:true,color:s.i===3||s.i===2||s.i===5?C.deep:C.white,align:'c'});x0+=w});
    doc.rect(MX,y,CW,6.5,{stroke:C.white,lw:.4});
    y+=10;var lx=MX,ly=y;
    seg.forEach(function(s,k){
      var t=s.l.name+' · '+dur(s.l.secs)+' · '+pct(s.l.secs,lsum.secs),w=tw(t,7,false)+6;
      if(lx+w>MX+CW){lx=MX;ly+=4.4}
      doc.rect(lx,ly-2.4,2.6,2.6,{fill:pal[s.i],r:.4});doc.text(t,lx+4,ly,{size:7,color:C.ink});lx+=w+4;
    });
    y=ly+6;
  }else{para(readable?'No learning time was recorded in this period.':'Learning time could not be read, so no distribution is shown. This is missing data, not zero activity.',{after:3})}
  /* coverage */
  h2('Lab exploration coverage',30);
  var tw3=(CW-2*3)/3,th=detailed?10.4:9.4;
  labs.forEach(function(l,i){
    var col=i%3,row=Math.floor(i/3),x=MX+col*(tw3+3),yy=y+row*(th+2.6),s=status[l.id];
    doc.rect(x,yy,tw3,th,{fill:C.white,alpha:.4,stroke:C.line,lw:.3,r:1.5});
    var cx=x+5,cy=yy+th/2;
    if(s==='explored')doc.circle(cx,cy,2.3,{fill:C.teal});
    else if(s==='opened'){doc.circle(cx,cy,2.3,{stroke:C.teal,lw:.5});doc.halfDisc(cx,cy,2.3,C.teal)}
    else doc.circle(cx,cy,2.3,{stroke:C.grey,lw:.5});
    doc.text(l.name,x+9.5,yy+4.4,{size:8,bold:true,color:C.ink});
    doc.text(s==='explored'?'Explored':s==='opened'?'Opened only (no runs)':'Not opened',x+9.5,yy+8,{size:6.8,color:s==='none'?C.muted:C.teal,bold:s!=='none'});
  });
  y+=2*(th+2.6)+.5;
  para(detailed?'Explored = at least one run, or 5 minutes or more of recorded time. Opened only = visited, with no run and under 5 minutes. Coverage describes participation, not mastery.':'Explored = a run or 5+ minutes. Opened only = visited without a run. This is participation, not mastery.',{size:6.8,after:detailed?3:1.5});
  /* insights */
  var ins=insights(Object.assign({},data,{period:Object.assign({},pr,{dayCount:pr.dayCount})}),sum,status);
  var recs=recommend(labs,status);
  if(!detailed&&sum.hasActivity&&recs.length)ins.push('Suggested next step: '+(recs[0].short||recs[0].h)+'.');
  var il=[];ins.forEach(function(t){wrap(t,CW-12,8,false).forEach(function(l,i){il.push({t:l,b:i===0})})});
  var lead2=detailed?4.2:3.45,ih=il.length*lead2+5;h2('Engagement insights',ih+2);
  doc.rect(MX,y,CW,ih,{fill:C.soft,alpha:.55,r:1.5});doc.rect(MX,y,1.1,ih,{fill:C.teal});
  var iy=y+4.6;il.forEach(function(l){if(l.b)doc.circle(MX+5,iy-1,.7,{fill:C.teal});doc.text(l.t,MX+8,iy,{size:8,color:C.ink});iy+=lead2});
  y+=ih+4;
  var cov=[];
  if(data.coverage.eventsFrom&&(!pr.start||data.coverage.eventsFrom>pr.start))cov.push('Events before '+dLong(data.coverage.eventsFrom)+' were not loaded because the event list is limited, so runs and visits for earlier dates may be incomplete.');
  if(data.coverage.usageCapped)cov.push('The time-usage list reached its loading limit, so recorded time may be incomplete.');
  if(!readable)cov.push('Time usage could not be read from the database. Time is shown as n/a (unavailable), which is different from zero.');
  if(pr.start&&pr.start<TIME_SINCE&&readable)cov.push('Learning time is recorded from '+dLong(TIME_SINCE)+'. Earlier dates have visits and runs but no time, so they are not zero time.');
  if(!pr.start&&readable)cov.push('Learning time is recorded from '+dLong(TIME_SINCE)+'. Earlier activity shows visits and runs only.');
  if(lossy(st.name)+lossy(st.email)>0)cov.push('Some characters in the learner\'s name or email are outside the PDF\'s standard font and appear as "?". The original is unchanged in the database.');
  if(!check.ok)cov.push('DATA CHECK FAILED: the summary differs from the detailed records ('+problems.join('; ')+'). Do not rely on this report; refresh the data and generate it again.');
  if(!detailed){
    cov.forEach(function(t){para('Note: '+t,{size:6.8,color:check.ok?C.muted:C.warn,bold:!check.ok,after:1})});
    privacyBlock();
  }else{
    cov.forEach(function(t){para('Note: '+t,{size:6.8,color:check.ok?C.muted:C.warn,bold:!check.ok,after:1})});
    detailedPages();
  }

  /* ----- detailed analytics ----- */
  function detailedPages(){
    newPage(false);
    h2('Daily learning activity',60);
    chart();
    tiles();
    h2('Complete daily activity history',24);
    var drows=daily.slice().reverse().map(function(r){
      return{cells:[dRow(r.day),r.labs.length?r.labs.join(', '):'Not recorded',readable?dur(r.secs):'n/a',String(r.runs),String(r.visits),String(r.downloads)]};
    });
    if(!drows.length)para('No daily records exist for this period. This learner had no recorded activity.',{after:3});
    else{
      drows.push({total:true,bold:true,cells:['Total · '+plural(daily.length,'day'),'',readable?dur(dsum.secs):'n/a',String(dsum.runs),String(dsum.visits),String(dsum.downloads)]});
      table([{label:'Date',w:36},{label:'Labs used',w:62},{label:'Time',w:22,align:'r'},{label:'Runs',w:16,align:'r'},{label:'Visits',w:18,align:'r'},{label:'Downloads',w:24,align:'r'}],drows,{});
      para(check.ok?'Check: the daily records add up to the summary totals on page 1 (time, runs, visits, downloads and days active). Every record in the period is listed.':'Check failed, see the note on page 1.',{size:6.8,color:check.ok?C.teal:C.warn,bold:true,after:2});
    }
    h2('Suggested next steps',22);
    recs.forEach(function(r,i){
      var lines=wrap(r.t,CW-12,7.8,false),hh=lines.length*3.6+9.4;need(hh+1);
      doc.rect(MX,y,CW,hh,{fill:C.white,alpha:.4,stroke:C.line,lw:.3,r:1.5});
      doc.circle(MX+5,y+4.7,2.5,{fill:C.teal});doc.text(String(i+1),MX+5,y+5.7,{size:7,bold:true,color:C.white,align:'c'});
      doc.text(r.h,MX+10,y+4.9,{size:8.4,bold:true,color:C.deep});
      lines.forEach(function(l,li){doc.text(l,MX+10,y+9+li*3.6,{size:7.8,color:C.muted})});
      y+=hh+2;
    });
    para('Suggestions follow the recommended study order of the labs (Neural Network first; CNN and RNN build on it; LSTM and Transformer build on RNN) and are based only on the labs opened in this period. They are not an assessment.',{size:6.8,after:3});
    h2('Metric definitions and data coverage',20);
    var defs=[
      ['Time in labs','Seconds recorded while a lab was open and in use, from '+dLong(TIME_SINCE)+'. It measures participation, not understanding.'],
      ['Lab runs','Times the learner ran a simulation or check inside a lab while signed in.'],
      ['Visits','Times a lab page was opened while signed in.'],
      ['Days active','Days with any recorded visit, run, download or learning time. Events use Pakistan time (Asia/Karachi); time records use the learner\'s own device date.'],
      ['Share of time','A lab\'s recorded time divided by the total recorded time of all labs.'],
      ['Explored / Opened only','Explored: at least one run, or 5+ minutes. Opened only: visited without a run.'],
      ['n/a','Information that could not be read. It is never shown as zero.'],
      ['Scope','Only signed-in activity of this learner. Guest (not signed-in) activity cannot be linked to a person and is excluded.']];
    defs.forEach(function(d){var lines=wrap(d[1],CW-40,7,false);need(lines.length*3.3+1.6);doc.text(d[0],MX,y,{size:7,bold:true,color:C.deep});lines.forEach(function(l,i){doc.text(l,MX+38,y+i*3.3,{size:7,color:C.muted})});y+=lines.length*3.3+1.4});
    y+=3;
    privacyBlock();
  }
  function chart(){
    var today=pr.today,start=pr.start||(daily.length?daily[0].day:today),end=today;
    var by={};daily.forEach(function(r){by[r.day]=r});
    var days=[];
    function addD(k,n){var d=new Date(k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
    for(var k=start;k<=end&&days.length<800;k=addD(k,1))days.push(k);
    var weekly=days.length>62,buckets=[];
    if(!weekly)days.forEach(function(k){var r=by[k];buckets.push({key:k,label:k,v:r?(readable?r.secs/60:r.runs):0,nodata:readable&&k<TIME_SINCE})});
    else{
      var wk={};days.forEach(function(k){var d=new Date(k+'T00:00:00Z'),off=(d.getUTCDay()+6)%7,ws=addD(k,-off);var b=wk[ws]||(wk[ws]={key:ws,label:ws,v:0,nodata:readable&&addD(ws,6)<TIME_SINCE});var r=by[k];if(r)b.v+=readable?r.secs/60:r.runs});
      Object.keys(wk).sort().forEach(function(k){buckets.push(wk[k])});
    }
    var unit=readable?'Minutes':'Lab runs',title=unit+' per '+(weekly?'week (weeks start Monday)':'day')+' · Pakistan time';
    var ch=44,pad={l:12,b:9,t:4},x0=MX+pad.l,pw=CW-pad.l-2,yb;
    need(ch+pad.b+pad.t+12);
    doc.rect(MX,y,CW,ch+pad.b+pad.t+8,{fill:C.white,alpha:.35,stroke:C.line,lw:.3,r:1.5});
    doc.text(title,MX+3,y+4.6,{size:7,bold:true,color:C.deep});
    var gy=y+9;yb=gy+ch;
    var mx=niceMax(Math.max.apply(null,[0].concat(buckets.map(function(b){return b.v}))));
    for(var g=0;g<=4;g++){var gv=mx*g/4,yy=yb-ch*g/4;doc.line(x0,yy,x0+pw,yy,{color:C.line,lw:.2});doc.text(String(Math.round(gv*10)/10),x0-1.5,yy+1,{size:5.8,color:C.muted,align:'r'})}
    var n=buckets.length,slot=pw/n,bw3=Math.min(slot*.7,9),every=Math.max(1,Math.ceil(n/(pw/12)));
    buckets.forEach(function(b,i){
      var cx=x0+slot*(i+.5),h=b.v>0?Math.max(.5,ch*b.v/mx):0;
      if(b.nodata&&!b.v)doc.rect(cx-bw3/2,yb-.8,bw3,.8,{fill:C.grey,alpha:.6});
      else if(h>0)doc.rect(cx-bw3/2,yb-h,bw3,h,{fill:C.teal,r:Math.min(.6,bw3/4)});
      if(i%every===0||i===n-1)doc.text(weekly||n>14?dShort(b.key):String(dparts(b.key).d),cx,yb+3.6,{size:5.8,color:C.muted,align:'c'});
    });
    doc.line(x0,yb,x0+pw,yb,{color:C.muted,lw:.3});
    var note=readable?'Grey stubs mark dates before time recording began ('+dLong(TIME_SINCE)+'): missing data, not zero.':'Time could not be read, so runs are charted instead.';
    doc.text(note,MX+3,y+ch+pad.b+pad.t+6.2,{size:6,color:C.muted});
    y+=ch+pad.b+pad.t+11;
  }
  function tiles(){
    var withTime=daily.filter(function(r){return r.secs>0});
    var best=null;daily.forEach(function(r){var v=readable?r.secs:r.runs;if(v>0&&(!best||v>=(readable?best.secs:best.runs)))best=r});
    var avg=readable&&withTime.length?dsum.secs/withTime.length:null;
    var items=[
      ['MOST ACTIVE STUDY DAY',best?dRow(best.day):'None',best?(readable?dur(best.secs)+' · '+plural(best.runs,'run'):plural(best.runs,'run')):'no activity'],
      ['AVERAGE TIME PER ACTIVE DAY',readable?(avg==null?'No time recorded':dur(avg)):'n/a',readable?(withTime.length?'over '+plural(withTime.length,'day')+' with recorded time':'—'):'time not readable'],
      ['ACTIVE DAYS',String(daily.length),pr.allTime?'since first recorded activity':'of '+plural(pr.dayCount,'day')+' in the period']];
    need(19);var w=(CW-2*3)/3;
    items.forEach(function(it,i){var x=MX+i*(w+3);
      doc.rect(x,y,w,16,{fill:C.white,alpha:.4,stroke:C.line,lw:.3,r:1.5});doc.rect(x,y,w,1,{fill:C.teal,r:.5});
      doc.text(it[0],x+3,y+5,{size:5.8,color:C.muted,sp:.08});
      var vs=11;while(vs>7&&tw(it[1],vs,true)>w-6)vs-=.5;
      doc.text(it[1],x+3,y+10.4,{size:vs,bold:true,color:C.ink});doc.text(it[2],x+3,y+14,{size:6,color:C.muted});
    });
    y+=20;
  }
  function privacyBlock(){
    var q=QRM,qs=detailed?24:15.5,h=qs+(detailed?9:6.5);need(h+(detailed?2:0));
    doc.rect(MX,y,CW,h,{fill:C.white,alpha:.5,stroke:C.softline,lw:.3,r:2,});
    /* QR: dark modules as merged vector rectangles on a white quiet zone */
    var qx=MX+CW-qs-4,qy=y+(detailed?4.5:3.2),mod=qs/(q.size+8);
    doc.rect(qx,qy,qs,qs,{fill:C.white});
    for(var r=0;r<q.size;r++){var c=0;while(c<q.size){if(q.get(c,r)){var s=c;while(c<q.size&&q.get(c,r))c++;doc.rect(qx+(4+s)*mod,qy+(4+r)*mod,(c-s)*mod+.02,mod+.02,{fill:'#000000'})}else c++}}
    doc.link(qx,qy,qs,qs,SITE);
    doc.text('Scan to open Ahsaan Labs',qx+qs/2,qy+qs+(detailed?3.4:2.8),{size:detailed?5.8:5.2,color:C.muted,align:'c'});
    var tx=MX+4,tw2=CW-qs-14;
    doc.text('Privacy notice',tx,y+(detailed?6:5),{size:detailed?8.4:7.6,bold:true,color:C.deep});
    var t='This report contains personal learning data about one student. Share it only with that student and their instructor. It was produced in the administrator\'s browser from the platform\'s records and was not uploaded anywhere by this tool. The QR code and the link lead only to the public Ahsaan Labs home page and carry no personal information. See the privacy policy at '+SITE_SHOW+'/privacy.html.';
    var yy=y+(detailed?10:8.6);wrap(t,tw2,detailed?7:6.3,false).forEach(function(l){doc.text(l,tx,yy,{size:detailed?7:6.6,color:C.muted});yy+=detailed?3.25:2.8});
    doc.text(SITE_SHOW,tx,yy+1.2,{size:7.2,bold:true,color:C.teal});doc.link(tx,yy-1.8,tw(SITE_SHOW,7.2,true),4.6,SITE);
    y+=h+3;
  }

  /* footer on every page, with real page numbers now that the total is known */
  var total=doc.pages.length;
  doc.pages.forEach(function(pg,i){
    doc.pg=pg;
    doc.line(MX,281,MX+CW,281,{color:C.line,lw:.3});
    var t='© 2026 Ahsaan Labs · Asif Ahsaan. The lab source code is open source under the MIT License ('+REPO_SHOW+'). The Ahsaan Labs name and logo identify the platform. This report is confidential personal data of the named learner and must not be shared publicly.';
    wrap(t,128,6.2,false).forEach(function(l,k){doc.text(l,MX,284.6+k*2.7,{size:6.2,color:C.muted})});
    doc.text('Page '+(i+1)+' of '+total,PW-MX,284.6,{size:7.2,bold:true,color:C.deep,align:'r'});
    doc.text(SITE_SHOW,PW-MX,288.4,{size:6.8,color:C.teal,bold:true,align:'r'});
    doc.link(PW-MX-tw(SITE_SHOW,6.8,true),286,tw(SITE_SHOW,6.8,true),3.6,SITE);
    doc.text(reportId,PW-MX,291.8,{size:5.8,color:C.muted,align:'r'});
  });
  return{bytes:serialise(doc),reportId:reportId,pages:total,check:check};
}

window.ReportPDF={generate:generate,makeId:makeId,_qr:qrMake,_recommend:recommend,_status:statusOf};
})();
