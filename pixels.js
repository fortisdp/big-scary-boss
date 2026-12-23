'use strict';

// All art uses integer coordinates. No smoothing between colour blocks.
const ink = '#201b32', paper = '#fff3ce', gold = '#ffce58', ice = '#bcd2e6';
let ctx;
const round = Math.round;
// The interface canvas has one cell per screen pixel. Edges drawn there land on whole
// screen pixels at any window size, so nothing is blurred or doubled by scaling.
let crisp=null;
function sharpen(canvas,width,height){
  crisp=canvas.getContext('2d');
  crisp.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  crisp.imageSmoothingEnabled=false;
  crisp.clearRect(0,0,width,height);
  return crisp;
}
function rect(x,y,w,h,col) {
  ctx.fillStyle = col;
  x=round(x);y=round(y);w=round(w);h=round(h);
  if(ctx===crisp){
    const {a,b,c,d,e,f}=ctx.getTransform();
    if(!b&&!c){
      const left=round(a*x+e),top=round(d*y+f);
      ctx.fillRect((left-e)/a,(top-f)/d,(round(a*(x+w)+e)-left)/a,(round(d*(y+h)+f)-top)/d);
      return;
    }
  }
  ctx.fillRect(x,y,w,h);
}
function line(x,y,X,Y,col,weight=1) {
  x=round(x); y=round(y); X=round(X); Y=round(Y);
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y)) || 1;
  for(let i=0; i<=n; i++) rect(x+(X-x)*i/n,y+(Y-y)*i/n,weight,weight,col);
}
function path(col,w,...points) {
  for(let i=2;i<points.length;i+=2) line(...points.slice(i-2,i+2),col,w);
}
function poly(col,...p) {
  const ys=p.filter((_,i)=>i%2);
  const start=Math.min(...ys),end=Math.max(...ys);
  for(let y=start;y<end;y++) {
    const xs=[];
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
      const a=p[i+1],b=p[j+1];
      if((a<=y && y<b) || (b<=y && y<a)) xs.push(round(p[i]+(y+.5-a)*(p[j]-p[i])/(b-a)));
    }
    xs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i+=2) rect(xs[i-1],y,xs[i]-xs[i-1],1,col);
  }
}
function oval(x,y,rx,ry,col) {
  for(let i=-ry;i<=ry;i++) {
    const w=round(rx*Math.sqrt(1-(i/(ry+.3))**2));
    rect(x-w,y+i,w*2+1,1,col);
  }
}
function box(x,y,w,h,r,col) {
  r=Math.max(0,Math.min(r,Math.floor(w/2),Math.floor(h/2)));
  rect(x,y+r,w,h-r*2,col);
  for(let i=0;i<r;i++) {
    let cut=r-i;
    rect(x+cut,y+i,w-cut*2,1,col);
    rect(x+cut,y+h-i-1,w-cut*2,1,col);
  }
}
function at(x,y,fn,flip=false) {
  ctx.save();
  ctx.translate(round(x),round(y));
  if(flip)ctx.scale(-1,1);
  fn();
  ctx.restore();
}
function both(fn) { at(0,0,()=>fn(-1)); at(0,0,()=>fn(1),true); }
function sprite(x,y,rows,palette,size=1) {
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
    if(palette[c])rect(x+i*size,y+j*size,size,size,palette[c]);
  }));
}
function spark(x,y,col,s=2) {
  rect(x-s,y,2*s+1,1,col); rect(x,y-s,1,2*s+1,col);
  if(s>2)rect(x-1,y-1,3,3,col);
}
function rng(seed) {
  return ()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
}

