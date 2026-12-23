'use strict';

// A small database that understands enough SQL for the work tasks: SELECT, JOIN, WHERE,
// GROUP BY, HAVING, ORDER BY, LIMIT and CASE. It counts for real and is as strict as
// PostgreSQL, so a wrong query brings wrong rows or a plain message, as it would at work.
const Query=(()=>{
  class Fault extends Error{}
  const fail=text=>{throw new Fault(text);};
  const words='SELECT DISTINCT FROM JOIN LEFT INNER ON WHERE AND OR NOT GROUP ORDER BY HAVING LIMIT AS ASC DESC IN BETWEEN IS NULL LIKE CASE WHEN THEN ELSE END'.split(' ');
  const totals=['COUNT','SUM','AVG','MIN','MAX'],plain=['ROUND','LOWER','UPPER','TRIM','COALESCE'];
  const token=/\s*(?:(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|([A-Za-z_]\w*)|(<>|!=|<=|>=|[-+*\/=<>(),.;]))/y;
  function read(text){
    const out=[];
    token.lastIndex=0;
    text=text.trimEnd();
    while(token.lastIndex<text.length){
      const from=token.lastIndex,m=token.exec(text);
      if(!m)fail('Непонятный знак: '+text.slice(from).trim().slice(0,8));
      const [,number,string,word,sign]=m,big=word?.toUpperCase();
      out.push(number!==undefined?{number}:string!==undefined?{string:string.replaceAll("''","'")}:
        word?words.includes(big)?{key:big}:{word}:{sign:sign==='!='?'<>':sign});
    }
    return out;
  }
  // ---------- The query as a tree ----------
  function parse(text){
    const list=read(text);
    let at=0;
    const peek=()=>list[at]||{},key=k=>peek().key===k&&!!++at,sign=s=>peek().sign===s&&!!++at;
    const shown=()=>{const t=peek();return t.key||t.word||t.sign||(t.number??(t.string===undefined?'':"'"+t.string+"'"));};
    const lost=()=>fail(at<list.length?'Ошибка рядом с '+shown():'Запрос не закончен');
    const need=ok=>ok||lost(),name=()=>peek().word?list[at++].word:lost();
    function primary(){
      const t=peek();
      if(t.number!==undefined){at++;return {is:'value',v:Number(t.number),real:t.number.includes('.')};}
      if(t.string!==undefined){at++;return {is:'value',v:t.string};}
      if(key('NULL'))return {is:'value',v:null};
      if(sign('(')){const e=either();need(sign(')'));return e;}
      if(sign('-'))return {is:'minus',a:primary()};
      if(key('CASE')){
        const when=[];
        while(key('WHEN')){const test=either();need(key('THEN'));when.push([test,either()]);}
        need(when.length);
        const other=key('ELSE')?either():{is:'value',v:null};
        need(key('END'));
        return {is:'case',when,other};
      }
      const first=name();
      if(sign('(')){
        const call=first.toUpperCase();
        if(!totals.includes(call)&&!plain.includes(call))fail('Нет такой функции: '+first);
        if(call==='COUNT'&&sign('*')){need(sign(')'));return {is:'total',call,star:true};}
        const distinct=key('DISTINCT'),args=[either()];
        while(sign(','))args.push(either());
        need(sign(')'));
        return totals.includes(call)?{is:'total',call,distinct,a:args[0]}:{is:'call',call,args};
      }
      if(sign('.'))return {is:'column',table:first,name:name()};
      return {is:'column',name:first};
    }
    const chain=(part,signs)=>()=>{
      let a=part();
      while(signs.includes(peek().sign)){const op=list[at++].sign;a={is:'sum',op,a,b:part()};}
      return a;
    };
    const sum=chain(chain(primary,['*','/']),['+','-']);
    function test(){
      if(key('NOT'))return {is:'not',a:test()};
      const a=sum();
      if(key('IS')){const no=key('NOT');need(key('NULL'));return {is:'empty',a,no};}
      const no=key('NOT');
      if(key('IN')){
        need(sign('('));
        const set=[sum()];
        while(sign(','))set.push(sum());
        need(sign(')'));
        return {is:'in',a,set,no};
      }
      if(key('BETWEEN')){const from=sum();need(key('AND'));return {is:'between',a,from,to:sum(),no};}
      if(no)lost();
      if(['=','<>','<','>','<=','>='].includes(peek().sign)){const op=list[at++].sign;return {is:'compare',op,a,b:sum()};}
      return a;
    }
    const logic=(part,word)=>()=>{let a=part();while(key(word))a={is:word==='AND'?'and':'or',a,b:part()};return a;};
    const either=logic(logic(test,'AND'),'OR');
    function item(){
      if(sign('*'))return {star:true};
      const e=either();
      return {e,as:key('AS')?name():peek().word?name():''};
    }
    const list1=part=>{const out=[part()];while(sign(','))out.push(part());return out;};
    const source=()=>{const table=name();return {table,as:key('AS')?name():peek().word?name():table};};
    need(key('SELECT'));
    const q={distinct:key('DISTINCT'),items:list1(item)};
    need(key('FROM'));
    q.from=source();q.joins=[];
    for(;;){
      const left=key('LEFT');
      if(!left)key('INNER');
      if(!key('JOIN')){if(left)lost();break;}
      const to=source();
      need(key('ON'));
      q.joins.push({...to,left,on:either()});
    }
    if(key('WHERE'))q.where=either();
    if(key('GROUP')){need(key('BY'));q.group=list1(sum);}
    if(key('HAVING'))q.having=either();
    if(key('ORDER')){need(key('BY'));q.order=list1(()=>{const e=sum(),desc=key('DESC');if(!desc)key('ASC');return {e,desc};});}
    if(key('LIMIT')){need(peek().number!==undefined);q.limit=Number(list[at++].number);}
    sign(';');
    if(at<list.length)lost();
    return q;
  }
  // ---------- Values ----------
  const whole=Number.isInteger;
  const truth=v=>v===null?null:typeof v==='string'?fail("Текст '"+v+"' ни с чем не сравнили"):typeof v==='number'?v!==0:v;
  function compare(a,b){
    if(a===null||b===null)return null;
    if(typeof a!==typeof b)fail('Число сравнивают с числом, а текст с текстом');
    return a<b?-1:a>b?1:0;
  }
  const signs={'=':d=>d===0,'<>':d=>d!==0,'<':d=>d<0,'>':d=>d>0,'<=':d=>d<=0,'>=':d=>d>=0};
  const both=(a,b)=>a===false||b===false?false:a===null||b===null?null:true;
  const any=(a,b)=>a===true||b===true?true:a===null||b===null?null:false;
  const flip=v=>v===null?null:!v;
  const digits=v=>typeof v==='number'?v:fail('С текстом так не посчитать');
  const children=e=>[e.a,e.b,e.from,e.to,e.other,...(e.args||[]),...(e.set||[]),...(e.when||[]).flat()].filter(Boolean);
  const has=(e,test)=>test(e)||children(e).some(c=>has(c,test));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  // `base` holds tables: {orders:{columns:['id',…],rows:[[1,…],…]}}. Returns the names of
  // the columns and the rows of the answer.
  function run(text,base){
    const q=parse(text),sources=[];
    const open=({table,as})=>{
      const t=Object.hasOwn(base,table)?base[table]:fail('Нет такой таблицы: '+table);
      if(sources.some(s=>s.as===as))fail('Таблица '+as+' названа дважды');
      sources.push({as,table:t,real:t.columns.map((_,i)=>t.rows.some(r=>typeof r[i]==='number'&&!whole(r[i])))});
      return t.rows;
    };
    // The place of a column: the number of its table and of the column there.
    function locate({table,name}){
      const found=sources.flatMap((s,i)=>!table||s.as===table?s.table.columns.flatMap((c,j)=>c===name?[[i,j]]:[]):[]);
      if(table&&!sources.some(s=>s.as===table))fail('Нет такой таблицы: '+table);
      if(!found.length)fail('Нет такого столбца: '+(table?table+'.':'')+name);
      if(found.length>1)fail('Столбец '+name+' есть в двух таблицах');
      return found[0];
    }
    const settle=e=>{if(e.is==='column'&&!e.spot)e.spot=locate(e);children(e).forEach(settle);return e;};
    // Two whole numbers divide into a whole one, as in most databases.
    const real=e=>e.is==='value'?!!e.real:e.is==='column'?sources[e.spot[0]].real[e.spot[1]]:e.is==='total'?e.call==='AVG'||e.call!=='COUNT'&&real(e.a):
      e.is==='call'?e.call==='ROUND'||e.args.some(real):children(e).some(real);
    function count(e,row,group){
      const v=x=>count(x,row,group);
      switch(e.is){
        case 'value':return e.v;
        case 'column':return row[e.spot[0]]?row[e.spot[0]][e.spot[1]]??null:null;
        case 'minus':return v(e.a)===null?null:-digits(v(e.a));
        case 'sum':{
          const a=v(e.a),b=v(e.b);
          if(a===null||b===null)return null;
          digits(a);digits(b);
          if(e.op==='/')return !b?fail('На ноль делить нельзя'):real(e.a)||real(e.b)?a/b:Math.trunc(a/b);
          return e.op==='+'?a+b:e.op==='-'?a-b:a*b;
        }
        case 'compare':{const d=compare(v(e.a),v(e.b));return d===null?null:signs[e.op](d);}
        case 'and':return both(truth(v(e.a)),truth(v(e.b)));
        case 'or':return any(truth(v(e.a)),truth(v(e.b)));
        case 'not':return flip(truth(v(e.a)));
        case 'empty':return (v(e.a)===null)!==e.no;
        case 'in':{const a=v(e.a),r=e.set.map(x=>compare(a,v(x))).map(d=>d===null?null:!d).reduce(any,false);return e.no?flip(r):r;}
        case 'between':{const a=v(e.a),r=both(...[[e.from,'>='],[e.to,'<=']].map(([x,s])=>{const d=compare(a,v(x));return d===null?null:signs[s](d);}));return e.no?flip(r):r;}
        case 'case':{const hit=e.when.find(([test])=>truth(v(test)));return v(hit?hit[1]:e.other);}
        case 'call':{
          const [a,b]=e.args.map(v);
          if(e.call==='COALESCE')return e.args.map(v).find(x=>x!==null)??null;
          if(a===null)return null;
          if(e.call==='ROUND'){const k=10**(b??0),n=digits(a);return Math.sign(n)*Math.round(Math.abs(n)*k*(1+1e-12))/k;}
          return e.call==='LOWER'?String(a).toLowerCase():e.call==='UPPER'?String(a).toUpperCase():String(a).trim();
        }
        default:{
          if(e.star)return group.length;
          let list=group.map(r=>count(e.a,r)).filter(x=>x!==null);
          if(e.distinct)list=[...new Set(list)];
          if(e.call==='COUNT')return list.length;
          if(!list.length)return null;
          if(e.call==='MIN'||e.call==='MAX')return list.reduce((a,b)=>(e.call==='MIN')===(compare(a,b)<0)?a:b);
          const sum=list.reduce((a,b)=>a+digits(b),0);
          return e.call==='SUM'?sum:sum/list.length;
        }
      }
    }
    // ---------- The rows, step by step ----------
    let rows=open(q.from).map(r=>[r]);
    for(const j of q.joins){
      const more=open(j);
      settle(j.on);
      rows=rows.flatMap(row=>{
        const hits=more.map(r=>[...row,r]).filter(r=>truth(count(j.on,r))===true);
        return hits.length||!j.left?hits:[[...row,null]];
      });
    }
    const total=e=>has(e,x=>x.is==='total');
    if(q.where){
      if(total(q.where))fail('В WHERE нет места для '+(function f(e){return e.is==='total'?e.call:children(e).map(f).find(Boolean);})(q.where)+'. Итоги проверяет HAVING');
      settle(q.where);rows=rows.filter(r=>truth(count(q.where,r))===true);
    }
    // A star stands for all columns of all tables.
    const items=q.items.flatMap(i=>i.star?sources.flatMap(s=>s.table.columns.map(name=>({e:{is:'column',table:s.as,name},as:name}))):[i]);
    items.forEach(i=>settle(i.e));
    const named=e=>e.is==='column'&&!e.table?items.find(i=>i.as===e.name):undefined;
    // GROUP BY and ORDER BY may use a name given in SELECT, a real column comes first.
    const known=e=>sources.some(s=>s.table.columns.includes(e.name));
    const group=(q.group||[]).map(e=>settle(named(e)&&!known(e)?named(e).e:e));
    const order=(q.order||[]).map(({e,desc})=>({e:named(e)?named(e).e:settle(e),desc}));
    if(q.having)settle(q.having);
    let sets=rows.map(r=>[r,null]);
    if(q.group||q.having||items.some(i=>total(i.e))||order.some(o=>total(o.e))){
      const bare=e=>{delete e.table;children(e).forEach(bare);return e;},copy=e=>bare(structuredClone(e)),keys=group.map(copy);
      const loose=e=>keys.some(k=>same(k,copy(e)))||e.is==='total'?null:e.is==='column'?e.name:children(e).map(loose).find(Boolean)||null;
      for(const e of [...items.map(i=>i.e),...(q.having?[q.having]:[]),...order.map(o=>o.e)]){
        const name=loose(e);
        if(name)fail(q.group?'Столбца '+name+' нет в GROUP BY':'Рядом с итогом столбцу '+name+' нужен GROUP BY');
      }
      if(group.some(total))fail('По итогам группировать нельзя');
      const map=new Map(q.group?[]:[['',rows]]);
      if(q.group)for(const r of rows){const k=JSON.stringify(group.map(e=>count(e,r)));map.set(k,[...(map.get(k)||[]),r]);}
      sets=[...map.values()].map(list=>[list[0]||[],list]);
      if(q.having)sets=sets.filter(([r,g])=>truth(count(q.having,r,g))===true);
    }
    // Empty values go first, as in SQLite.
    const less=(a,b)=>a===null||b===null?(a===null?0:1)-(b===null?0:1):compare(a,b);
    let out=sets.map(([r,g])=>({row:items.map(i=>count(i.e,r,g)),by:order.map(o=>count(o.e,r,g))}));
    if(q.distinct)out=out.filter((o,i)=>out.findIndex(p=>same(p.row,o.row))===i);
    if(order.length)out=out.map((o,i)=>[o,i]).sort(([a,i],[b,j])=>order.map((o,k)=>less(a.by[k],b.by[k])*(o.desc?-1:1)).find(Boolean)||i-j).map(([o])=>o);
    if(q.limit!==undefined)out=out.slice(0,q.limit);
    const tidy=v=>typeof v==='number'?Number(v.toPrecision(12)):typeof v==='boolean'?Number(v):v;
    const title=({e,as})=>as||(e.is==='column'?e.name:e.is==='total'||e.is==='call'?e.call.toLowerCase():'?');
    return {columns:items.map(title),rows:out.map(o=>o.row.map(tidy)),ordered:!!order.length};
  }
  // The answer or a message in plain words.
  function ask(text,base){
    try{return run(text,base);}
    catch(e){if(e instanceof Fault)return {error:e.message};throw e;}
  }
  return {ask};
})();
if(typeof module!=='undefined')module.exports=Query;
