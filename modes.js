'use strict';

// Every company the player has won brings one new way to train. 'after' is the number
// of that company, 'place' is the building on the map, 'hint' introduces the mode there.
const Modes=(()=>{
  const node=typeof module!=='undefined';
  const {ids}=node?require('./progress.js'):Progress,staff=node?require('./content.js').companies:companies;
  const played=k=>save=>save.practice.some((row,i)=>i%3===k&&row.runs>0);
  const list={
    metrics:{after:0,place:8,title:'Дом метрик',used:played(0)},
    sums:{after:1,place:9,title:'Счётная палата',hint:'Здесь считают бюджет и окупаемость.',used:played(1)},
    charts:{after:2,place:10,title:'Бюро графиков',hint:'Здесь ищут ответ в линиях и столбиках.',used:played(2)},
    inquiry:{after:3,place:12,title:'Расследование',hint:'Шесть дел, в каждом спрятана причина.',used:save=>save.inquiry.some(Boolean)},
    archive:{after:4,place:12,title:'Архив компаний',hint:'Шесть настоящих историй с цифрами.',used:save=>save.archive.some(Boolean)}
  };
  // An old save may have a later company only, and a used mode never closes again.
  function open(save,id){
    const {after,used}=list[id];
    return !after||used(save)||ids.slice(after-1).some(k=>save.interviews[k].passed);
  }
  // Worth a «new» tag on the map: open, never tried and not there from the first day.
  const fresh=(save,id)=>!!list[id].after&&open(save,id)&&!list[id].used(save);
  // A building carries the tag while anything in it is new.
  const news=(save,place)=>Object.keys(list).some(id=>list[id].place===place&&fresh(save,id));
  const condition=id=>'После победы · '+staff[list[id].after-1].company;
  // What the victory over company n (1 to 7) has opened. Undefined when there is nothing new.
  function unlockedBy(n){
    const mode=Object.values(list).find(({after})=>after&&after===n);
    if(!mode)return undefined;
    const {place,title,hint}=mode,known=Object.values(list).some(m=>m.place===place&&m.after<n);
    return {place,title,hint,news:known?'Новая полка в бюро':'Открылось новое место'};
  }
  return {list,open,fresh,news,condition,unlockedBy};
})();
if(typeof module!=='undefined')module.exports=Modes;