// Hand-lettered 5×7 pixel alphabet. Each row is a five-bit mask.
const glyphs = {
  '(':[2,4,8,8,8,4,2], ')':[8,4,2,2,2,4,8],
  '#':[10,10,31,10,31,10,10],
  '$':[4,15,20,14,5,30,4],
  '\'':[4,4,8,0,0,0,0],'"':[10,10,20,0,0,0,0],'*':[0,21,14,31,14,21,0],'_':[0,0,0,0,0,0,31],';':[0,4,4,0,4,4,8],
  '=':[0,0,31,0,31,0,0],':':[0,4,4,0,4,4,0], '—':[0,0,0,31,0,0,0],
  '«':[0,0,9,18,9,0,0],'»':[0,0,18,9,18,0,0],'<':[2,4,8,16,8,4,2],'>':[8,4,2,1,2,4,8],
  ' ':[0], '.':[0,0,0,0,0,0,4], ',':[0,0,0,0,0,4,4,8], '!':[4,4,4,4,4,0,4],
  '…':[0,0,0,0,0,0,21], '₽':[15,9,9,15,8,30,8],
  '?':[14,17,1,2,4,0,4], '/':[1,1,2,4,8,16,16], '-':[0,0,0,31,0,0,0],
  '×':[0,17,10,4,10,17,0], '÷':[0,4,0,31,0,4,0], '€':[7,8,30,8,30,8,7], '+':[0,4,4,31,4,4,0], '·':[0,0,0,4,0,0,0], '%':[24,25,2,4,8,19,3],
  '0':[14,17,17,17,17,17,14], '1':[4,12,4,4,4,4,14], '2':[14,17,1,2,4,8,31],
  '3':[31,2,4,2,1,17,14], '4':[2,6,10,18,31,2,2], '5':[31,16,16,30,1,17,14],
  '6':[6,8,16,30,17,17,14], '7':[31,1,2,4,8,8,8], '8':[14,17,17,14,17,17,14],
  '9':[14,17,17,15,1,2,12],
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,14], H:[17,17,17,31,17,17,17], I:[14,4,4,4,4,4,14],
  J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  Б:[31,16,16,30,17,17,30], Г:[31,16,16,16,16,16,16], Д:[6,10,10,10,10,31,17],
  Ё:[10,0,31,16,16,30,16,16,31], Ж:[21,21,21,14,21,21,21], З:[14,17,1,6,1,17,14],
  И:[17,17,19,21,25,17,17], Й:[10,4,17,17,19,21,25,17,17], Л:[7,9,9,9,9,9,17],
  П:[31,17,17,17,17,17,17], У:[17,17,17,15,1,17,14], Ф:[4,14,21,21,21,14,4],
  Ц:[18,18,18,18,18,31,1], Ч:[17,17,17,15,1,1,1], Ш:[21,21,21,21,21,21,31],
  Щ:[21,21,21,21,21,31,1], Ъ:[24,8,8,14,9,9,14], Ы:[17,17,17,29,21,21,29],
  Ь:[16,16,16,30,17,17,30], Э:[14,17,1,7,1,17,14], Ю:[18,21,21,29,21,21,18],
  Я:[15,17,17,15,5,9,17],
  a:[0,0,14,1,15,17,15], b:[16,16,30,17,17,17,30], c:[0,0,14,17,16,17,14],
  d:[1,1,15,17,17,17,15], e:[0,0,14,17,31,16,14], f:[6,9,8,30,8,8,8],
  g:[0,0,15,17,17,17,15,1,14], h:[16,16,30,17,17,17,17], i:[4,0,4,4,4,4,4],
  j:[2,0,2,2,2,2,2,18,12], k:[16,16,18,20,24,20,18], l:[8,8,8,8,8,8,4],
  m:[0,0,26,21,21,21,21], n:[0,0,30,17,17,17,17], o:[0,0,14,17,17,17,14],
  p:[0,0,30,17,17,17,30,16,16], q:[0,0,15,17,17,17,15,1,1], r:[0,0,22,25,16,16,16],
  s:[0,0,15,16,14,1,30], t:[8,8,30,8,8,9,6], u:[0,0,17,17,17,19,13],
  v:[0,0,17,17,17,10,4], w:[0,0,17,17,21,21,10], x:[0,0,17,10,4,10,17],
  y:[0,0,17,17,17,17,15,1,14], z:[0,0,31,2,4,8,31],
  б:[3,12,16,30,17,17,14], в:[0,0,30,17,30,17,30], г:[0,0,31,16,16,16,16],
  д:[0,0,6,10,10,10,31,17], ё:[10,0,14,17,31,16,14], ж:[0,0,21,21,14,21,21],
  з:[0,0,14,17,6,17,14], и:[0,0,17,19,21,25,17], й:[10,4,17,19,21,25,17],
  к:[0,0,17,18,28,18,17], л:[0,0,7,9,9,9,17], м:[0,0,17,27,21,17,17],
  н:[0,0,17,17,31,17,17], п:[0,0,31,17,17,17,17], т:[0,0,31,4,4,4,4],
  у:[0,0,17,17,17,17,15,1,14], ф:[4,4,14,21,21,21,14,4,4], ц:[0,0,18,18,18,18,31,1],
  ч:[0,0,17,17,15,1,1], ш:[0,0,21,21,21,21,31], щ:[0,0,21,21,21,21,31,1],
  ъ:[0,0,24,8,14,9,14], ы:[0,0,17,17,29,21,29], ь:[0,0,16,16,30,17,30],
  э:[0,0,14,17,7,17,14], ю:[0,0,18,21,29,21,18], я:[0,0,15,17,15,9,17]
};
[...'АВСЕНКМОРТХасеорх'].forEach((c,i)=>glyphs[c]=glyphs['ABCEHKMOPTXaceopx'[i]]);
glyphs['\u00a0']=glyphs[' '];
// Capital accents sit above the cap line instead of squeezing the letter.
const rise={'Й':2,'Ё':2};
const font = {};
for(const [char,rows] of Object.entries(glyphs)) {
  const cols = rows.reduce((a,b)=>a|b,0);
  const left=cols?Math.clz32(cols)-27:0;
  const width=cols?5-left-Math.log2(cols&-cols):3;
  const runs=[];
  rows.forEach((row,y)=>{
    let start=-1;
    for(let x=0;x<=5;x++) {
      if(row & (16>>x)) { if(start===-1) start=x; }
      else if(start!==-1){ runs.push([start-left,y-(rise[char]||0),x-start]); start=-1; }
    }
  });
  font[char]={width,runs};
}
function advance(ch,size=1,weight=0) { return ((font[ch]||font['?']).width+1)*size+weight; }
function measure(msg,size=1,weight=0) {
  return [...msg].reduce((n,ch)=>n+advance(ch,size,weight),-size);
}
// Fit a letter to screen pixels: every stem of a given text size gets the same width,
// and steps between diagonal cells are filled with a half-step for a smoother curve.
const fitted=new Map();
function fitGlyph(ch,cx,cy,extra){
  const id=ch+cx+' '+cy+' '+extra;
  let out=fitted.get(id);
  if(out)return out;
  if(fitted.size>6000)fitted.clear();
  out=[];
  const {runs}=font[ch]||font['?'];
  const bar=Math.max(1,round(cy)),stem=Math.max(1,round(cx))+extra;
  const half=Math.max(1,Math.floor(Math.min(bar,stem)/2));
  const X=i=>round(i*cx),Y=j=>round(j*cy);
  const on=(i,j)=>runs.some(([a,b,n])=>b===j&&i>=a&&i<a+n);
  for(const [a,j,n] of runs){
    out.push([X(a),Y(j),X(a+n-1)+stem-X(a),bar]);
    for(let i=a;i<a+n;i++){
      // Close the rounding gap between two cells of one stem.
      if(on(i,j+1)&&Y(j+1)>Y(j)+bar)out.push([X(i),Y(j)+bar,stem,Y(j+1)-Y(j)-bar]);
      if(on(i,j+1))continue;
      for(const s of [-1,1])if(on(i+s,j+1)&&!on(i+s,j)){
        const y=Y(j+1);
        if(s>0)out.push([X(i)+stem,y-half,half,half],[X(i+1)-half,y,half,half]);
        else out.push([X(i)-half,y-half,half,half],[X(i-1)+stem,y,half,half]);
      }
    }
  }
  fitted.set(id,out);
  return out;
}
function label(msg,x,y,col,size=1,align='left',weight=0,tint) {
  const width = measure(msg,size,weight);
  if(align==='center') x-=width/2;
  if(align==='right') x-=width;
  x=round(2*x)/2;
  ctx.fillStyle=col;
  if(ctx===crisp){
    const m=ctx.getTransform(),{a,b,c,d,e,f}=m;
    if(a>0&&d>0&&!b&&!c){
      const cx=size*a,cy=size*d,top=round(d*y+f);
      const extra=weight>.5?round(weight*a):weight?Math.max(1,round(weight*a/2)):0;
      ctx.setTransform(1,0,0,1,0,0);
      [...msg].forEach((ch,i)=>{
        if(tint)ctx.fillStyle=tint[i]||col;
        const left=round(a*x+e);
        for(const [u,v,w,h] of fitGlyph(ch,cx,cy,extra))ctx.fillRect(left+u,top+v,w,h);
        x+=advance(ch,size,weight);
      });
      ctx.setTransform(m);
      return;
    }
  }
  for(const ch of msg){
    for(const [dx,dy,len] of (font[ch]||font['?']).runs)
      ctx.fillRect(x+dx*size,y+dy*size,len*size+weight,size);
    x+=advance(ch,size,weight);
  }
}

