'use strict';

// One real text field over the picture. A screen asks for it on every frame, and it hides
// as soon as nobody does, so a phone opens its own keyboard only where something is typed.
const Page=(()=>{
  const field=document.querySelector('#page');
  let shown=false;
  function place(x,y,w,h){
    const on=document.activeElement===field;
    box(x,y,w,h,4,on?gold:'#5b6192');box(x+1,y+1,w-2,h-2,3,'#15172f');
    const scale=(stage.clientWidth||W)/W,style='left:'+(x+4)/W*100+'%;top:'+(y+3)/H*100+'%;width:'+(w-8)/W*100+'%;height:'+(h-6)/H*100+'%;font-size:'+Math.max(16,Math.min(30,round((W>H?10:8)*scale)))+'px';
    if(field.dataset.pos!==style){field.style.cssText=style;field.dataset.pos=style;}
    shown=!Volume.open;
  }
  function settle(){
    const on=shown;shown=false;
    if(field.hidden===on){field.hidden=!on;if(!on)field.blur();}
  }
  const touch=()=>matchMedia('(pointer: coarse)').matches;
  for(const event of ['focus','blur'])field.addEventListener(event,()=>{dirty=true;});
  return {field,place,settle,touch};
})();
