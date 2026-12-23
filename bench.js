'use strict';

// The screen of a computer at work. A task there is a line with gaps: a formula over a
// spreadsheet, a query to a database, a pivot table or the plan of a page. The bench shows
// the data, the line, the words for the open gap and what the filled line gives.
const Bench=(()=>{
  // Every gap has its own colour, and the cells it takes are outlined in the same one.
  const tones=[['#cdb0ff','#7a4fc4'],['#ffb86b','#bf6510'],['#ff9fd0','#b53c86'],['#7fdcec','#14808f']];
  const light=i=>tones[i%4][0],deep=i=>tones[i%4][1];
  const blue='#2c5a9c',brown='#87606a',screen='#15172f',frame='#5b6192';
  // From the roomiest look to the tightest: letters of the text and of the line, the height
  // of a chip and of the button. In the last ones the button joins the caption. A bare desk
  // has no name over a single table, and a form gives way to the numbers of its gaps.
  const looks=[[1.5,1.5,34,34],[1.5,1.5,30,30],[1.5,1.25,28,30],[1.25,1.25,26,28],[1.25,1,24,26],[1.25,1,21,0],[1,1,19,0,true],[1,1,17,0,true],[1,1,17,0,true,true]]
    .map(([note,code,chip,foot,tight=false,bare=false])=>({note,code,chip,foot,tight,bare}));
  // Letters of the data, from large to small. The last size stands closer together.
  const sizes=[[1.5],[1.25],[1],[1,true]];

  // ---------- What there is to look at ----------
  const number=(v,digits=2)=>Formula.format(Number(v.toFixed(digits)));
  // A spreadsheet shows a value the way the cell is formatted, a database the way it is stored.
  const shown=(v,percent,digits)=>v===null||v===undefined?'':v.error||(typeof v!=='number'?String(v):percent?number(100*v,digits)+'%':number(v,digits));
  const stored=v=>v===null?'NULL':typeof v==='number'?String(Number(v.toFixed(4))):v;
  function table(name,heads,rows,{notes,foot,show=shown}={}){
    const cells=rows.map(r=>r.map(v=>({text:show(v),number:typeof v==='number',dim:v===null})));
    // A pivot table may have numbers over its columns.
    return {name,heads:heads.map(String),notes,cells,foot:foot?.map(v=>({text:show(v),number:typeof v==='number',bold:true})),
      right:heads.map((_,i)=>cells.some(r=>r[i]?.number))};
  }
  // A spreadsheet with its letters and numbers. The cells to fill are marked with their order.
  function grid(q){
    const [from,to=from]=q.target.split(':').map(Cells.spot),cells=q.sheet.map((row,r)=>row.map((v,c)=>{
      const value=typeof v==='string'&&v[0]==='='?Cells.value(v,q.sheet,Cells.name(r,c)):v;
      return {text:shown(value,q.formats?.[String.fromCharCode(65+c)]==='%'),number:typeof value==='number',bold:!r};
    }));
    const width=Math.max(...cells.map(r=>r.length));
    for(const [r,row] of cells.entries())while(row.length<width)row.push({text:'',bold:!r});
    for(let r=from[0];r<=to[0];r++)cells[r][from[1]].order=r-from[0];
    const own=q.formats?.[String.fromCharCode(65+from[1])]==='%',right=Line.run(q,Line.right(q.line)).cells;
    // A wrong line may leave a word or an error in the column, and that has to fit there too.
    const slips=[...new Set(Line.every(q).flatMap(picks=>Line.run(q,picks).cells).filter(v=>v&&typeof v!=='number').map(v=>shown(v)))];
    return {letters:true,cells,heads:cells[0],own,answers:right,slips,column:from[1],
      right:cells[0].map((_,i)=>cells.slice(1).some(r=>r[i].number)||i===from[1]&&!cells.some((r,k)=>k&&r[i].text)&&right.some(v=>typeof v==='number'))};
  }
  const memo=new WeakMap();
  function sources(q){
    if(!memo.has(q))memo.set(q,q.base?Object.entries(q.base).map(([name,t])=>table(name,t.columns,t.rows,{notes:t.columns.map(c=>q.names?.[c]||''),show:stored})):
      q.target?[grid(q)]:[table('Данные',q.sheet[0],q.sheet.slice(1))]);
    return memo.get(q);
  }
  function views(s){
    const q=s.task,r=s.result,list=sources(q).slice();
    if(q.kind==='report')list.push({name:'Страница',page:true,notes:q.line.includes('Совет: ')});
    else if(r&&!q.target)list.push(r.error?{name:'Ответ',error:r.error}:
      q.base?table('Ответ',r.heads,r.rows,{notes:r.heads.map(c=>q.names?.[c]||''),show:stored}):table('Сводная',r.heads,r.rows,{foot:r.total}));
    return list;
  }
  // The parts of a formula that point at cells, without the words in quotes.
  const areas=text=>(text.replace(/"[^"]*"/g,'').match(/\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?/g)||[]).map(a=>a.split(':').map(Cells.spot)).map(([a,b=a])=>[a,b]);

  // ---------- Tables ----------
  const height=(s,tight)=>round(7*s)+(tight?2:s>1?6:4);
  function measured(v,s,tight){
    const pad=tight?6:s>1?12:9,dy=height(s,tight),n=v.heads.length,texts=v.foot?[...v.cells,v.foot]:v.cells;
    const widths=v.heads.map((head,i)=>{
      const own=Math.max(v.letters?0:measure(head,s,.5),v.notes?measure(v.notes[i],1,0):0,...texts.map(r=>measure(r[i].text,s,r[i].bold?.5:.25)),
        i===v.column?Math.max(...v.answers.map(a=>measure(shown(a,v.own),s,.25)),...v.slips.map(t=>measure(t,1,0)),18*s):0);
      return own>0?own+pad:9;
    });
    const gutter=v.letters?17:0,rows=texts.length+(v.letters?0:1);
    const top=v.letters?tight?9:11:v.notes?tight?7:9:0;
    return {widths,gutter,dy,rows,top,w:gutter+sum(widths)+2,h:top+rows*dy+3,n};
  }
  const sum=list=>list.reduce((a,b)=>a+b,0);
  function paint(v,x,y,w,h,s,tight,run,lines=[]){
    const m=measured(v,s,tight),more=Math.max(0,Math.min(24,(w-m.w)/m.n)),wide=m.widths.map(a=>a+more);
    const dy=Math.max(m.dy,Math.min(m.dy+5,Math.floor((h-m.top-3)/m.rows))),W=round(m.gutter+sum(wide)+2),T=m.top+m.rows*dy+3;
    const left=v.letters?x+round((w-W)/2):x,top=y,start=left+1+m.gutter,at=i=>round(start+sum(wide.slice(0,i)));
    if(v.letters)box(left-1,top,W+2,T+2,3,Learn.edge);
    box(left,top,W,T,2,Learn.page);
    const base=top+1+m.top;
    if(v.letters){
      rect(left+1,top+1,W-2,m.top,'#ecd3a4');rect(left+1,top+1,m.gutter,T-3,'#ecd3a4');
      v.heads.forEach((_,i)=>label(String.fromCharCode(65+i),(at(i)+at(i+1))/2,top+1+round((m.top-7)/2),brown,1,'center',.5));
      for(let k=0;k<m.rows;k++)label(String(k+1),left+1+m.gutter/2,base+k*dy+round((dy-7)/2),brown,1,'center',.25);
      for(let i=0;i<=m.n;i++)rect(at(i)-1,top+1,1,T-3,'#dcbf8b');
      for(let k=0;k<=m.rows;k++)rect(left+1,base+k*dy-1,W-2,1,'#e6cd9c');
    }else{
      rect(left+1,top+1,W-2,m.top+dy-1,'#f3dcae');
      v.heads.forEach((head,i)=>{
        const right=v.right[i],a=right?at(i+1)-4:at(i)+5;
        label(head,a,top+1+round((dy-7*s)/2),ink,s,right?'right':'left',.5);
        if(v.notes)label(v.notes[i],a,top+dy-(tight?0:1),brown,1,right?'right':'left',0);
      });
      for(let k=2;k<=v.cells.length;k+=2)rect(left+1,base+k*dy,W-2,dy,'#f8e5bf');
      if(v.foot)rect(left+1,base+(m.rows-1)*dy-1,W-2,1,'#c79c6b');
    }
    const first=v.letters?0:1;
    [...v.cells,...v.foot?[v.foot]:[]].forEach((row,k)=>row.forEach((c,i)=>{
      const a=at(i),u=at(i+1)-a-1,b=base+(k+first)*dy;
      let {text}=c,color=c.dim?'#b59b86':c.number?blue:c.bold&&v.letters?brown:ink,right=v.letters&&k?c.number:v.right[i];
      if(c.order!==undefined){
        const got=run?.cells?.[c.order],good=run&&Line.same({cells:[got]},{cells:[v.answers[c.order]]});
        rect(a,b,u,dy-1,!run?'#ffe08a':good?'#c6efd2':'#ffd0c0');
        // A long number loses its last digits in a narrow cell, an absurd share keeps only its scale.
        if(run){
          const tries=[2,1,0].map(n=>shown(got,v.own,n)),room=k=>tries.find(t=>measure(t,k,0)<=u-3);
          text=room(s)||room(1)||(v.own&&got>10?'>999%':tries[2]);color=good?'#1f6156':'#a3303c';right=typeof got==='number';
        }
      }
      if(!text)return;
      const own=c.order!==undefined?.5:c.bold?.5:.25,size=measure(text,s,0)<=u-3?s:1;
      label(text,right?a+u-3:a+4,b+round((dy-7*size)/2),color,size,right?'right':'left',measure(text,size,own)<=u-4?own:0);
    }));
    // Outlines of the ranges stand one inside another when they share a corner.
    lines.forEach(({from:[r,c],to:[R,C],color},i)=>{
      const clash=lines.slice(0,i).filter(l=>l.from[1]===c&&l.from[0]===r).length,d=clash;
      if(R>=m.rows||C>=m.n)return;
      const a=at(c)-1+d,b=base+r*dy-1+d,u=at(C+1)-at(c)+1-2*d,z=(R-r+1)*dy+1-2*d;
      rect(a,b,u,2,color);rect(a,b+z-2,u,2,color);rect(a,b,2,z,color);rect(a+u-2,b,2,z,color);
    });
  }
  // What the base says instead of a table.
  function fault(text,x,y,w,h){
    box(x,y,w,h,4,'#70364a');box(x+1,y+1,w-2,h-2,3,'#33182b');
    centerText(text,x+w/2,y+2,w-20,h-6,'#ffc2b0',1.5);
  }

  // ---------- A page of a report ----------
  const colors=['#3b82b5','#9a62c4','#d9952b','#4f9c94','#c2608f','#6f76bd'];
  function pie(cx,cy,r,values){
    const all=sum(values),ends=values.map((_,i)=>sum(values.slice(0,i+1))/all*Math.PI*2);
    for(let y=-r;y<=r;y++){
      const reach=Math.floor(Math.sqrt(r*r-y*y));
      let from=-reach,last=-1;
      for(let x=-reach;x<=reach+1;x++){
        const now=x>reach?-1:ends.findIndex(e=>(Math.atan2(x,-y)+Math.PI*2)%(Math.PI*2)<=e);
        if(now===last)continue;
        if(last>=0)rect(cx+from,cy+y,x-from,1,colors[last%6]);
        from=x;last=now;
      }
    }
  }
  function chart({kind,labels,series,unit,legend,from=0},x,y,w,h){
    const many=series.length>1,said=['тыс. ₽','%','зая.'].includes(unit);
    let top=y;
    // The names of the colours and the unit share the first row.
    if(many||said){
      let a=x+2;
      if(many)series.forEach(([name],i)=>{
        if(kind!=='pie')box(a,top+1,7,6,1,colors[i]);
        const text=legend?name:'?';label(text,a+(kind==='pie'?0:10),top+1,legend?ink:'#a3303c',1,'left',.25);a+=measure(text,1,.25)+(kind==='pie'?10:18);
      });
      if(said)label(unit==='зая.'?'заявки':unit,x+w-2,top+1,brown,1,'right',.25);
      top+=11;
    }
    if(kind==='pie'){
      const whole=Math.min(Math.floor((y+h-top)/2)-1,Math.floor(w/series.length/2)-26),named=whole>=22,r=named?whole-7:whole;
      if(r>5)series.forEach(([,values],i)=>{
        const cx=round(x+w*(i+.5)/series.length),cy=round(top+(y+h-top)/2);
        pie(cx,cy,r,values);
        // The names of the slices stand around a circle that is large enough.
        if(!named)return;
        let a=0;
        const all=sum(values);
        values.forEach((v,k)=>{
          const t=(a+v/2)/all*Math.PI*2;a+=v;
          // A thin slice has no room for a name.
          if(v/all>.06)label(labels[k],cx+Math.sin(t)*(r+3)+(Math.sin(t)<0?-1:1),cy-Math.cos(t)*(r+2)-3,brown,1,Math.sin(t)<0?'right':'left',0);
        });
      });
      return;
    }
    const base=y+h-11,n=labels.length,gutter=from?20:0,step=(w-gutter)/n,mid=i=>x+gutter+step*(i+.5),all=series.flatMap(([,v])=>v);
    // Columns are honest only from zero. A line shows the change and may start higher.
    const most=Math.max(...all),least=kind==='line'?Math.min(...all)*.7:from,room=Math.max(4,base-top-(kind==='line'&&many?5:12)),up=v=>round(Math.max(1,room*(v-least)/(most-least)));
    rect(x+gutter,base,w-gutter,1,'#b98f6b');
    if(from){label(String(from),x+gutter-3,base-6,'#a3303c',1,'right',.5);rect(x+gutter-1,top,1,base-top,'#b98f6b');}
    labels.forEach((name,i)=>label(name,mid(i),base+4,brown,1,'center',measure(name,1,.25)<step-2?.25:0));
    series.forEach(([,values],k)=>{
      const c=colors[k];
      if(kind==='line'){
        values.slice(1).forEach((v,i)=>line(mid(i),base-up(values[i]),mid(i+1),base-up(v),c,2));
        values.forEach((v,i)=>{
          oval(round(mid(i)),base-up(v),3,3,c);
          // In a hollow of the line its figure stands below.
          if(!many)label(number(v),mid(i),base-up(v)+(values[i-1]>v&&values[i+1]>v&&up(v)>14?6:-12),blue,1,'center',.5);
          // Two lines are signed at their ends, and only once where they meet.
          else if((!i||i===n-1)&&!series.slice(0,k).some(([,other])=>Math.abs(up(other[i])-up(v))<8))label(number(v),mid(i)+(i?6:-6),base-up(v)-3,blue,1,i?'left':'right',.5);
        });
      }else{
        const u=Math.min(26,Math.floor((step-6)/series.length)),a=v=>round(mid(v)-u*series.length/2+k*u);
        values.forEach((v,i)=>{
          box(a(i),base-up(v),u-1,up(v),1,c);
          if(measure(number(v),1,.5)<=u+3)label(number(v),a(i)+(u-1)/2,base-up(v)-9,blue,1,'center',.5);
        });
      }
    });
  }
  // The page as the player has planned it. What is not chosen yet stays an empty outline.
  function page(s,x,y,w,h){
    const q=s.task,plan=Line.fields(Line.write(q.line,s.picks)),{head,chart:c,notes}=q.page(plan);
    box(x-1,y,w+2,h+1,3,Learn.edge);box(x,y,w,h-1,2,'#fffaf0');
    const big=h>=120?1.5:1,rows=head?balanced(head,w-16,measure(head,big,.5)<=2*(w-24)?big:1,.5):[],size=rows.length&&measure(rows[0],big,.5)<=w-12&&rows.length*(7*big+3)<=h*.3?big:1;
    const text=head?balanced(head,w-16,size,.5):[],dy=7*size+3;
    if(head)text.forEach((row,i)=>label(row,x+8,y+7+i*dy,ink,size,'left',.5));
    else rect(x+8,y+8,round(w*.6),6,'#eadfce');
    const under=(notes||[]).map(note=>note?balanced(note,w-24,1,.25):['']),foot=under.reduce((a,r)=>a+r.length*10+3,0);
    let v=y+h-6-foot;
    const top=y+9+Math.max(1,text.length)*dy;
    if('График' in plan&&!plan['График']){
      for(let a=x+8;a<x+w-9;a+=6){rect(a,top+2,3,1,'#d8c4a8');rect(a,v-4,3,1,'#d8c4a8');}
      for(let b=top+2;b<v-5;b+=6){rect(x+8,b,1,3,'#d8c4a8');rect(x+w-9,b,1,3,'#d8c4a8');}
    }else chart(c,x+7,top,w-14,v-top-2);
    under.forEach((lines,i)=>{
      const c=i?colors[3]:colors[2];
      rect(x+8,v+1,3,Math.max(1,lines.length)*10-3,lines[0]?c:'#eadfce');
      if(lines[0])lines.forEach((row,k)=>label(row,x+15,v+1+k*10,ink,1,'left',.25));else rect(x+15,v+2,round(w*.5),4,'#eadfce');
      v+=lines.length*10+3;
    });
  }

  // ---------- The data on the desk ----------
  // Two small tables stand side by side. An answer stands under them or behind a tab.
  const tabs=15;
  function groups(list,w,s,tight){
    const data=list.filter(v=>v.cells&&!['Ответ','Сводная'].includes(v.name)),rest=list.filter(v=>!data.includes(v));
    const together=data.length>1&&sum(data.map(v=>measured(v,s,tight).w+6))-6<=w;
    return [...together?[data]:data.map(v=>[v]),...rest.map(v=>[v])];
  }
  // An answer without rows says so in words.
  const silent=v=>v.cells.length?0:16;
  const tall=(group,s,tight,bare)=>Math.max(...group.map(v=>v.page?bare?v.notes?98:56:v.notes?118:96:v.error?40:measured(v,s,tight).h+2+silent(v)));
  const broad=(group,s,tight)=>sum(group.map(v=>v.page||v.error?120:measured(v,s,tight).w+6))-6;
  // The smallest place the data of a task needs. The right answer has to fit there too,
  // and at the end of a task it stands alone.
  function need(q,w,[s,tight],{alone,bare}={}){
    const probe={task:q,result:q.kind==='report'?null:Line.run(q,Line.right(q.line)),picks:[]},list=views(probe),all=groups(alone?list.slice(-1):list,w,s,tight);
    const named=q.target||bare&&all.length===1&&all[0].length===1?0:tabs;
    return {w:Math.max(...all.map(g=>broad(g,s,tight))),h:Math.max(...all.map(g=>tall(g,s,tight,bare)))+named};
  }
  function tab(id,text,x,y,on,c){
    const u=round(measure(text,1,.5))+14;
    box(x,y,u,tabs+2,3,Learn.edge);box(x+1,y+1,u-2,tabs+2,2,on?'#f3dcae':id&&hover===id?'#8a7599':'#5d4c70');
    label(text,x+7,y+5,on?ink:c||Learn.text,1,'left',.5);
    if(id)target(id,text,x,y,u,tabs);
    return u;
  }
  function data(host,x,y,w,h,[size,tight],lines,bare){
    const s=host.sheet,q=s.task,list=views(s);
    if(q.target){
      const v=list[0],T=Math.min(h,measured(v,size,tight).h+2+5*v.cells.length);
      paint(v,x,y+Math.max(0,Math.floor((h-T)/2)),w,T,size,tight,s.result,lines);
      return;
    }
    // Tables of one group share the width. Each lies on its own sheet with a name on top.
    const show=(group,a,b,u,z,named,tabs)=>{
      const wide=group.map(v=>v.page||v.error?u:measured(v,size,tight).w),free=(u-sum(wide)-6*(group.length-1))/group.length;
      let left=a;
      group.forEach((v,i)=>{
        const width=Math.floor(wide[i]+free);
        if(named)tab('',v.name,left+4,b,true);
        if(v.page)page(s,left,b+tabs,width,z);
        else if(v.error)fault(v.error,left,b+tabs,width,Math.min(z,64));
        else{
          // A wrong answer of the base may have more rows than the right one.
          const empty=silent(v),[k,t]=sizes.filter(([k])=>k<=size).find(([k,t])=>{const m=measured(v,k,t);return m.w<=width&&m.h+2+empty<=z;})||[1,true],m=measured(v,k,t);
          const T=Math.min(z,m.h+2+5*v.cells.length+empty);
          box(left-1,b+tabs,width+2,T,3,Learn.edge);box(left,b+tabs,width,T-2,2,'#efd9ac');
          paint(v,left,b+tabs,width,T,k,t);
          if(!v.cells.length)label('Ни одной строки',left+width/2,b+tabs+T-14,'#a3303c',1,'center',.5);
        }
        left+=width+6;
      });
    };
    const all=groups(host.still?list.slice(-1):list,w,size,tight),top=bare&&all.length===1&&all[0].length===1?0:tabs,high=all.map(g=>tall(g,size,tight,bare)+top);
    if(sum(high)+5*(all.length-1)<=h){
      const spare=(h-sum(high)-5*(all.length-1))/all.length;
      let b=y;
      all.forEach((g,i)=>{show(g,x,b,w,high[i]-top+spare,!!top,top);b+=round(high[i]+spare+5);});
      return;
    }
    const now=s.view<0||s.view>=all.length?all.length-1:s.view;
    if(all.length>1){let a=x+4;all.forEach((g,i)=>{a+=tab(host.id+'tab-'+i,g.map(v=>v.name).join(' · '),a,y,i===now)+3;});}
    show(all[now],x,y,w,h-tabs,all.length===1,tabs);
  }

  // ---------- The line ----------
  const words=/^(?:SELECT|DISTINCT|FROM|LEFT|JOIN|ON|WHERE|AND|OR|GROUP|ORDER|BY|HAVING|LIMIT|AS|IN|BETWEEN|IS|NULL|CASE|WHEN|THEN|ELSE|END|ASC|DESC)$/;
  const tint=(bit,after)=>words.test(bit)||/^[A-ZА-Я]{2,}\($/.test(bit)||/^[A-Z]{3,}$/.test(bit)&&after==='('?'#9fb4ff':/^["']/.test(bit)?'#f4c9a0':/^\d/.test(bit)?'#91dffa':paper;
  const form=q=>q.kind==='pivot'||q.kind==='report';
  // The line broken into rows no wider than w. A gap never breaks, a long text does so after
  // a space, a semicolon or a bracket.
  function broken(q,picks,w,s){
    const out=[];
    let row,left;
    const start=a=>{row=[];left=a;out.push(row);};
    const put=(piece,width)=>{
      if(row.length&&left+width>w&&!/^[;,)]/.test(piece.text)){start(8*s);if(piece.text===' ')return;}
      row.push({...piece,x:left,w:width});left+=width;
    };
    start(0);
    for(const p of Line.split(q.line)){
      if(p.options)put({gap:p.gap,text:picks[p.gap]||'?'},measure(picks[p.gap]||'  ?  ',s,.5)+6+2*s);
      else p.text.split('\n').forEach((str,k)=>{
        if(k)start(0);
        for(const bit of str.match(/ |"[^"]*"|'[^']*'|[;,)]+|[^ ;,("')]*\(|[^ ;,("')]+/g)||[])put({text:bit},measure(bit,s,.25)+s);
      });
    }
    return out;
  }
  // The widest filling of every gap. An empty one is wider than a short word.
  function longest(q){
    const wide=word=>measure(word||'  ?  ',1,.5);
    return Line.gaps(q.line).map(list=>['',...list].reduce((a,b)=>wide(b)>wide(a)?b:a));
  }
  const inset=q=>q.target?26:0;
  // Slightly smaller letters are better than a second row with a word or two.
  function letters(q,w,s){
    const rows=n=>broken(q,longest(q),w-14-inset(q),n).length;
    return s===1.5&&!form(q)&&rows(1.25)<rows(1.5)?1.25:s;
  }
  const step=(q,s,{tight,bare})=>round(7*s)+(bare?3:tight?4:form(q)?9:7);
  function codeHeight(q,w,look){
    if(look.bare&&form(q))return 0;
    const s=letters(q,w,look.code),n=form(q)?q.line.split('\n').length:broken(q,longest(q),w-14-inset(q),s).length;
    return n*step(q,s,look)+(look.tight?5:9);
  }
  function code(host,x,y,w,h,look){
    if(!h)return;
    const {tight}=look,{sheet:state,id}=host,q=state.task,open=state.waiting&&!host.still,s=letters(q,w,look.code),dy=step(q,s,look);
    box(x,y,w,h,4,frame);box(x+1,y+1,w-2,h-2,3,screen);
    const slip=state.result&&!state.good?state.slip:-1;
    const gap=(k,text,a,b,u,z)=>{
      const on=open&&state.gap===k,bad=k===slip,hot=hover===id+'gap-'+k,filled=!!state.picks[k];
      box(a,b,u,z,2,bad?Learn.coral:on?gold:hot?paper:filled?deep(k):'#676c9c');box(a+1,b+1,u-2,z-2,1,on||hot?'#2f3157':'#22254a');
      if(open)target(id+'gap-'+k,'Пропуск '+(k+1)+'. '+q.asks[k]+(filled?'. '+text:''),a,b,u,Math.max(10,z));
      return filled?light(k):on?gold:'#a9adcf';
    };
    if(form(q)){
      const rows=q.line.split('\n').map(r=>r.slice(0,r.indexOf(': '))),wide=Math.max(...rows.map(r=>measure(r,s,.25)))+12;
      let k=0;
      const from=y+round((h-rows.length*dy)/2);
      q.line.split('\n').forEach((r,i)=>{
        const b=from+i*dy,value=r.slice(r.indexOf(': ')+2),mid=b+round((dy-7*s)/2);
        label(rows[i],x+8,mid,Learn.text,s,'left',.25);
        const a=x+8+wide,u=w-wide-15;
        if(value[0]!=='['){label(value,a+5,mid,paper,s,'left',.5);return;}
        const n=k++,text=state.picks[n]||'?',c=gap(n,text,a,b+(tight?0:1),u,dy-(tight?1:2));
        const size=[s,1.25,1].find(z=>z<=s&&measure(text,z,.5)<=u-9)||1;
        let short=text;
        while(measure(short,size,.5)>u-8)short=short.slice(0,-2).trimEnd()+'…';
        label(short,a+5,b+round((dy-7*size)/2),c,size,'left',.5);
      });
      return;
    }
    const rows=broken(q,state.picks,w-14-inset(q),s),from=y+round((h-rows.length*dy)/2);
    if(q.target){
      const cell=q.target.split(':')[0],v=y+round(h/2);
      box(x+4,v-7,23,14,2,'#ffe08a');label(cell,x+15.5,v-4,ink,1,'center',measure(cell,1,.5)>19?0:.5);
    }
    rows.forEach((row,j)=>row.forEach((p,i)=>{
      const a=x+7+inset(q)+p.x,b=from+j*dy,mid=b+round((dy-7*s)/2);
      if(p.gap===undefined){label(p.text,a,mid,tint(p.text,row[i+1]?.text?.[0]),s,'left',.25);return;}
      const c=gap(p.gap,p.text,a,b+(tight?0:1),p.w-s,dy-(tight?1:2));
      label(p.text,a+(p.w-s)/2,mid,c,s,'center',.5);
    }));
  }

  // ---------- Words for the open gap ----------
  const verbs=q=>q.target?'Посчитать':q.base?'Выполнить':q.kind==='pivot'?'Собрать':'Показать';
  // Short words stand in one row, long ones under each other.
  const inline=(list,w)=>sum(list.map(v=>measure(v,1,.5)+14))+4*(list.length-1)<=w;
  const deepRows=(list,w,chip)=>list.map(v=>wrap(v,w-24,1,.5).length>1?Math.max(chip,23):chip);
  function trayHeight(q,w,{chip,foot}){
    const list=Line.gaps(q.line).map(v=>inline(v,w)?chip:sum(deepRows(v,w,Math.max(17,chip-8)))+3*(v.length-1));
    return (foot?15:22)+Math.max(...list)+(foot?foot+5:0);
  }
  function tray(host,x,y,w,h,{chip,foot,bare}){
    const s=host.sheet,q=s.task,k=s.gap,list=s.words[k],c=light(k),full=s.picks.every(Boolean),bar=foot?15:22,id=host.id+'check';
    // Without the form its gaps are numbers before the caption.
    const pips=bare&&form(q)?s.picks.length:0,start=pips?pips*14+3:host.invalid?1:11;
    const room=foot?w:w-90,ask=!host.invalid?q.asks[k]:['Сначала заполни все пропуски','Заполни все пропуски'].find(v=>measure(v,1,.5)<=room-start-1)||'Заполни все';
    const middle=foot?5:10;
    for(let i=0;i<pips;i++){
      const own=host.id+'gap-'+i,on=i===k;
      box(x+i*14,y+middle-6,12,12,2,on?gold:s.picks[i]?deep(i):'#676c9c');box(x+i*14+1,y+middle-5,10,10,1,on?'#5a4a2c':'#22254a');
      label(String(i+1),x+i*14+6,y+middle-3,on?gold:light(i),1,'center',.5);target(own,'Пропуск '+(i+1)+'. '+q.asks[i],x+i*14,y+middle-6,13,12);
    }
    if(!host.invalid&&!pips)box(x+1,y+middle-3,6,7,1,c);
    // Beside the button a long caption takes two rows.
    const span=room-start-1,shade=host.invalid?Learn.coral:c,caption=foot||measure(ask,1,.5)<=span?[ask]:wrap(ask,span,1,.25);
    if(caption.length>1)caption.forEach((r,i)=>label(r,x+start,y+2+9*i,shade,1,'left',.25));
    else Learn.title(ask,x+start,y+middle,span,shade,measure(ask,1.5,.5)<=span&&foot?1.5:1,'left');
    const space=h-bar-(foot?foot+5:0),top=y+bar,flat=inline(list,w);
    let common=1.5;
    const place=(i,a,b,u,z)=>{
      const word=list[i],own=host.id+'chip-'+i,on=s.picks[k]===word,hot=hover===own;
      box(a,b+1,u,z-1,4,Learn.edge);box(a,b,u,z-2,3,on||hot?gold:deep(k));box(a+1,b+1,u-2,z-4,2,on?'#5a4a2c':hot?'#584b73':'#352e52');
      rect(a+4,b+1,u-8,1,'#ffffff1f');
      const size=common,rows=wrap(word,u-10,size,.5),dy=7*size+3;
      rows.forEach((row,j)=>label(row,a+u/2,b+round((z-2-rows.length*dy+3)/2)+j*dy,on?gold:hot?paper:c,size,'center',.5));
      target(own,word,a,b,u,z);
      if(host.lead==='chip-'+i)Learn.arrow(a+7,b+round(z/2)-1,gold);
    };
    if(flat){
      const own=list.map(v=>measure(v,1,.5)+14),free=(w-4*(list.length-1)-sum(own))/list.length,z=Math.min(38,space);
      let a=x;
      common=[1.5,1.25].find(n=>n*8<z-5&&list.every((v,i)=>measure(v,n,.5)<=own[i]+free-10))||1;
      list.forEach((_,i)=>{const u=own[i]+free;place(i,round(a),top+Math.floor((space-z)/2),round(a+u)-round(a),z);a+=u+4;});
    }else{
      const own=deepRows(list,w,Math.max(17,chip-8)),free=Math.max(0,Math.min(12,(space-sum(own)-3*(list.length-1))/list.length));
      let b=top+Math.max(0,Math.floor((space-sum(own)-3*(list.length-1)-free*list.length)/2));
      common=[1.5,1.25].find(n=>list.every((v,i)=>measure(v,n,.5)<=w-10&&n*8<own[i]+free-5))||1;
      list.forEach((_,i)=>{const z=own[i]+free;place(i,x,round(b),w,Math.floor(z));b+=z+3;});
    }
    if(foot)Learn.button(id,verbs(q),x,y+h-foot,w,foot,full,undefined,full?1:0);
    else Learn.button(id,verbs(q),x+w-88,y,88,20,full);
  }

  // ---------- The whole desk ----------
  const apart=(q,w,[s,tight])=>!!q.base&&groups(sources(q),w,s,tight).length>1;
  const noteHeight=(text,w,{note:s,tight})=>balanced(text,w-16,s,.25).length*(7*s+3)+(tight?6:11);
  // The largest letters for the data in a place of this size. Two tables of a query are
  // compared all the time, so they stand side by side whenever it is possible at all.
  function sized(q,w,h,look,alone=false){
    const list=sizes.filter(([,tight])=>!tight||look.tight||q.base&&Object.keys(q.base).length>1),split=alone||apart(q,w,sizes.at(-1));
    return list.find(size=>{const own=need(q,w,size,{alone,bare:look.bare});return own.w<=w&&own.h<=h&&(split||!apart(q,w,size));});
  }
  function attempt(q,w,h,look,side,force){
    const gap=look.tight?3:5;
    if(side){
      const wish=sized(q,round(w*.6),999,look)||sizes.at(-1),left=Math.min(round(w*.6),Math.max(round(w*.46),need(q,round(w*.6),wish).w+2)),right=w-left-8;
      const note=noteHeight(q.text,left,look),line=codeHeight(q,right,look),words=trayHeight(q,right,look),size=sized(q,left,h-note-gap,look);
      if(!force&&(!size||right<150||line+gap+words>h))return null;
      return {look,side,left,right,note,line,words,gap,size:size||sizes.at(-1)};
    }
    const note=noteHeight(q.text,w,look),line=codeHeight(q,w,look),words=trayHeight(q,w,look),room=h-note-line-words-(line?3:2)*gap,size=sized(q,w,room,look);
    if(!force&&!size)return null;
    const own=need(q,w,size||sizes.at(-1),{bare:look.bare}).h;
    return {look,side,note,line,words,gap,size:size||sizes.at(-1),data:own,spare:Math.max(0,room-own)};
  }
  let last={};
  // The roomiest look that fits. It depends on the task alone, so nothing jumps under the hand.
  function layout(q,w,h){
    if(last.q===q&&last.w===w&&last.h===h)return last.plan;
    let plan=null;
    for(const look of looks){
      plan=w>=400&&attempt(q,w,h,look,true)||attempt(q,w,h,look,false)||w>=330&&attempt(q,w,h,look,true);
      if(plan)break;
    }
    last={q,w,h,plan:plan||{...attempt(q,w,h,looks.at(-1),w>=400,true),forced:true}};
    return last.plan;
  }
  function outlines(host){
    const s=host.sheet,q=s.task;
    if(!q.target)return [];
    const shownWords=s.picks.map((word,i)=>s.waiting&&i===s.gap&&hover.startsWith(host.id+'chip-')?s.words[i][Number(hover.slice(host.id.length+5))]||word:word);
    return shownWords.flatMap((word,i)=>areas(word||'').map(([from,to])=>({from,to,color:deep(i)})));
  }
  function note(host,x,y,w,h,{note:s}){
    Learn.note(x,y,w,h,host.color,false);
    centerText(host.sheet.task.text,x+w/2,y,w-14,h-3,ink,s,.25);
  }
  function draw(host,x,top,width,bottom){
    const q=host.sheet.task,p=layout(q,width,bottom-top),{look,gap}=p,lines=outlines(host);
    if(p.side){
      const a=x+p.left+8,space=bottom-top,rest=space-p.note-gap,free=space-p.line-gap-p.words,more=Math.min(free,34);
      note(host,x,top,p.left,p.note,look);
      data(host,x,top+p.note+gap,p.left,rest,p.size,lines,look.bare);
      code(host,a,top,p.right,p.line+round((free-more)*.6),look);
      const from=top+p.line+round((free-more)*.6)+gap;
      tray(host,a,from,p.right,bottom-from,look);
      return;
    }
    const more=Math.min(24,round(p.spare*.35)),air=Math.min(8,round(p.spare*.1)),dataH=p.data+p.spare-more-air;
    note(host,x,top,width,p.note+air,look);
    data(host,x,top+p.note+air+gap,width,dataH,p.size,lines,look.bare);
    code(host,x,top+p.note+air+dataH+2*gap,width,p.line,look);
    tray(host,x,bottom-p.words-more,width,p.words+more,look);
  }
  // The checked line: the verdict, what the line has given and why.
  function outcome(host,x,top,width,bottom,{heading,text,button,bright}){
    const s=host.sheet,q=s.task,tint=s.good?Learn.jade:Learn.coral,h=bottom-top,bh=h>235?34:26,foot=bottom-bh+1,side=width>=400;
    Learn.title(heading,x+width/2,top+9,width-2,tint,h>220?2:1.5);
    const start=top+21,area=foot-start-6,still={...host,still:true},u=side?round(width*.44):width,left=side?width-u-8:width,a=side?x+left+8:x;
    const letters=[1.5,1.25,1].find(n=>balanced(text,u-22,n,.25).length*(n*8+3)+12<=area*(side?.55:.34))||1,why=balanced(text,u-22,letters,.25).length*(letters*8+3)+12;
    // The filled line is worth a place only while the data keeps enough of it.
    const options=looks.filter(l=>!l.tight);
    let look,line=0,size;
    if(q.kind!=='report')for(look of options){
      line=codeHeight(q,u,look);size=sized(q,left,side?area:area-why-line-10,look,true);
      if(size&&(!side||line+why+5<=area))break;
      line=0;
    }
    size||=sized(q,left,side?area:area-why-5,looks.at(-1),true)||sizes.at(-1);
    const own=q.kind==='report'?999:need(q,left,size,{alone:true}).h+(q.target?10:16),room=side?area:Math.min(area-why-5-(line?line+5:0),own);
    if(q.kind==='report')page(s,x,start,left,room);
    else data(still,x,start,left,room,size,outlines(host));
    let y=side?start:start+room+5;
    if(line){code(still,a,y,u,line,look);y+=line+5;}
    Learn.note(a,y,u,foot-6-y,tint);
    centerText(text,a+u/2,y+1,u-20,foot-12-y,ink,1.5,.25);
    if(bright??s.good)StudyFX.sweep(a,y,u,foot-6-y);
    Learn.button(button[0],button[1],x,foot,width,bh,true,undefined,1);
  }

  // The figures of a solved task once more, over the question about them or beside it.
  // Returns their height, or nothing when these letters do not fit.
  function figures(host,x,y,w,h,tight=true){
    const s=host.sheet,q=s.task;
    if(q.kind==='report'){page(s,x,y,w,h);return h;}
    const size=sized(q,w,h,looks.at(tight?-1:0),true);
    if(!size)return 0;
    const own=Math.min(h,need(q,w,size,{alone:true}).h+(q.target?10:16));
    data({...host,still:true},x,y,w,own,size,[]);
    return own;
  }

  // The data alone, for a desk where the line is typed by hand.
  function papers(host,x,y,w,h){data(host,x,y,w,h,sized(host.sheet.task,w,h,looks.at(-1))||sizes.at(-1),[]);}

  // ---------- Hands and words ----------
  function press(host,id){
    const s=host.sheet,[kind,n]=id.split('-'),i=Number(n);
    if(kind==='chip'){if(s.fill(i))audio.key();return true;}
    if(kind==='gap'){if(s.open(i))audio.tone(490,620,.1,.07);return true;}
    if(kind==='tab'){s.view=i;audio.tone(420,540,.1,.07);return true;}
    return false;
  }
  function keyboard(s,key){
    const {words,gap,picks}=s;
    if(/^[1-5]$/.test(key)&&Number(key)<=words[gap].length)return 'chip-'+(Number(key)-1);
    if(key==='ArrowLeft'||key==='ArrowRight')return 'gap-'+(gap+(key==='ArrowRight'?1:picks.length-1))%picks.length;
    if(key==='ArrowUp'||key==='ArrowDown'){
      const n=sources(s.task).length+(s.task.kind==='report'||s.result&&!s.task.target?1:0);
      return n>1?'tab-'+((s.view<0?n-1:s.view)+(key==='ArrowDown'?1:n-1))%n:undefined;
    }
    return key==='Enter'?'check':undefined;
  }
  const spoken=v=>v.cells.map(r=>r.map((c,i)=>(v.letters||c.bold?'':v.heads[i]+' ')+c.text).filter(Boolean).join(', ')).join('; ');
  const facts=q=>sources(q).map(v=>(v.name?v.name+'. ':'')+spoken(v)).join('. ');
  function entry(s){
    const q=s.task,last=views(s).at(-1);
    const got=!s.result||q.kind==='report'?'':s.result.error?'Ответ: '+s.result.error+'. ':q.target?'Получилось: '+s.result.cells.map(v=>shown(v)).join(', ')+'. ':'Ответ: '+spoken(last)+'. ';
    return got+'Строка: '+Line.write(q.line,s.picks.map((p,i)=>p||'пропуск '+(i+1))).replaceAll('\n',' ')+'. '+q.asks[s.gap]+': '+s.words[s.gap].join(', ')+'.';
  }
  return {draw,outcome,figures,papers,layout,press,keyboard,facts,entry};
})();
