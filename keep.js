'use strict';

// The way of the player in one file. A browser may clear its storage, a file stays,
// and it also carries the game to another phone or computer.
const Keep=(()=>{
  const node=typeof module!=='undefined',progress=node?require('./progress.js'):Progress;
  const main='big-scary-boss-v2',spare='big-scary-boss-before-load',mark='big-scary-boss',limit=400000;
  const others=['big-scary-boss-tea-course-v1','boss-scores-v3','boss-album-v1','boss-likes-v1','big-scary-boss-settings','big-scary-boss-started'];
  const value=text=>{try{return JSON.parse(text);}catch{return null;}};
  function pack(save,storage,date=new Date()){
    const rest={};
    for(const key of others){const found=value(storage.getItem(key));if(found!==null)rest[key]=found;}
    return JSON.stringify({game:mark,version:1,saved:date.toISOString(),progress:save,rest});
  }
  // Only known keys are taken, and the progress goes through the same check as any old save.
  function unpack(text){
    const data=typeof text==='string'&&text.length<=limit?value(text):null;
    if(data?.game!==mark||data.version!==1||!data.progress?.lessons||!data.progress?.interviews)return null;
    const rest={};
    for(const key of others){const found=data.rest?.[key];if(found!==undefined&&found!==null)rest[key]=found;}
    const day=new Date(data.saved);
    return {progress:progress.restore(data.progress),rest,saved:Number.isNaN(day.getTime())?null:day};
  }
  // The old way is kept aside. If the storage refuses halfway, everything returns.
  function put(found,storage){
    const keys=[main,...others],old=keys.map(key=>storage.getItem(key));
    const set=(key,text)=>{if(text===null||text===undefined)storage.removeItem(key);else storage.setItem(key,text);};
    try{
      storage.setItem(spare,JSON.stringify(Object.fromEntries(keys.map((key,i)=>[key,old[i]]))));
      storage.setItem(main,JSON.stringify(found.progress));
      for(const key of others)set(key,key in found.rest?JSON.stringify(found.rest[key]):null);
      return true;
    }catch{
      try{keys.forEach((key,i)=>set(key,old[i]));}catch{}
      return false;
    }
  }

  let found=null,note='',input=null;
  const say=text=>{note=text;dirty=true;live.textContent=text;};
  const days=date=>String(date.getDate()).padStart(2,'0')+'.'+String(date.getMonth()+1).padStart(2,'0')+'.'+date.getFullYear();
  async function download(){
    let text;
    try{text=pack(save,localStorage);}catch{say('Браузер не даёт прочитать сохранение.');return;}
    const name='big-scary-boss-'+days(new Date()).split('.').reverse().join('-')+'.json';
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    say('Файл сохранён в загрузки.');
  }
  function pick(ready){
    if(!input){
      input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
      document.body.append(input);
    }
    input.onchange=async()=>{
      const file=input.files[0];input.value='';
      if(!file)return;
      try{found=file.size<=limit?unpack(await file.text()):null;}catch{found=null;}
      if(found){note='';ready();}
      else say('Это не файл сохранения игры.');
    };
    input.click();
  }
  function load(){
    if(!found)return false;
    let done=false;
    try{done=put(found,localStorage);}catch{}
    if(done)window.location.reload();else say('Браузер не дал записать сохранение.');
    return done;
  }
  return {pack,unpack,put,download,pick,load,days,
    get found(){return found;},get note(){return note;},clear(){note='';found=null;}};
})();
if(typeof module!=='undefined')module.exports=Keep;
