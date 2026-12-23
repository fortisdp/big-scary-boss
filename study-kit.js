'use strict';

// Native pixels for the journal, loose notes and tactile controls in every lesson.
const Learn=(()=>{
  const base='#231e39',edge='#120f28',plum='#362e51',slate='#41395e',text='#d4cfec';
  const jade='#83e5bd',coral='#ff9c80',sky='#91dffa',page='#fff1cd',berry='#993f48';
  function frame(x,y,w,h,c=gold){
    box(x-1,y+2,w+2,h+2,7,'#120f24b5');
    box(x,y,w,h,6,edge);
    box(x+1,y+1,w-2,h-3,5,'#655477');
    box(x+2,y+2,w-4,h-5,4,base);
    rect(x+6,y+2,w-12,1,'#947590');
    for(const a of [x+5,x+w-6]){
      rect(a-1,y+2,3,1,c);rect(a,y+1,1,3,c);
      rect(a-1,y+h-4,3,1,'#8c7386');
    }
  }
  // A sheet of paper. Its corner is folded, unless a table reaches down there.
  function note(x,y,w,h,c=gold,fold=true){
    box(x,y+2,w,h,5,edge);box(x,y,w,h,4,'#de996a');
    box(x,y,w,h-3,4,page);rect(x+4,y,w-8,1,'#fffadc');
    if(!fold)return;
    poly('#f0bd82',x+w-15,y+h-3,x+w-2,y+h-16,x+w-2,y+h-4);
    poly(c,x+w-14,y+h-3,x+w-14,y+h-14,x+w-2,y+h-14);
    rect(x+w-14,y+h-14,11,1,'#fff6cb');
  }
  function tick(x,y,c=jade){
    path(c,2,x-5,y-1,x-2,y+2,x+4,y-4);
  }
  function arrow(x,y,c,dir=1){
    path(c,2,x-2*dir,y-4,x+2*dir,y,x-2*dir,y+4);
  }
  function star(x,y,c=gold){
    at(x,y,()=>{
      poly('#b4583e',0,-8,3,-2,9,0,5,4,5,10,0,7,-6,10,-5,4,-9,-1,-3,-2);
      poly(c,0,-9,3,-3,9,-2,4,2,5,8,0,5,-6,8,-5,2,-9,-2,-3,-3);
      rect(-4,-2,4,2,paper);rect(-1,-5,1,4,paper);
    });
  }
  function book(x,y,c=gold){
    at(x,y,()=>{
      both(()=>{
        path(edge,3,-12,-7,-11,8,-3,8,0,10);
        poly(c,-12,-7,0,-4,0,10,-4,8,-12,8);
        poly(paper,-10,-9,-4,-9,0,-7,0,7,-4,5,-10,5);
        for(let i=0;i<3;i++)rect(-8,-6+i*3,5-i%2,1,'#bf8369');
      });
      rect(0,-7,1,14,'#da9875');rect(5,-9,3,10,'#ed655c');
    });
  }
  function leaf(x,y,c=jade){
    at(x,y,()=>{
      poly('#23645b',-9,-3,-3,-4,1,1,4,-5,11,-7,9,0,2,5,-4,5);
      poly(c,-10,-5,-4,-5,0,-1,3,4,-6,2);
      poly(c,0,2,3,-4,10,-7,9,-2,5,2,1,4);
      path('#fff8c1',1,-6,-3,1,3,6,-3);
    });
  }
  function cup(x,y,t=0){
    at(x,y,()=>{
      oval(0,9,14,3,'#bb7050');oval(0,8,14,2,paper);
      oval(9,0,5,5,'#347c75');oval(9,0,3,3,page);
      box(-10,-4,20,13,4,'#285560');box(-9,-5,17,12,4,'#57b49a');
      rect(-6,0,2,4,'#bff7ca');oval(0,-5,10,3,'#fff8dc');oval(0,-5,8,2,'#894646');
      rect(-4,-6,7,1,'#e69353');
      for(const i of [-3,2])for(let j=0;j<7;j++)rect(i+Math.sin(t/245+j*.69+i),-10-j,1,1,'#f0a56c');
    });
  }
  // Small landscape print, clipped to the page so it never touches the copy.
  function hills(x,y,w,h,t){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    at(x+w,y+h,()=>{
      oval(-40,-h*.48,round(h*.4),round(h*.4),'#ffbd75');
      for(let j=0;j<3;j++)rect(-72,-h*.38+j*5,66,1,page);
      poly('#ec9372',-124,0,-79,-h*.43,-65,-h*.31,-23,-h*.59,0,-h*.35,0,0);
      poly('#b85e6c',-114,0,-85,-h*.22,-67,-h*.18,-21,-h*.41,0,-h*.21,0,0);
      poly('#624268',-75,0,-51,-h*.22,-33,-h*.13,-9,-h*.29,0,-h*.24,0,0);
      for(const [a,b] of [[-82,-h*.74],[-64,-h*.84],[-72,-h*.62]]){
        const d=round(1.4*Math.sin(t/360+a));path('#934d5a',1,a-3,b-d,a,b+1,a+3,b-d);
      }
      const top=-round(.24*h);
      rect(-33,top,16,-top,'#493252');
      for(let j=0;j<3;j++){
        const b=top-j*round(h*.13),r=14-j*2;
        rect(-34+j*2,b-1,18-j*4,8,'#593050');
        for(let i=-1;i<=1;i++)rect(-26+i*3,b+2,2,3,'#ffcb73');
        poly('#352945',-25-r,b-4,-26-r,b,-25,b-8,-24+r,b,-25+r,b-4,-26+r,b+1,-25-r,b+1);
        rect(-25-r,b,2*r,2,'#352945');
      }
      rect(-26,top-10-2*round(h*.13),2,6,'#352945');
      for(const i of [0,1,2,3]){
        const a=-i*13-4;
        oval(a,-3,10-i,round(6+i%2*3),'#382944');
      }
    });
    ctx.restore();
  }
  function button(id,caption,x,y,w,h=27,primary=false,aria=caption,dir=0){
    const on=hover===id;
    const face=primary?(on?'#ffdf86':'#ffbe58'):(on?'#5a507b':slate);
    const c=primary?base:on?gold:paper;
    box(x,y+1,w,h,4,edge);
    box(x,y,w,h-1,4,primary?'#b45343':'#201c36');
    box(x,y,w,h-4,4,primary?'#ff9849':on?'#c29eb0':'#78638c');
    box(x+1,y+1,w-2,h-6,3,face);
    rect(x+4,y+1,w-8,1,primary?'#fff2a4':'#9684ac');
    const arrowOn=dir&&measure(caption,1.5,.5)<w-28;
    const size=[1.5,1.25].find(n=>measure(caption,n,.5)<w-11)||1;
    const cy=y+round(h/2)-2;
    if(caption)label(caption,x+w/2-(arrowOn?dir*5:0),cy-round(3.5*size),c,size,'center',.5);
    if(arrowOn||!caption)arrow(!caption?x+w/2:dir>0?x+w-13:x+11,cy-1,c,dir);
    target(id,aria,x,y,w,h);
  }
  function row(id,x,y,w,h,c,active=false){
    const hot=hover===id;
    box(x,y+1,w,h-1,4,edge);box(x,y,w,h-2,4,hot?gold:active?c:'#645577');
    box(x+1,y+1,w-2,h-4,3,hot?'#584b73':active?'#274950':plum);
    rect(x+4,y+1,w-8,1,hot?'#ffd79066':'#ffffff13');
    rect(x+1,y+5,2,h-12,hot?gold:c);
  }
  function bar(x,y,width,n,total,c=jade,height=4){
    box(x,y,width,height,1,'#534863');
    const size=Math.min(width,round(width*n/total));
    if(size>0){
      box(x,y,size,height,1,c);
      if(size>3)rect(x+1,y,size-2,1,'#fffcb16b');
    }
  }
  function title(str,x,y,width,c=paper,max=1.5,align='center'){
    const size=[max,1.5,1.25].find(n=>n<=max&&measure(str,n,.5)<=width)||1;
    label(str,x,y-round(size*3.5),c,size,align,.5);
  }
  function pill(str,x,y,c=gold){
    const w=round(measure(str,1,.5))+14;
    box(x,y,w,15,3,c);label(str,x+7,y+4,base,1,'left',.5);
    return w;
  }
  // How many cards are waiting to be repeated.
  function count(x,y,n){
    oval(x,y,7,7,edge);oval(x,y,6,6,'#e8614a');label(n>9?'9+':String(n),x,y-3,paper,1,'center',n>9?0:.5);
  }
  // A letter, closed or already opened, and the computer it has come to.
  function mail(x,y,c=gold,opened=false){
    at(x,y,()=>{
      if(opened){
        poly(edge,-9,-2,0,-9,9,-2,9,8,-9,8);poly(c,-8,-1,0,-8,8,-1,8,7,-8,7);
        rect(-5,-4,10,8,paper);for(let i=0;i<3;i++)rect(-3,-2+i*2,6-i%2*2,1,'#c79179');
        poly(c,-8,0,0,5,8,0,8,7,-8,7);
      }else{
        box(-9,-6,18,13,2,edge);box(-8,-5,16,11,1,c);path('#5a3745',1,-7,-4,0,2,7,-4);
      }
    });
  }
  function laptop(x,y,c=paper){
    box(x-7,y-6,14,10,2,c);rect(x-5,y-4,10,6,'#1d2140');rect(x-3,y-2,4,1,c);rect(x-3,y,6,1,c);
    rect(x-9,y+4,18,2,c);
  }
  function keyCap(id,caption,x,y,w,h,pressed=false,bad=false,special=false){
    const on=hover===id,c=pressed?(bad?coral:jade):on?'#645774':special?'#564257':'#413856';
    const shift=pressed?2:0;
    box(x,y+1,w,h-1,4,edge);
    box(x,y+shift,w,h-3-shift,3,on?gold:pressed?c:'#7e6b91');
    box(x+1,y+1+shift,w-2,h-5-shift,2,c);
    const cy=round(y+(h-3)/2)+shift;
    if(caption==='Backspace'){
      const m=round(x+w/2),col=pressed?base:gold;
      path(col,1,m-9,cy,m-4,cy-6,m+8,cy-6,m+8,cy+5,m-4,cy+5,m-9,cy);
      line(m,cy-3,m+4,cy+1,col,2);line(m+4,cy-3,m,cy+1,col,2);
    }else title(caption,x+w/2,cy,w-2,pressed?base:special?gold:paper,h>=29?2:1.5);
    target(id,caption==='Backspace'?'Стереть цифру':caption==='-'?'Сменить знак':caption,x,y,w,h);
  }
  // A small table on paper: names on the left, figures in columns on the right.
  // Columns share one width while it fits, and stand closer together on a narrow sheet.
  // Returns the bottom edge.
  function sheet({heads,rows},left,right,top,dy){
    const n=heads.length,sum=list=>list.reduce((a,b)=>a+b,0),names=size=>Math.max(...rows.map(r=>measure(r[0],size,.25)));
    const widths=size=>heads.map((h,i)=>Math.max(measure(h,1,.5),...rows.map(r=>measure(r[i+1],size,.5))));
    // Large letters while they fit, then only the numbers are large, then nothing is.
    const free=([t,s])=>right-left-names(t)-sum(widths(s));
    const fit=(dy>=17?[[1.5,1.5],[1,1.5]]:[]).find(pair=>free(pair)>=11*n)||[1,1],[t,size]=fit;
    const gap=Math.max(4,Math.min(11,free(fit)/n)),own=widths(size).map(w=>w+gap),most=Math.max(...own);
    const wide=n*most<=right-left-names(t)?own.map(()=>most):own,column=i=>right-sum(wide.slice(i+1));
    heads.forEach((s,i)=>label(s,column(i),top,'#87606a',1,'right',.5));
    rows.forEach((r,j)=>{
      const v=top+10+j*dy;
      if(j%2===0)box(left-5,v,right-left+10,dy-1,2,'#f3d9a866');
      label(r[0],left,v+round((dy-7*t)/2),ink,t,'left',.25);
      r.slice(1).forEach((s,i)=>label(s,column(i),v+round((dy-7*size)/2),'#2c5a9c',size,'right',.5));
    });
    return top+10+dy*rows.length;
  }
  // One of several answers: its number, the words and a tap area over the whole row.
  // Letters of one size for all the answers: a long one in small print would give itself away.
  const even=(list,w,h)=>Math.min(...list.map(words=>fitting(words,w<150?w-31:w-55,h-4)));
  function choice(id,index,words,x,y,w,h,c,size=1.5){
    const on=hover===id,cy=y+round(h/2)-1,r=Math.min(9,Math.floor((h-5)/2)),slim=w<150,a=x+(slim?14:17);
    row(id,x,y,w,h,c);
    box(a-r,cy-r,2*r,2*r,3,on?gold:edge);
    title(String(index+1),a,cy,15,on?base:c,1);
    if(slim)centerText(words,x+26+(w-30)/2,y+1,w-31,h-4,on?gold:paper,size);
    else centerText(words,x+31+(w-49)/2,y+1,w-55,h-4,on?gold:paper,size);
    target(id,words,x,y,w,h);
  }
  return {base,edge,plum,slate,text,jade,coral,sky,page,berry,frame,note,book,cup,star,tick,leaf,
    button,arrow,bar,row,title,pill,hills,count,mail,laptop,keyCap,sheet,choice,even};
})();

