'use strict';

// Both the title settings and the in-game panel use the same two native sliders.
// Draw only the skin on the pixel grid. The browser handles drag, touch and keys.
const Volume=(()=>{
  const channels=[['musicVolume','Музыка'],['effectVolume','Эффекты']];
  const sliders=new Map();
  let open=false;
  function percent(key){
    return key==='musicVolume'&&!audio.music?0:round(audio[key]*10);
  }
  function set(key,value){
    audio[key]=Math.max(0,Math.min(100,value))/10;
    if(key==='musicVolume')audio.music=true;
    if(audio.muted&&value>0)audio.toggle();
    else audio.start();
    audio.mix();TitleScreen.persist();dirty=true;
  }
  function preview(key){
    if(key==='effectVolume')audio.tone(560,720,.16,.15,0,'triangle');
  }
  function slider(key,name){
    if(sliders.has(key))return sliders.get(key);
    const input=document.createElement('input');
    input.type='range';input.min=0;input.max=100;input.step=1;input.className='volume';
    input.setAttribute('aria-label',name);
    input.oninput=()=>set(key,input.valueAsNumber);
    input.onchange=()=>preview(key);
    input.onfocus=input.onblur=()=>{dirty=true;};
    stage.append(input);sliders.set(key,input);
    return input;
  }
  function rows(x,y){
    channels.forEach(([key,name],i)=>{
      const v=y+i*36,n=percent(key),color=audio.muted?'#9aa3c7':i?gold:mint;
      label(name,x+15,v+2,paper,1.25,'left',.5);
      label(n+'%',x+15,v+17,color,1,'left',.5);
      action(key+'Down','-',x+86,v,26,false,name+' тише');
      const input=slider(key,name);
      const a=x+122,w=116,b=v+12,u=round(w*n/100);
      const style='left:'+a/W*100+'%;top:'+(v-2)/H*100+'%;width:'+w/W*100+'%;height:'+29/H*100+'%';
      if(input.dataset.pos!==style){
        input.style.cssText=style;input.dataset.pos=style;
      }
      if(input.valueAsNumber!==n)input.value=n;
      if(input.getAttribute('aria-valuetext')!==n+'%')input.setAttribute('aria-valuetext',n+'%');
      input.hidden=false;
      box(a-5,b-5,w+10,10,3,'#10142c');
      rect(a,b-2,w,4,'#495477');
      if(u)rect(a,b-2,u,4,color);
      for(let j=1;j<10;j++)rect(a+round(w*j/10),b-2,1,4,'#10152c70');
      if(input.matches(':focus-visible'))box(a+u-8,b-11,16,22,3,paper);
      box(a+u-6,b-9,12,18,2,ink);
      box(a+u-4,b-7,8,14,1,color);
      rect(a+u-3,b-6,6,2,paper);rect(a+u-1,b-2,2,6,'#1d294777');
      action(key+'Up','+',x+249,v,26,false,name+' громче');
    });
    action('master',audio.muted?'Включить звук':'Выключить звук',x+15,y+72,260);
  }
  function handle(id){
    if(id==='sound'||id==='music'){
      if(!open)updateTimer(performance.now());
      keys.blur();open=true;hover='';live.textContent='Громкость музыки и эффектов.';
    }else if(id==='closeVolume'){
      open=false;hover='';timerStart=performance.now();announce();
    }else if(id==='master'){
      audio.toggle();TitleScreen.persist();
    }else{
      const channel=channels.find(([key])=>id===key+'Up'||id===key+'Down');
      if(!channel)return open;
      const [key]=channel;
      set(key,percent(key)+(id.endsWith('Up')?10:-10));preview(key);
    }
    dirty=true;
    return true;
  }
  function finish(){
    if(open){
      used.clear();
      const x=round(W/2)-145,y=round((H-178)/2);
      rect(0,0,W,H,'#090e25cc');cityPanel(x,y,290,178,'#978cb9');
      label('ГРОМКОСТЬ',x+145,y+12,gold,2,'center',.5);
      rect(x+16,y+34,258,1,'#4e4b72');
      rows(x,y+43);
      action('closeVolume','Готово',x+15,y+146,260,true);
    }else if(mode!=='title'||TitleScreen.menu!=='settings'){
      for(const input of sliders.values())input.hidden=true;
    }
  }
  return {rows,handle,finish,get open(){return open;}};
})();