// Two marker colours are used in every trainer: terms and numbers. On paper a term also
// gets a highlighter stroke. Verdict colours (green, coral) are never used for them.
const markers={
  paper:{term:'#b02a37',number:'#1b5f96',stroke:'#ffd98c'},
  dark:{term:gold,number:'#91dffa'}
};
// A quarter such as «Q2 22» is a date and D6 is a cell, so they take the colour of numbers.
const markWord=/(?<![\w:])(?![A-Z]\$?\d{1,2}(?![\w$]))(?:e?[A-Z][A-Z0-9]*[A-Z0-9]|[A-Z][a-z]{1,2}[A-Z])(?!\w)/g;
const markNumber=/(?<![\w:,])(?:Q[1-4](?: \d\d)?|[A-Z]\$?\d{1,2}(?::[A-Z]\$?\d{1,2})?|\d+(?:[ \u00a0]\d{3}(?!\d))*(?:,\d+)?(?:[ \u00a0]?[%₽$€])?)(?![\w:])/g;
function markText(msg){
  const list=[];
  for(const [kind,re] of [['term',markWord],['number',markNumber]])
    for(const m of msg.matchAll(re))list.push({kind,start:m.index,end:m.index+m[0].length});
  return list;
}
function richLabel(msg,x,y,col,size=1,align='left',weight=0,marks=markText(msg)){
  const set=col===ink?markers.paper:[paper,'#d4cfec'].includes(col)?markers.dark:null;
  if(!set||!marks.length){label(msg,x,y,col,size,align,weight);return;}
  const width=measure(msg,size,weight),tint=[];
  const left=align==='center'?x-width/2:align==='right'?x-width:x;
  for(const {kind,start,end} of marks){
    for(let i=start;i<end;i++)tint[i]=set[kind];
    if(kind==='term'&&set.stroke){
      const a=left+(start?measure(msg.slice(0,start),size,weight)+size:0);
      rect(a-1,y+2*size,measure(msg.slice(start,end),size,weight)+3,6*size,set.stroke);
    }
  }
  label(msg,x,y,col,size,align,weight,tint);
}
// Which letters of the English phrase make up the abbreviation: Lifetime Value -> LTV.
function termMarks(code,full){
  const out=[],text=full.toUpperCase();
  let pos=0;
  for(const c of code.toUpperCase()){
    const ch=c==='2'?'T':c;
    let hit=-1;
    for(let i=pos;i<text.length&&hit<0;i++)
      if(text[i]===ch&&(!i||/[^A-Z0-9]/.test(text[i-1]))&&!/^AND\b/.test(text.slice(i)))hit=i;
    if(hit<0)hit=text.indexOf(ch,pos);
    if(hit<0)continue;
    out.push(hit);pos=hit+1;
  }
  return out;
}
