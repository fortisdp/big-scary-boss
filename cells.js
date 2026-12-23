'use strict';

// A small spreadsheet. Formulas are read and counted for real, with the names of the
// Russian Excel and Google Sheets, so a wrong formula shows the wrong number it would
// show there: a shifted reference, an empty divisor, a silent mistake of a loose search.
const Cells=(()=>{
  class Fault extends Error{}
  const fail=code=>{throw new Fault(code);};
  const errors={zero:'#ДЕЛ/0!',none:'#Н/Д',value:'#ЗНАЧ!',name:'#ИМЯ?',ref:'#ССЫЛКА!'};
  const token=/\s*(?:(\d+(?:,\d+)?)|"([^"]*)"|(\$?[A-Z]\$?\d+)(?::(\$?[A-Z]\$?\d+))?|([А-ЯЁа-яё]+)|(<>|<=|>=|[-+*/&=<>();%]))/y;
  function read(text){
    const out=[];
    token.lastIndex=0;
    while(token.lastIndex<text.length){
      const m=token.exec(text);
      if(!m)fail(errors.name);
      const [,number,string,cell,end,word,sign]=m;
      out.push(number!==undefined?{v:Number(number.replace(',','.'))}:string!==undefined?{v:string}:cell?{cell,end}:word?{word}:{sign});
    }
    return out;
  }
  const spot=name=>{const [,,col,,row]=name.match(/^(\$?)([A-Z])(\$?)(\d+)$/);return [Number(row)-1,col.charCodeAt(0)-65];};
  const name=(row,col)=>String.fromCharCode(65+col)+(row+1);
  // The formula as it reads after it was dragged from one cell to another.
  function drag(text,rows,cols=0){
    return text.replace(/"[^"]*"|(\$?)([A-Z])(\$?)(\d+)/g,(all,lockCol,col,lockRow,row)=>!col?all:
      lockCol+(lockCol?col:String.fromCharCode(col.charCodeAt(0)+cols))+lockRow+(lockRow?row:Number(row)+rows));
  }
  const number=v=>{
    if(v===null||v===undefined||v==='')return 0;
    if(typeof v==='boolean')return Number(v);
    return typeof v==='number'?v:fail(errors.value);
  };
  // Sums of decimals are compared the way a cell shows them, without the last digits of noise.
  const fold=v=>typeof v==='string'?v.toLowerCase():typeof v==='number'?Number(v.toPrecision(14)):v===undefined?null:v;
  function compare(a,b,sign){
    a=fold(a);b=fold(b);
    // An empty cell equals both a zero and an empty text. Any text is greater than any number.
    if(a===null)a=typeof b==='string'?'':0;
    if(b===null)b=typeof a==='string'?'':0;
    const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2,d=rank(a)-rank(b)||(a<b?-1:a>b?1:0);
    return {'=':!d,'<>':!!d,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0}[sign];
  }
  // A condition of СУММЕСЛИ and its family: a value, a text like ">=100" or a mask with a star.
  function matcher(rule){
    if(typeof rule==='string'){
      const [,sign,rest]=rule.match(/^(<>|<=|>=|<|>|=)?(.*)$/s),v=/^-?\d+(,\d+)?$/.test(rest)?Number(rest.replace(',','.')):rest;
      if(sign&&sign!=='=')return x=>(sign==='<>'||typeof x===typeof v)&&compare(x,v,sign);
      if(typeof v==='string'&&/[*?]/.test(v)){
        const mask=new RegExp('^'+v.toLowerCase().replace(/[.+^${}()|[\]\\]/g,'\\$&').replaceAll('*','.*').replaceAll('?','.')+'$','s');
        return x=>typeof x==='string'&&mask.test(x.toLowerCase());
      }
      return x=>x!==null&&x!==''&&fold(x)===fold(v);
    }
    return x=>typeof x===typeof rule&&x===rule;
  }
  const flat=args=>args.flatMap(a=>a?.table?a.table.flat():[a]);
  const alarm=list=>{for(const v of list)if(v instanceof Fault)throw v;return list;};
  const numbers=args=>alarm(flat(args)).filter(v=>typeof v==='number');
  const column=a=>a?.table?a.table.flat():fail(errors.value);
  const total=list=>list.reduce((a,b)=>a+b,0);
  const mean=list=>list.length?total(list)/list.length:fail(errors.zero);
  // The rows of a range where every pair «range; condition» holds.
  function chosen(pairs){
    const ranges=pairs.filter((_,i)=>i%2===0).map(column),rules=pairs.filter((_,i)=>i%2).map(matcher);
    if(ranges.some(r=>r.length!==ranges[0].length))fail(errors.value);
    return ranges[0].map((_,i)=>ranges.every((r,k)=>rules[k](r[i])));
  }
  function picked(range,flags){
    const list=column(range);
    return alarm(list.filter((_,i)=>flags[i])).filter(v=>typeof v==='number');
  }
  const calls={
    СУММ:a=>total(numbers(a)),
    СРЗНАЧ:a=>mean(numbers(a)),
    СЧЁТ:a=>flat(a).filter(v=>typeof v==='number').length,
    МИН:a=>{const n=numbers(a);return n.length?Math.min(...n):0;},
    МАКС:a=>{const n=numbers(a);return n.length?Math.max(...n):0;},
    ОКРУГЛ:([v,n=0])=>{const k=10**number(n);return Math.sign(number(v))*Math.round(Math.abs(number(v))*k*(1+1e-12))/k;},
    СЧЁТЕСЛИ:([range,rule])=>chosen([range,rule]).filter(Boolean).length,
    СУММЕСЛИ:([range,rule,sum=range])=>total(picked(sum,chosen([range,rule]))),
    СРЗНАЧЕСЛИ:([range,rule,sum=range])=>mean(picked(sum,chosen([range,rule]))),
    СЧЁТЕСЛИМН:a=>chosen(a).filter(Boolean).length,
    СУММЕСЛИМН:([sum,...pairs])=>{const flags=chosen(pairs);return column(sum).length===flags.length?total(picked(sum,flags)):fail(errors.value);},
    // An exact search looks at every row. The loose one trusts that the first column is sorted
    // and takes the last key that is not greater.
    ВПР:([key,area,place,loose=true])=>{
      const table=area?.table||fail(errors.value),k=number(place);
      if(k<1)fail(errors.value);
      if(k>table[0].length)fail(errors.ref);
      let row=-1;
      if(!number(loose))row=table.findIndex(r=>r[0]!==null&&compare(r[0],key,'='));
      else for(let a=0,b=table.length-1;a<=b;){
        const mid=(a+b)>>1;
        if(table[mid][0]!==null&&compare(table[mid][0],key,'<=')){row=mid;a=mid+1;}else b=mid-1;
      }
      return row<0?fail(errors.none):table[row][k-1];
    },
    СТРОЧН:([v])=>String(v??'').toLowerCase(),
    СЖПРОБЕЛЫ:([v])=>String(v??'').trim().replace(/ +/g,' ')
  };
  // The value of a formula written in the cell `home` of a sheet, which is a list of rows.
  function evaluate(text,sheet,home=''){
    const list=read(text.replace(/^=/,''));
    let at=0;
    const next=sign=>list[at]?.sign===sign&&!!++at,need=sign=>next(sign)||fail(errors.name);
    function take(row,col){
      if(name(row,col)===home)fail(errors.ref);
      const v=sheet[row]?.[col];
      if(typeof v!=='string'||v[0]!=='=')return v===undefined||v===''?null:v;
      return evaluate(v,sheet,name(row,col));
    }
    function area(from,to){
      const [r,c]=spot(from),[R,C]=spot(to),out=[];
      if(!r&&!R&&from===to)return take(r,c);
      for(let i=Math.min(r,R);i<=Math.max(r,R);i++){
        out.push([]);
        for(let j=Math.min(c,C);j<=Math.max(c,C);j++){
          let v;
          // A fault inside a range waits there: a search for errors may still use it.
          try{v=take(i,j);}catch(e){if(!(e instanceof Fault)||name(i,j)===home)throw e;v=e;}
          out.at(-1).push(v);
        }
      }
      return {table:out};
    }
    const single=v=>v?.table?fail(errors.value):v;
    function atom(){
      const t=list[at++];
      if(!t)fail(errors.name);
      if('v' in t)return t.v;
      if(t.cell)return t.end?area(t.cell,t.end):take(...spot(t.cell));
      if(t.sign==='('){const v=both();need(')');return v;}
      if(t.sign==='-')return -number(single(power()));
      if(!t.word)fail(errors.name);
      if(['ИСТИНА','ЛОЖЬ'].includes(t.word)&&list[at]?.sign!=='(')return t.word==='ИСТИНА';
      if(t.word!=='ЕСЛИ'&&t.word!=='ЕСЛИОШИБКА'&&!calls[t.word]||!next('('))fail(errors.name);
      // The branches of a condition are read as text first: only one of them is counted.
      const args=[];
      if(!next(')')){
        do{
          const from=at;
          let v;
          try{v=both();}catch(e){
            if(!(e instanceof Fault)||!t.word.startsWith('ЕСЛИ'))throw e;
            v=e;at=from;
            for(let deep=0;at<list.length&&(deep||![';',')'].includes(list[at].sign));at++)deep+=list[at].sign==='('?1:list[at].sign===')'?-1:0;
          }
          args.push(v);
        }while(next(';'));
        need(')');
      }
      const sure=v=>{if(v instanceof Fault)throw v;return v===undefined?0:single(v);};
      if(t.word==='ЕСЛИОШИБКА')return args[0] instanceof Fault?sure(args[1]):single(args[0]);
      if(t.word==='ЕСЛИ'){
        const test=sure(args[0]);
        if(typeof test==='string')fail(errors.value);
        return test?sure(args[1]):args.length>2?sure(args[2]):false;
      }
      if(!args.length)fail(errors.none);
      return calls[t.word](args);
    }
    function power(){let v=atom();while(next('%'))v=number(single(v))/100;return v;}
    function chain(part,signs){
      return ()=>{
        let v=part();
        while(list[at]&&signs[list[at].sign]){const act=signs[list[at++].sign];v=act(single(v),single(part()));}
        return v;
      };
    }
    const product=chain(power,{'*':(a,b)=>number(a)*number(b),'/':(a,b)=>number(b)?number(a)/number(b):fail(errors.zero)});
    const sum=chain(product,{'+':(a,b)=>number(a)+number(b),'-':(a,b)=>number(a)-number(b)});
    const joined=chain(sum,{'&':(a,b)=>String(a??'')+String(b??'')});
    const both=chain(joined,Object.fromEntries(['=','<>','<','>','<=','>='].map(s=>[s,(a,b)=>compare(a,b,s)])));
    const v=single(both());
    if(at<list.length)fail(errors.name);
    return typeof v==='number'?Number(v.toPrecision(12)):v;
  }
  // The same without exceptions: a fault becomes its code, as a cell would show it.
  function value(text,sheet,home){
    try{return evaluate(text,sheet,home);}
    catch(e){if(e instanceof Fault)return {error:e.message};throw e;}
  }
  // A formula written in the first cell of a range and dragged through all of it.
  function fill(text,sheet,range){
    const [from,to=from]=range.split(':'),[r,c]=spot(from),[R]=spot(to);
    return Array.from({length:R-r+1},(_,i)=>value(drag(text,i),sheet,name(r+i,c)));
  }
  // A pivot table: what stands in the rows and the columns, what is counted and how.
  const ways={Сумма:total,Среднее:mean,Количество:list=>list.length,Максимум:list=>Math.max(...list)};
  function pivot([heads,...rows],{row,column:across='',value:what,way}){
    const at=h=>heads.indexOf(h),keys=k=>[...new Set(rows.map(r=>r[at(k)]))].sort((a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'ru'));
    const cell=list=>{
      const v=list.map(r=>r[at(what)]);
      if(!v.length)return null;
      return way!=='Количество'&&v.some(x=>typeof x!=='number')?0:ways[way](v);
    };
    const own=keys(row),tops=across?keys(across):[];
    const sum=Number(way==='Среднее'||way==='Максимум'?0:1);
    const body=own.map(k=>{
      const mine=rows.filter(r=>r[at(row)]===k);
      return [k,...tops.map(t=>cell(mine.filter(r=>r[at(across)]===t))),...(!across||sum?[cell(mine)]:[])];
    });
    const all=['Итого',...tops.map(t=>cell(rows.filter(r=>r[at(across)]===t))),...(!across||sum?[cell(rows)]:[])];
    return {heads:[row,...tops,...(!across?[way]:sum?['Итого']:[])],rows:body,total:all};
  }
  return {value,fill,drag,pivot,spot,name,errors};
})();
if(typeof module!=='undefined')module.exports=Cells;
