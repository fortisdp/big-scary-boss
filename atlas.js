'use strict';

// A neighbourhood map, without revealing every building or hidden attraction.
const Atlas=(()=>{
  let open=false;
  const regions=[
    ['Сады Ли',0,'#ffc860'],
    ['Старый город',9,'#ffb381'],
    ['Деловой центр',7,'#80e5ff'],
    ['Озёрный парк',8,'#a2eb9a'],
    ['Южный порт',11,'#ff9e85']
  ];
  function shortcut(l){
    const y=l.dock-30,c=hover==='atlas'?gold:ice;
    cityPanel(6,y,75,25,c);
    at(11,y+6,()=>{
      poly('#78d4aa',0,1,5,-1,5,11,0,13);
      poly('#42789a',5,-1,10,2,10,14,5,11);
      poly('#b1ebcf',10,2,15,0,15,12,10,14);
      path(paper,1,1,9,4,6,8,7,12,4);rect(10,2,3,3,red);
    });
    label('Районы',52,y+8,c,1,'center',.5);
    target('atlas','Районы · открыть обзор города',6,y,75,25);
  }
  function chooseItem(id){
    open=id==='atlas';hover='';tapped=-1;dirty=true;
    if(id.startsWith('district-')){
      const k=Number(id.slice(9)),[name,n]=regions[k];
      selection=n;CityCamera.arrive(n);
      audio.tone(450,740,.17,.1);
      live.textContent=name+'. '+mapInfo(save,n).title;
    }else{
      audio.tone(460,open?590:320,.14,.09);
      live.textContent=open?'Обзор города. Выбери район клавишами от 1 до 5.':'Карта города';
    }
  }
  function keypress(key){
    if(['m','ь'].includes(key.toLowerCase())||key==='Escape')choose('close-atlas');
    else if(/^[1-5]$/.test(key))choose('district-'+(Number(key)-1));
    else return false;
    return true;
  }
  function draw(){
    const {world:l,view}=CityCamera;
    const w=Math.min(460,W-12,Math.floor((H-86)*1.86)),h=round(w/1.86)+74;
    const x=round((W-w)/2),y=round((H-h)/2);
    rect(0,0,W,H,'#090d29ba');cityPanel(x,y,w,h,'#80a6bb');
    label('РАЙОНЫ ГОРОДА',W/2,y+10,gold,1.5,'center',.5);
    const a=x+7,b=y+30,u=w-14,v=h-70;
    const px=z=>a+round(z*u/l.width),py=z=>b+round(z*v/l.bottom);
    const river=x=>py(l.oy+(l.pitch*l.river+l.ox-(x-a)*l.width/u)/2);
    ctx.save();ctx.beginPath();ctx.rect(a,b,u,v);ctx.clip();
    rect(a,b,u,v,'#313b60');
    const random=rng(5512);
    // Use the street pitch and park footprints of the live city.
    const columns=Math.ceil(l.width/l.pitch/2),rows=Math.ceil(l.bottom/l.pitch);
    for(let j=-rows;j<=rows;j++)for(let i=-columns;i<=columns;i++){
      if((i+j)%2)continue;
      const X=px(l.ox+i*l.pitch),Y=py(l.oy+j*l.pitch/2);
      const w=u*l.pitch/l.width-1,h=v*l.pitch/(2*l.bottom)-1;
      const sea=i+j>l.river,park=Gardens.contains(i,j,l);
      poly(sea?'#664966':park?'#226455':'#4a5583',X-w,Y,X,Y-h,X+w,Y,X,Y+h);
      const d=round(1+random()*4);
      if(i>=1&&j<0){
        const height=round(d*2+random()*9);
        rect(X-3,Y-height,6,height,'#222c53');rect(X-2,Y-height,4,2,'#82b9d7');
        for(let m=4;m<height;m+=3)rect(X-1,Y-m,2,1,m%2?gold:'#98bae6');
      }else if(park){
        oval(X,Y-2,d+1,3,'#308477');rect(X-1,Y-5,3,1,'#7db896');
      }else rect(X-3,Y-d,6,d+1,random()<.5?'#252c51':'#72749a');
    }
    const depth=round(v*106/l.bottom);
    for(let i=a;i<a+u;i++){
      const y=river(i);
      rect(i,y,1,depth+2,'#74b6cb');rect(i,y+1,1,depth,'#1b5381');
      if(i%7<3)rect(i,y+3+Math.sin(i*.2)*2,1,1,'#5292bd');
    }
    line(px(l.bridgeX)-2,py(l.bridgeY)-2,px(l.bridgeX+140),py(l.bridgeY+70),'#f8a075',3);
    const left=px(view.left),top=py(view.top),right=px(view.left+l.viewWidth/view.zoom),bottom=py(view.top+l.viewBottom/view.zoom);
    rect(left,top,right-left,bottom-top,'#fffac215');
    path('#fff2a2',1,left,top,right,top,right,bottom,left,bottom,left,top);
    ctx.restore();
    const points=blocks(W,H,l,view);
    for(const [i,[name,n,c]] of regions.entries()){
      const p=points[n],id='district-'+i,on=hover===id;
      const bw=measure(name,1,.5)+15;
      const x=round(Math.max(a+2,Math.min(a+u-bw-2,px(p.px)-bw/2-(i===1?24:0))));
      const y=round(py(p.py)-10+(i===3?6:i===0?-3:0)),xc=px(p.px);
      box(x,y+2,bw,19,3,ink);box(x,y,bw,19,3,on?paper:c);
      box(x+1,y+1,bw-2,17,2,on?'#45527d':'#151b39');
      label(name,x+bw/2,y+6,on?paper:c,1,'center',.5);
      poly(c,xc-4,y+18,xc+4,y+18,xc,y+23);
      target(id,name+' · переместить камеру',x,y-2,bw,24);
    }
    action('close-atlas','Вернуться',x+8,y+h-33,w-16);
  }
  return {shortcut,draw,chooseItem,keypress,get open(){return open;}};
})();