if(typeof module!=='undefined')module.exports=Learn;

// Reward bursts are painted behind the journal, never over its question or controls.
const StudyFX=(()=>{
  let stamp=-Infinity,owner='',major=false;
  function earn(big=false){
    owner=mode;stamp=clock;major=big;
    audio.reward(big);
    dirty=true;
  }
  function age(){return mode===owner&&!reduced.matches?clock-stamp:Infinity;}
  function active(){return age()<(major?1740:880);}
  function draw(cx,cy,scale){
    if(!active())return;
    const ms=age(),seed=rng(701),reach=round((major?80:64)*scale);
    const duration=major?1.65:.82;
    for(let i=0;i<(major?47:18);i++){
      const t=ms/1000-seed()*.21,s=i%2?1:-1;
      const dx=reach*(.28+.55*seed()+t*(.32+seed()*.54));
      const dy=reach*(.24+seed()*.31-t*(1.4+seed()*2.4)+t*t*2.17);
      if(t<=0||t>=duration)continue;
      const x=cx+s*dx,y=cy+dy,col=[gold,paper,mint,'#ff9f7d','#95dcff'][i%5];
      if(Math.abs(x-cx)<34*scale&&Math.abs(y-cy)<29*scale)continue;
      const size=2+round(2*Math.sin(Math.PI*t/duration));
      if(i%3)spark(x,y,col,size);else rect(x,y,size,2+Math.sin(14*t+i),col);
    }
  }
  function sweep(x,y,w,h){
    const t=age()/670;
    if(t>=1)return;
    const a=round(x+4+(w-9)*t);
    for(let i=0;i<3;i++)spark(a+(i-1)*4,i===1?y+h-2:y+2,i?paper:gold,2+i);
  }
  return {active,earn,draw,sweep};
})();
