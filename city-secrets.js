'use strict';

// Secret spots use the same world coordinates as the art, even after a resize.
const CitySecrets=(()=>{
  const taps=new Map();
  // Each attraction shares one plot definition with its drawing and its hit area.
  // They are spread over every part of the city. i and j are street plots, row and col
  // are lots on the south bank. dy lifts the centre of the hit area above the ground.
  const attractions=[
    {id:'light',name:'Прожектор',i:7,j:-3,dy:55,w:44,h:44},
    {id:'cinema',name:'Автокинотеатр',row:3,col:1,dy:35,w:70,h:52},
    {id:'pool',name:'Фонтан',i:0,j:0,dy:9,w:50,h:42},
    {id:'coffee',name:'Кафе 24/7',i:-5,j:-3,dy:26,w:66,h:56},
    {id:'pizza',name:'Пиццерия',row:0,col:5,dy:28,w:60,h:56},
    {id:'vinyl',name:'Магазин пластинок',i:-1,j:-7,dy:30,w:60,h:60},
    {id:'press',name:'Газетный киоск',i:-6,j:-8,dy:25,w:50,h:52},
    {id:'wheel',name:'Колесо обозрения',i:-6,j:8,dy:41,w:72,h:76},
    {id:'stars',name:'Обсерватория',i:6,j:-8,dy:32,w:70,h:67}
  ];
  function places(l){
    const {ox,oy,pitch:p,bridgeX:bx,bridgeY:by}=l;
    const list=attractions.map(({dy,...spot})=>{
      // The south bank has its own street lattice, 1:2 in the same projection.
      const u=213+p*spot.row,v=56+p*spot.col,quay=spot.row!==undefined;
      const x=quay?bx+u-v:ox+spot.i*p,base=quay?round(by+(u+v)/2):oy+spot.j*p/2;
      return {...spot,x,y:base-dy,base};
    });
    list.push({id:'bridge',name:'Мост',x:bx,y:by,left:bx+3,top:by-35,w:119,h:82});
    return list;
  }
  function bounds(p,l,view){
    const x=p.left??p.x-p.w/2,y=p.top??p.y-p.h/2;
    const {scale,left,top}=view||{scale:l.scale,left:l.padX,top:l.padY};
    const a=Math.max(0,(x-left)/scale),b=Math.max(0,(y-top)/scale);
    const right=Math.min(l.viewWidth/l.scale,(x+p.w-left)/scale);
    const bottom=Math.min(l.dock,(Math.min(l.bottom-1,y+p.h)-top)/scale);
    return [a,b,right-a,bottom-b];
  }
  function controls(l,view){
    for(const p of places(l)){
      const [x,y,w,h]=bounds(p,l,view);
      if(w<=0||h<=0)continue;
      target('secret-'+p.id,p.name+' · секрет города',x,y,w,h);
    }
  }
  function activate(id){
    const key=id.slice(7),old=taps.get(key);
    if(old?.count===3&&clock-old.at<3400)return;
    const count=old&&clock-old.at<2400?(old.count%3)+1:1;
    taps.set(key,{count,at:clock});dirty=true;
    const note={light:60,cinema:67,bridge:65,coffee:72,pool:69,vinyl:62,pizza:52,press:74,wheel:65,stars:72}[key];
    const f=tuneHz(note+[0,4,7][count-1]);
    audio.tone(f,f*1.01,.28,.123,0,'triangle');
    audio.tone(f*2,f*2,.16,.036,.04);
    if(count<3)return;
    const message={light:'В небе зажёгся знак босса!',cinema:'Премьера! Праздничный салют!',
      bridge:'Кот-курьер на бумажном самолёте!',pool:'Золотая рыбка вылетела из фонтана!',coffee:'Первый кофе на орбите!',
      pizza:'Межгалактическая доставка пиццы!',vinyl:'Винил! Весь квартал танцует.',press:'Новости разлетелись по городу!',
      wheel:'Над колесом взлетели воздушные шары!',stars:'На небе появилось созвездие Кота!'};
    live.textContent=message[key];
    if(key==='bridge'||key==='coffee')audio.tone(380,1990,.94,.12,.14,'noise');
    if(key==='light')audio.tone(164,329,.83,.135,.07,'triangle');
    if(key==='cinema')for(let i=0;i<3;i++)audio.tone(1600,140,.52,.14,.35+i*.49,'noise');
    if(key==='pizza'){
      audio.tone(105,834,1.15,.095,.61,'sine');audio.tone(705,180,.88,.083,2.1,'triangle');
    }
    if(key==='press')for(let j=0;j<5;j++)audio.tone(670,2120,.24,.06,.18*j,'noise');
    if(key==='stars'||key==='wheel'){
      const stars=key==='stars';
      const tune=stars?[0,7,12,14,16,19,24,19]:[0,4,7,12,9,7,4,2,0,4,7,12,16,12];
      tune.forEach((d,i)=>{
        const hz=tuneHz(note+d),delay=i*(stars?.18:.19);
        audio.tone(hz,hz,stars?.68:.28,stars?.08:.09,delay,stars?'sine':'triangle');
        if(!stars&&i%2===0)audio.tone(hz/4,hz/4,.31,.14,delay);
      });
      return;
    }
    if(key==='vinyl'){
      [0,7,12,10,7,3,5,7].forEach((d,i)=>{
        const hz=tuneHz(note+d);
        audio.tone(hz,hz,.22,.113,.375*i,'triangle');
        audio.tone(hz/4,hz/4,.33,.174,.375*i,'sine');
      });
      return;
    }
    const run=key==='pool'?[0,4,7,11,14,11,7,4]:[0,4,7,12];
    run.forEach((d,i)=>audio.tone(tuneHz(note+d),tuneHz(note+d),.31,.08,.13+i*.094));
  }
  // ---- Still drawings, one lot each
  const wall=(u,V,count,step,w,h,z,glass)=>{
    for(let k=0;k<count;k++)CityPaint.pane(u+k*step,V,z,w,h,'u',glass[k%glass.length]);
  };
  function awning(u,v,w,z,a,b,stripe=3){
    for(let k=0;k<w;k++)for(let n=0;n<4;n++){
      const [x,y]=CityPaint.iso(u+k,v+n,z-n);rect(x,y,1,2,Math.floor(k/stripe)%2?a:b);
    }
  }
  const art={
    light(r){
      const {lot,paving,block,pane,seam,staged,iso,tree,bush,bench,streetLamp,person}=CityPaint;
      lot('#7b84a6','#3a456b');paving(r,'#434f77','#3f4a71');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[-37,-14,8,true],[-14,-37,8],[37,-37,9,true],[-37,36,8]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        add(8,()=>{
          block(-16,-16,0,32,32,5,['#8b93b4','#5f688e','#414a72']);
          block(-12,-12,5,24,24,36,['#8c8aa4','#a0627a','#643f66']);
          for(const z of [12,25])for(const k of [-8,-1,6]){pane(k,12,z,3,6,'u',k===-1?'#ffd38a':'#4a4672');pane(12,k,z,3,6,'v',z===12?'#ffd38a':'#3a3660');}
          pane(-3,12,5,6,5,'u','#ffe3a4');
          for(const z of [21,36])seam('#f1b061',1,[-12,12,z],[12,12,z],[12,-12,z]);
          block(-15,-15,41,30,30,3,['#7a7fa6','#574b77','#38395b']);
          for(let k=-15;k<=15;k+=6)for(const [u,v] of [[k,15],[15,k]]){const [x,y]=iso(u,v,44);rect(x,y-5,1,5,'#1a1f3c');}
          seam('#f0c48a',1,[-15,15,49],[15,15,49],[15,-15,49]);
          block(-5,-5,44,10,10,4,['#a7a5bf','#6a6390','#44456c']);
        });
        for(const [u,v] of [[34,4],[4,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y,false));}
        {const [x,y]=iso(-22,26);add(y,()=>bench(x,y,true));}
        for(const [u,v,c] of [[26,24,'#ffd16a'],[31,24,'#7fc0d8']]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v,p] of [[37,30,true],[24,37,false],[37,-14,false]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    },
    cinema(r){
      const {lot,paving,block,pane,seam,face,staged,iso,tree,bush,streetLamp,person,halo}=CityPaint;
      lot('#8a7488','#3c3a5a');paving(r,'#454364','#413f60');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[-37,20,8,true],[37,-37,8,true]]){const [x,y]=iso(u,v);add(y-20,()=>tree(x,y,s,p));}
        // The screen stands along the back of the lot, on braced steel legs.
        add(-18,()=>{
          for(const u of [-26,-2,22]){const [x,y]=iso(u,-33);rect(x-1,y-12,3,13,ink);rect(x,y-12,1,12,'#8c7f9c');}
          block(-32,-35,11,60,3,34,['#a99bb0','#55405f','#46355a']);
          face('#ffe9c6',[-30,-32,13],[26,-32,13],[26,-32,43],[-30,-32,43]);
        });
        // Every car looks at the screen, so only the tail lights show.
        for(const [u,v,kind] of [[-24,-8,'taxi'],[-6,-8,'coupe'],[12,-8,'hatch'],[-24,20,'sedan'],[12,20,'van']]){
          const [x,y]=iso(u,v);add(y,()=>MotorPool.parked(x,y,-1,1,kind));
        }
        for(const u of [-33,-15,3,21])seam('#8d87a3',1,[u,-18],[u,4]);
        for(const u of [-33,-15,3,21])seam('#8d87a3',1,[u,10],[u,32]);
        {const [x,y]=iso(-3,30);add(y,()=>{
          block(-10,22,0,14,12,12,['#5b4a68','#e06c62','#94455a']);pane(-7,34,4,8,5,'u','#ffe3a4');awning(-11,34,16,14,cream(),'#e2605a',2);
          const [a,b]=iso(-3,28,12);
          rect(a-4,b-9,9,8,ink);rect(a-3,b-8,7,7,paper);for(const k of [-3,1])rect(a+k,b-8,2,7,'#e2605a');
          for(const [u,v] of [[-3,-10],[0,-12],[3,-10],[-1,-10],[2,-11]])oval(a+u,b+v,2,2,'#fff2c4');
        });}
        for(const [u,v] of [[35,30],[-34,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));}
        for(const [u,v,p] of [[37,8,true],[37,-14,false]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
        {const [x,y]=iso(10,35);add(y,()=>{person(x,y,0,'#8fd0a8');person(x+5,y+3,0,'#ff9b84');});}
      });
      halo(...iso(0,-14),46,'#a9b8ff',.2,.6);
    },
    coffee(r){
      const {lot,paving,block,pane,seam,staged,iso,tree,bush,streetLamp,person,parasol,roofVent}=CityPaint;
      lot('#8a7488','#4a4363');paving(r,'#554c6d','#4f4768');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9,true],[-14,-38,8],[10,-38,9],[36,-34,8,true]]){const [x,y]=iso(u,v);add(y-12,()=>tree(x,y,s,p));}
        add(2,()=>{
          block(-34,-28,0,56,28,18,['#7f93b5','#d8646a','#8f3e55']);
          for(const [z,c] of [[2,'#ffe9c6'],[15,'#ffb764']])seam(c,z===2?2:1,[-34,0,z],[22,0,z],[22,-28,z]);
          wall(-32,0,3,11,9,9,4,['#ffe0a0','#fff0c6','#ffd38a']);pane(2,0,0,6,13,'u','#8c4a58');pane(10,0,4,9,9,'u','#ffe0a0');
          for(const v of [-26,-14])pane(22,v,4,9,9,'v','#ffd38a');
          block(-36,-30,18,60,32,3,['#5d6d94','#ffbe7a','#c07060']);
          roofVent(...iso(-26,-18,21),6);
          // The sign and the cup that crowns the diner.
          const [x,y]=iso(-3,-12,21);
          rect(x-7,y-2,15,3,ink);oval(x,y-2,11,3,ink);oval(x,y-3,10,2,'#e9d6c6');
          box(x+7,y-17,9,10,3,ink);box(x+7,y-15,7,6,2,paper);rect(x+7,y-13,4,3,'#5d6d94');
          poly(ink,x-11,y-22,x+12,y-22,x+8,y-3,x-7,y-3);poly(paper,x-10,y-21,x+11,y-21,x+7,y-4,x-6,y-4);
          poly('#d3c3cb',x+4,y-21,x+11,y-21,x+7,y-4,x+3,y-4);rect(x-7,y-15,14,4,'#e06c62');
          oval(x,y-22,11,3,ink);oval(x,y-22,10,2,'#8a5240');rect(x-6,y-22,5,1,'#c98a62');
          const [a,b]=iso(18,-6,21);
          rect(a,b-9,2,10,ink);box(a-15,b-22,33,14,3,ink);box(a-14,b-21,31,12,2,'#ffb764');box(a-13,b-20,29,10,2,'#6b2440');
          CityPaint.caption('24/7',a+2,b-18,paper);
        });
        for(const [u,v,c] of [[-26,16,'#e2605a'],[-6,20,'#ffb85e'],[16,18,'#3f9c9a']]){
          const [x,y]=iso(u,v);
          add(y,()=>{
            oval(x+1,y+1,9,4,'#1119316e');oval(x,y-5,7,3,ink);oval(x,y-6,6,2,'#d79a6c');rect(x,y-4,1,4,ink);
            person(x-9,y+1,0,'#7fc0d8');person(x+10,y+2,0,'#ffd16a');parasol(x,y-3,c);
          });
        }
        for(const [u,v] of [[34,2],[-36,32],[34,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));}
        for(const [u,v,p] of [[6,37,true],[-14,37,false],[37,18,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    },
    pizza(r){
      const {lot,paving,block,pane,seam,staged,iso,tree,bush,streetLamp,person,parasol,halo}=CityPaint;
      lot('#8b6f7c','#4d4160');paving(r,'#58496a','#524565');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[14,-38,8],[37,-30,9,true],[-37,30,8,true]]){const [x,y]=iso(u,v);add(y-12,()=>tree(x,y,s,p));}
        add(2,()=>{
          block(-32,-30,0,48,32,20,['#6d5a72','#c9785a','#824553']);
          for(let z=3;z<19;z+=4)for(let k=0;k<11;k++){const [x,y]=iso(-31+k*4.4+z%8/2,2,z);rect(x,y,2,1,'#dd9470');}
          wall(-30,2,2,12,10,9,4,['#ffe0a0','#ffd38a']);pane(-5,2,0,6,12,'u','#4f8f6a');pane(4,2,4,9,9,'u','#ffe0a0');
          for(let k=0;k<50;k++)for(let n=0;n<4;n++){const [x,y]=iso(-33+k,2+n,18-n);rect(x,y,1,2,['#5fae72','#fff3dc','#e2605a'][Math.floor(k/3)%3]);}
          // The mouth of the wood oven glows in the side wall.
          pane(16,-24,2,14,11,'v','#5a2c3c');pane(16,-21,2,8,7,'v','#ff9a45',null);pane(16,-20,2,5,4,'v','#ffe08a',null);
          seam('#f0b078',1,[-32,2,20],[16,2,20],[16,-30,20]);
          block(-26,-26,20,8,8,14,['#e0a183','#a3574f','#6b3547']);
          // One big slice with melting cheese.
          const [x,y]=iso(-2,-12,20);
          rect(x-1,y-6,3,7,ink);
          poly(ink,x-20,y-30,x+20,y-30,x+19,y-24,x+2,y-1,x-1,y-1,x-19,y-24);
          poly('#ffc85e',x-17,y-25,x+17,y-25,x+1,y-3,x-1,y-3);poly('#f0a043',x+6,y-25,x+17,y-25,x+1,y-3);
          box(x-20,y-32,41,8,3,ink);box(x-19,y-31,39,6,3,'#d98a4a');rect(x-16,y-30,30,1,'#f4b873');
          for(const [u,v,q] of [[-7,-20,3],[6,-19,3],[0,-12,3]]){oval(x+u,y+v,q,q,'#b83a3c');oval(x+u-1,y+v-1,q-1,q-1,'#e2605a');}
          for(const [u,v] of [[-1,-22],[-3,-15],[4,-13]])rect(x+u,y+v,2,2,'#5fae72');
          for(const [u,v,h] of [[-8,-14,4],[5,-10,5]])rect(x+u,y+v,2,h,'#ffc85e');
        });
        for(const [u,v,c] of [[-22,18,'#e2605a'],[2,22,'#5fae72']]){
          const [x,y]=iso(u,v);
          add(y,()=>{
            oval(x+1,y+1,9,4,'#1119316e');oval(x,y-5,8,3,ink);oval(x,y-6,7,2,paper);for(const k of [-5,-1,3])rect(x+k,y-7,2,1,'#e2605a');rect(x,y-4,1,4,ink);
            person(x-10,y+1,0,'#8fd0a8');person(x+11,y+2,0,'#ff9fc4');parasol(x,y-3,c);
          });
        }
        // A delivery scooter waits by the door.
        {const [x,y]=iso(28,14);add(y,()=>{
          oval(x+1,y+1,11,3,'#1119316e');
          for(const k of [-7,7]){oval(x+k,y-3,4,4,ink);oval(x+k,y-3,2,2,'#aab2c8');}
          poly(ink,x-9,y-9,x-1,y-9,x+1,y-4,x+4,y-4,x+6,y-14,x+9,y-14,x+9,y-3,x-10,y-3);
          poly('#e2605a',x-8,y-8,x-2,y-8,x,y-3,x+5,y-3,x+7,y-13,x+8,y-13,x+8,y-4,x-9,y-4);
          rect(x-8,y-11,8,2,'#3a2b46');rect(x+5,y-16,5,2,ink);rect(x+9,y-12,2,2,'#ffe59a');
          box(x-15,y-19,11,10,1,ink);rect(x-14,y-18,9,8,'#ffc85e');rect(x-14,y-18,9,1,'#fff0b8');rect(x-12,y-15,5,3,'#e2605a');
        });}
        for(const [u,v] of [[34,-8],[-16,35],[34,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));}
        for(const [u,v,p] of [[20,36,false],[37,20,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
      halo(...iso(24,-14),26,'#ff8a3c',.4,.6);
    },
    vinyl(r){
      const {lot,paving,block,pane,seam,staged,iso,tree,bush,streetLamp,person,halo,diamond}=CityPaint;
      lot('#8a6f92','#453a63');paving(r,'#50446f','#4a3f69');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9,true],[14,-38,8,true],[37,-30,9],[-37,30,8]]){const [x,y]=iso(u,v);add(y-12,()=>tree(x,y,s,p));}
        add(2,()=>{
          block(-30,-30,0,44,32,21,['#4c4470','#8f5fae','#54397c']);
          // Sleeves in the window, neon along the cornice.
          pane(-27,2,4,24,11,'u','#ffe0a0');
          for(let k=0;k<4;k++){pane(-26+k*6,2,5,5,5,'u',['#e2605a','#3f9c9a','#ffb85e','#7a6bd0'][k],null);const [x,y]=iso(-24+k*6,2,6);rect(x,y-1,2,2,ink);}
          pane(0,2,0,6,13,'u','#ff89dd');pane(8,2,5,4,8,'u','#ffe0a0');
          for(const v of [-26,-14,-3])pane(14,v,6,5,9,'v',v===-14?'#ffd38a':'#7ff0f0');
          seam('#ff89dd',2,[-30,2,19],[14,2,19],[14,-30,19]);seam('#7ff0f0',1,[-30,2,16],[14,2,16],[14,-30,16]);
          const [x,y]=iso(-8,-14,21);
          diamond(x,y,14,ink);diamond(x,y-1,12,'#6a4f92');
          for(const s of [-1,1])line(x+s*8,y+1,x+s*3,y-8,ink,3);
        });
        // Speakers, crates and a small crowd in front.
        for(const [u,v] of [[-28,16],[24,-4]]){
          const [x,y]=iso(u,v);add(y+4,()=>{block(u-5,v-5,0,9,8,17,['#6a6288','#3b3355','#28223f']);for(const z of [4,11]){const [a,b]=iso(u-.5,v+3,z);oval(a,b,3,3,ink);oval(a,b,2,2,z>6?'#7ff0f0':'#ff89dd');}});
        }
        for(const [u,v] of [[-14,12],[-6,12]])add(iso(u,v+4)[1],()=>{block(u,v,0,7,6,5,['#d79a6c','#a4604f','#6f3f48']);for(let k=0;k<3;k++)pane(u+1+k*2,v+3,5,1,3,'u',['#e2605a','#7ff0f0','#ffb85e'][k],null);});
        for(const [u,v,c] of [[4,20,'#7ff0f0'],[12,17,'#ffd16a'],[-8,28,'#ff9fc4'],[14,30,'#8fd0a8']]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v] of [[37,-14],[-20,34],[34,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y,u<0));}
        for(const [u,v,p] of [[4,37,true],[37,18,true],[20,37,false]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
      halo(...iso(6,20),34,'#ff89dd',.3,.6);
    },
    press(r){
      const {lot,paving,block,pane,staged,iso,tree,bush,bench,streetLamp,person,slab,halo}=CityPaint;
      lot('#7e7f98','#45466a');paving(r,'#505276','#4a4c70');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[-37,-16,8,true],[-16,-37,8],[8,-37,9,true],[37,-34,8],[-37,34,9]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        add(6,()=>{
          block(-17,-17,0,34,34,4,['#9a9bb8','#6b6d94','#4a4c74']);
          block(-14,-14,4,28,28,16,['#4a7f86','#3f8f8c','#2a5a6c']);
          pane(-11,14,9,22,8,'u','#ffe3a4');pane(14,-11,9,22,8,'v','#ffd38a');
          for(let k=0;k<5;k++){pane(-10+k*4.4,14,5,3,3,'u',['#e2605a','#ffd98a','#7fc0d8','#ff9fc4','#8fd0a8'][k],null);pane(14,-10+k*4.4,5,3,3,'v',['#7fc0d8','#e2605a','#8fd0a8','#ffd98a','#c9a5f0'][k],null);}
          {const [x,y]=iso(-1,14,10);rect(x-1,y-3,5,4,'#e2788c');rect(x,y-6,3,3,'#ffbe8a');rect(x-1,y-7,5,2,'#3a2b46');}
          awning(-15,14,31,22,cream(),'#3f8f8c',4);
          for(let k=0;k<30;k++)for(let n=0;n<4;n++){const [x,y]=iso(14+n,-15+k,22-n);rect(x,y,1,2,Math.floor(k/4)%2?'#d9d2b4':'#2f6f74');}
          block(-15,-15,20,30,30,3,['#38717a','#ffbe7a','#c07060']);
          // Today's front page on two posts.
          const [x,y]=iso(0,0,23);
          for(const s of [-1,1])rect(x+s*14-1,y-8,3,9,ink);
          box(x-21,y-33,43,27,3,ink);box(x-20,y-32,41,25,2,paper);
          rect(x-17,y-30,35,4,'#d75253');for(let k=0;k<7;k++)rect(x-15+k*5,y-29,3,2,paper);
          rect(x-17,y-24,14,14,'#437bc1');oval(x-10,y-18,4,4,'#ffcf83');rect(x-14,y-14,9,4,'#2b3f7c');rect(x-13,y-21,7,2,ink);
          for(let j=0;j<5;j++)rect(x,y-23+3*j,j===4?11:18,1,'#5a5876');
          rect(x-20,y-9,41,1,'#cfc6b4');
        });
        for(const [u,v] of [[-4,24],[2,26]]){const [x,y]=iso(u,v);add(y,()=>{slab(x,y,6,5,[paper,'#cfc6b4','#a79fa6']);rect(x-1,y-5,2,4,'#e2605a');});}
        {const [x,y]=iso(28,8);add(y,()=>{block(24,4,0,8,8,13,['#ff8a72','#d8464c','#92304a']);pane(26,12,8,4,2,'u',ink,null);});}
        {const [x,y]=iso(24,26);add(y,()=>{bench(x,y);rect(x-3,y-10,5,5,'#7fc0d8');rect(x-2,y-13,3,3,'#ffbe8a');rect(x+1,y-9,5,5,paper);rect(x+2,y-8,3,1,'#5a5876');});}
        for(const [u,v,c] of [[-22,22,'#ffd16a'],[14,24,'#ff9b84']]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v] of [[37,-10],[-14,36],[38,22]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));}
        for(const [u,v,p] of [[8,37,true],[37,35,false]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
      halo(...iso(18,18),30,'#ffcf83',.35,.6);
    },
    wheel(r){
      const {lot,paving,block,pane,seam,staged,iso,tree,bush,streetLamp,person}=CityPaint;
      lot('#8d7089','#4b4166');paving(r,'#564a72','#50456c');
      staged(add=>{
        for(const [u,v,s,p] of [[-37,-37,9],[-37,-14,8,true],[-14,-38,8],[12,-38,8,true],[37,-37,9],[-37,34,8,true]]){const [x,y]=iso(u,v);add(y,()=>tree(x,y,s,p));}
        add(6,()=>{
          block(-20,-15,0,40,30,4,['#a9809c','#784777','#53375d']);
          for(let k=0;k<10;k++){const [x,y]=iso(-18+k*4,15,2);rect(x,y,2,1,'#ffd98a');}
          seam('#ffcf83',1,[-20,15,4],[20,15,4],[20,-15,4]);
        });
        {const [x,y]=iso(-26,28);add(y,()=>{
          block(-32,20,0,12,11,13,['#5b4a68','#e2788c','#97485f']);pane(-29,31,4,7,6,'u','#ffe3a4');awning(-33,31,15,15,cream(),'#7fb0e0');
        });}
        for(const [u,v,c] of [[-10,28,'#ffd16a'],[-4,28,'#7fc0d8'],[2,28,'#ff9b84'],[28,14,'#c9a5f0']]){const [x,y]=iso(u,v);add(y,()=>person(x,y,0,c));}
        for(const [u,v] of [[34,-4],[34,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y));}
        for(const [u,v,p] of [[12,37,true],[37,16,false],[22,37,false]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    },
    stars(r){
      const {lot,grass,block,pane,seam,face,staged,iso,pine,bush,streetLamp,person,bench}=CityPaint;
      lot('#77809f','#24485a');grass(r);
      face('#17324a',[-6,22],[6,22],[6,41],[-6,41]);face('#7d7690',[-5,20],[5,20],[5,41],[-5,41]);
      staged(add=>{
        for(const [u,v,s] of [[-37,-37,24],[-37,-16,21],[-16,-38,22],[8,-38,20],[37,-37,23]]){const [x,y]=iso(u,v);add(y,()=>pine(x,y,s));}
        add(8,()=>{
          block(-24,-24,0,48,46,5,['#7d86ac','#5a6390','#3d4470']);
          for(let k=0;k<4;k++)block(-6,22+k*2,0,12,2,4-k,['#b9bdd6','#8187ab','#5d648d']);
          block(-19,-19,5,38,36,13,['#8790bd','#5c6aa0','#3b4378']);
          for(const k of [-15,-6,9])pane(k,17,8,5,7,'u',k===-6?'#ffe3a4':'#87dfff');pane(1,17,5,5,10,'u','#ffd38a');
          for(const k of [-15,-5,5])pane(19,k,8,5,7,'v',k===-5?'#ffd38a':'#5b7fc0');
          seam('#72dbff',1,[-19,17,17],[19,17,17],[19,-19,17]);
        });
        for(const [u,v] of [[33,2],[-16,34],[18,34]]){const [x,y]=iso(u,v);add(y,()=>streetLamp(x,y,false));}
        {const [x,y]=iso(-32,20);add(y,()=>bench(x,y,true));}
        // A family with its own small telescope on the lawn.
        {const [x,y]=iso(30,24);add(y,()=>{for(const k of [-3,0,3])line(x+k,y,x,y-7,ink);line(x-4,y-6,x+5,y-13,ink,4);line(x-4,y-6,x+5,y-13,'#ffb85e',2);person(x-8,y,0,'#ff9fc4');});}
        for(const [u,v,p] of [[-37,8,false],[37,-14,true],[36,36,true],[-30,37,true]]){const [x,y]=iso(u,v);add(y,()=>bush(x,y,5,p));}
      });
    }
  };
  const cream=()=>CityPaint.cream;
  function paint(spot){at(spot.x,spot.base,()=>art[spot.id](rng(4100+spot.x)));}
  function beam(x,y,t,l){
    const reach=Math.min(1,t/510);
    const view=CityCamera.view;
    const dest=x+(x-view.left<l.viewWidth/view.zoom*.4?116:-116);
    const u=round(x+(dest-x)*reach+Math.sin(t/440)*6);
    const top=y-106;
    const v=round(y+(top-y)*reach);
    const strength=Math.min(1,t/400);
    poly('#fff09737',x-8,y-5,u-29,v+16,u+17,v-18,x-6,y-9);
    poly('#fffad523',x-10,y-5,u-16,v+11,u+7,v-16,x-6,y-8);
    at(u,v,()=>{
      CityPaint.halo(0,0,75,'#ffcd4e',.89);
      if(strength<.6)return;
      oval(0,0,32,22,'#ffc255');oval(0,0,30,20,'#fff59e');oval(0,0,28,18,'#ffe382');
      // Glasses and the director's unmistakable moustache.
      rect(-17,-7,35,3,ink);
      both(()=>{
        box(-19,-9,17,11,3,ink);box(-16,-7,11,7,2,'#ffe382');
        rect(-13,-6,4,6,ink);
        poly(ink,0,5,-7,1,-15,7,-21,6,-16,11,-8,12,0,9);
        line(-17,-12,-4,-8,ink,2);
      });
      spark(19,-8,paper,4);
    });
  }
  let sprite;
  function angled(x,y,angle,paint){
    if(!sprite){sprite=document.createElement('canvas');sprite.width=sprite.height=72;}
    const scene=ctx;ctx=sprite.getContext('2d');ctx.clearRect(0,0,72,72);
    at(36,36,paint);
    ctx=scene;at(x,y,()=>{ctx.rotate(angle);ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,-36,-36);});
  }
  function courier(x,y,t,l){
    // A paper glider catches an updraft off the bridge, turns a loop and banks away over the roofs.
    const {left,zoom}=CityCamera.view,wide=l.viewWidth/zoom,way=x-left<wide*.4?-1:1,span=Math.min(430,wide*.55);
    const route=a=>{
      const start=Math.min(1,a/.46),turn=2*Math.PI*Math.max(0,Math.min(1,(a-.46)/.26)),away=Math.max(0,(a-.72)/.28);
      const run=.5*start**1.4+.06*turn/(2*Math.PI)+.44*away;
      return [-span*run-30*Math.sin(turn),-66*Math.sin(start*Math.PI/2)-30*(1-Math.cos(turn))-44*away*away];
    };
    const a=t/3160,[u,v]=route(a),[nu,nv]=route(a+.004);
    at(x+44,y-27,()=>{
      ctx.scale(way,1);
      for(let j=4;j<34;j++){
        const lag=a-j*.007;if(lag<0)break;
        const [px,py]=route(lag);
        rect(px,py+3,j<20?3:2,1,j%3?'#ffcf78ab':'#f7ffda');
        if(j%7===0)spark(px+2,py+8,gold,1);
      }
      angled(u,v,Math.atan2(v-nv,u-nu),()=>{
        poly(ink,-32,0,22,-12,18,8,0,14);
        poly('#bed7fa',-28,0,20,-10,12,6,1,11);
        poly('#5874a9',-28,0,11,0,1,12);
        const flap=round(2*Math.sin(t/80));
        path(ink,5,7,-4,17,-1,24,-7,28,-6+flap);
        path('#ff953a',2,8,-4,18,0,25,-6,29,-5+flap);
        poly('#ff5247',4,-13,25,-21+flap,20,-15,30,-17,18,-10,3,-9);
        poly(ink,-13,-5,-13,-25,-5,-20,4,-20,12,-25,11,-6,6,-1,-6,-1);
        poly('#ffa440',-11,-6,-11,-21,-5,-17,4,-17,10,-21,9,-6,5,-3,-5,-3);
        box(-14,-16,23,9,3,ink);rect(-11,-14,6,5,'#66e8ee');rect(-2,-14,8,5,'#66e8ee');
        rect(-10,-14,3,2,paper);rect(0,-14,3,2,paper);
        box(-7,-8,9,5,2,paper);rect(-4,-8,3,2,ink);
        poly(ink,-32,0,26,-3,11,11);
        poly('#fffae1',-28,0,21,-1,10,8);line(10,8,20,0,'#f2ac62');
        box(-8,-4,6,6,2,'#ffb85e');box(3,-4,6,6,2,'#ffb85e');
      });
    });
  }
  // Rockets climb from behind the screen and open one after another over the roofs.
  function show(x,y,t){
    const colors=[['#ffc24e','#fff3c4'],['#6af3ff','#e2fdff'],['#ff6eb0','#ffd9ea'],['#8dffb4','#eaffee'],['#c79bff','#f2e6ff']];
    for(let i=0;i<7;i++){
      const a=(t-i*330)/1300;if(a<0||a>1)continue;
      const [c,pale]=colors[i%5],foot=[30,8,54,20,42,2,60][i],size=[36,30,34,40,30,36,32][i];
      const u=x+foot+[4,-16,14,-6,18,-24,10][i],v=y-43+foot/2-[62,50,56,86,44,72,60][i];
      if(a<.26){
        const s=1-(1-a/.26)**2,px=x+foot+(u-x-foot)*s,py=y-43+foot/2+(v-y+43-foot/2)*s;
        for(let k=6;k>=0;k--)rect(px-(k<3?1:0),py+k*3,k<3?2:1,3,k?k%2?c:gold:paper);
        continue;
      }
      const e=(a-.26)/.74,r=size*(1-(1-e)**3),fall=15*e*e;
      CityPaint.halo(u,v,size*1.9,c,1-e);
      if(e<.16){CityPaint.halo(u,v,24,paper,1-e*6);oval(u,v,4,4,paper);}
      if(r<9)continue;
      ctx.save();ctx.globalAlpha*=Math.min(1,(1-e)/.4);
      for(let k=0;k<16;k++){
        const d=k*Math.PI/8+i,far=k%2?1:.68,tail=far*(.45+.5*e),du=Math.cos(d)*r,dv=Math.sin(d)*r;
        line(u+du*tail,v+dv*tail+fall*.6,u+du*far,v+dv*far+fall,c,k%2?2:1);
        rect(u+du*far,v+dv*far+fall,2,2,(k+round(t/70))%3?pale:c);
        if(k%2)rect(u+du*.3,v+dv*.3+fall,2,2,pale);
      }
      // The last embers crackle.
      if(e>.45)for(let k=0;k<5;k++){
        const d=(k*5+round(t/90)*3)%16*Math.PI/8,far=r*(.5+k%3*.28);
        spark(round(u+Math.cos(d)*far),round(v+Math.sin(d)*far+fall),paper,k%2+1);
      }
      ctx.restore();
    }
  }
  function fountain(x,y,t){
    for(let j=0;j<6;j++){
      const v=((t+180*j)%1010)/1010;
      for(const s of [-1,1])for(let k=0;k<14;k++){
        const a=v-.012*k;if(a<0)continue;
        rect(x+s*34*a,y+8-223*a*(1-a),2,3,k%2?'#93efff':'#fffdcf');
      }
    }
    const a=(t%1500)/1500;
    angled(x+50*a-25,y+7-358*a*(1-a),(a-.48)*2.65,()=>{
      CityPaint.halo(0,0,24,'#ffb549',.79);
      poly('#fe7935',-6,0,-17,-8,-15,0,-17,8);
      oval(0,0,10,7,ink);oval(0,0,9,6,gold);oval(4,-2,3,3,paper);rect(5,-3,2,3,ink);
      line(-4,-3,0,-3,'#ff8d49',2);spark(-4,5,paper,3);
    });
  }
  function liftoff(x,y,t){
    const p=t/3150,h=round(175*(1-(2*p-1)**2));
    at(x+round(Math.sin(p*11)*9),y-h,()=>{
      for(let j=0;j<8;j++){
        const d=((t/26+8*j)%52);
        oval(round(Math.sin(t/270+j*5)*d*.3),17+round(d),3+round(d/9),4,'#ffe7db76');
      }
      poly('#ff6b39',-11,8,0,32,11,8);poly('#fff8a5',-6,9,0,24,6,9);
      box(10,-10,14,18,4,ink);box(12,-8,10,14,3,paper);box(14,-6,6,9,1,ink);
      box(-16,-14,33,27,5,ink);box(-14,-12,29,22,4,paper);
      oval(0,-12,14,4,'#ad6860');oval(0,-12,12,3,'#522840');
      label('#1',0,-5,'#e84443',1.5,'center',.5);
    });
  }
  function saucer(x,y,t,l){
    const clamp=v=>Math.min(1,Math.max(0,v));
    const travel=(t<760?1-clamp(t/760):clamp((t-2220)/950));
    const side=x<l.width/2?1:-1;
    const lift=clamp((t-1020)/980),h=Math.min(95,y-36);
    const dx=round(side*travel*travel*190),dy=round(-h-travel*70+4*Math.sin(t/145));
    at(x,y,()=>{
      if(t>=760&&t<2220){
        const spread=round(25*Math.min(1,(t-760)/245,(2220-t)/240));
        poly('#70ffce66',-6,dy,6,dy,spread,6,-spread,6);
        CityPaint.halo(0,-2,30,'#53ffef',.77);
        for(let j=0;j<9;j++){
          const v=(t/23+j*13)%h;
          rect(Math.sin(j*3+t/260)*(1-v/h)*18,-v,2,2,'#dcfff5');
        }
        if(lift<1){
          const u=round(Math.sin(lift*10)*5),v=round(-9-lift*(h-8));
          poly(ink,u-14,v-6,u+13,v-6,u,v+12);
          poly(gold,u-10,v-4,u+9,v-4,u,v+9);
          rect(u-12,v-6,24,4,'#ff8241');oval(u-3,v,2,2,red);oval(u+4,v-1,2,2,red);
        }
      }
      at(dx,dy,()=>{
        oval(0,0,33,11,ink);oval(0,0,30,8,'#796aca');
        oval(0,-3,29,6,'#a590ff');oval(0,-7,16,15,ink);oval(0,-7,14,13,'#6debff');
        oval(-6,-14,4,2,paper);oval(1,-7,10,9,'#65ef84');
        for(const s of [-1,1])oval(1+s*4,-9,2,3,ink);
        oval(0,-1,31,6,ink);oval(0,-3,29,4,'#504fa1');
        for(let i=-2;i<=2;i++)CityPaint.light(11*i,1-i*i*.65,(i+Math.floor(t/170))%2?gold:mint,9);
      });
    });
  }
  function concert(x,y,t,l){
    const beat=t/375,amp=.55+.45*Math.cos(Math.PI*2*beat);
    const toward=x<l.width/2?1:-1;
    at(x,y,()=>{
      for(const [s,c] of [[-1,'#43fff2'],[1,'#ff69cc']]){
        const dx=round(46*Math.sin(beat*.82+s)+27*toward);
        poly(c+'47',s*15,12,dx-15,-93,dx+15,-93,s*18,12);
        CityPaint.halo(15*s,2,42,c,.6+amp*.42);
      }
      for(let j=-6;j<=6;j++){
        const h=round((3+2.5*Math.sin(beat*3+j))*amp+1);
        for(let k=0;k<h;k++)rect(j*5-2,35-3*k,4,2,[mint,mint,'#49cbff',gold,'#ff6589','#fc709a','#fd9ae9'][k]);
      }
      for(let i=0;i<6;i++){
        const p=(t+i*367)%1760/1760;
        const a=round(Math.sin(p*6+i*3.5)*22+toward*p*30),b=round(-14-p*78);
        const c=[gold,mint,'#ff9bd9'][i%3];
        oval(a,b,5,4,ink);oval(a,b,4,3,c);rect(a+2,b-13,2,13,c);rect(a+3,b-13,6,4,c);
      }
    });
  }
  function birds(x,y,t,l){
    const side=x>l.width/2?-1:1;
    for(let i=0;i<7;i++){
      const u=(t-i*154)/2080;
      if(u<0||u>1)continue;
      const a=round(u*(166+12*i)+Math.sin(u*10+i)*10),b=round((94+12*i)*Math.sin(u*2.13));
      const wing=round(Math.sin(t/88+i)*13);
      at(x+side*a,y-b,()=>{
        ctx.scale(side,1);ctx.globalAlpha*=Math.min(1,8*u,6-6*u);
        poly('#ffbb7b',-6,0,0,-wing-4,4,1);
        poly(ink,-16,-6,-6,-2,4,-2,9,-9,16,-6,10,-5,6,4,-3,6);
        poly(paper,-12,-4,1,0,9,-7,12,-6,9,-6,4,3,-3,4);
        poly(i%2?'#8cfafa':'#ff9799',-5,2,-15,wing-2,3,1);
        line(-5,2,-14,wing-2,paper);
        if(i%2)spark(-17,6,gold,2);
      });
    }
  }
  // The wheel turns slowly on its own and makes one quick round for a visitor.
  // Cabins hang from the rim, so they stay upright.
  function wheel(x,y,t,active){
    const bright=['#ff8382','#61efff','#ffcc64','#c093ff'],R=30;
    const still=reduced.matches?0:clock,q=Math.min(t/3200,1);
    const spin=still/9500+(active?2*Math.PI*(1-Math.cos(Math.PI*q)):0);
    const {halo,light,stamp}=CityPaint;
    at(x,y,()=>{
      halo(0,0,53,active?'#ff738b':'#a761fc',active?.62:.32);
      // Back legs, then the rim, then the front legs with the hub.
      const leg=(s,dx,dy,c,d)=>{line(s*17+dx,41+dy,dx,dy,ink,5);line(s*17+dx,41+dy,dx,dy,c,3);line(s*17+dx+1,41+dy,dx+1,dy,d);};
      for(const s of [-1,1])leg(s,5,-3,'#4d6494','#6d86b8');
      for(let k=0;k<8;k++){
        const u=spin+k*Math.PI/4;
        line(3,-2,round(3+R*Math.cos(u)),round(-2+R*Math.sin(u)),'#5a4f8a');
        line(0,0,round(R*Math.cos(u)),round(R*Math.sin(u)),'#a3aedb');
      }
      stamp('rim',70,70,-33,-36,()=>{
        const ring=(cx,cy,r,w,c)=>{
          for(let v=-r-w;v<=r+w;v++)for(let u=-r-w;u<=r+w;u++){const d=Math.hypot(u,v);if(d>r-w/2&&d<=r+w/2)rect(cx+u,cy+v,1,1,c);}
        };
        ring(36,34,R,4,'#2c2450');ring(36,34,R,2,'#7a4a8c');
        for(let k=0;k<16;k++){const a=k*Math.PI/8;line(round(33+R*Math.cos(a)),round(36+R*Math.sin(a)),round(36+R*Math.cos(a)),round(34+R*Math.sin(a)),'#3d3164');}
        ring(33,36,R,5,ink);ring(33,36,R,3,'#ec6695');ring(33,36,R+1,1,'#ffba9f');ring(33,36,R-7,1.4,'#9f86eb');
      });
      for(let k=0;k<16;k++){
        const u=spin+(k+.5)*Math.PI/8,on=.5+.5*Math.sin(still/420-k*Math.PI/4);
        ctx.save();ctx.globalAlpha*=active?1:.35+.65*on;
        light(round(R*Math.cos(u)),round(R*Math.sin(u)),bright[k%4],7);ctx.restore();
      }
      for(let k=0;k<8;k++){
        const u=spin+k*Math.PI/4,a=round(R*Math.cos(u)),b=round(R*Math.sin(u)),c=bright[k%4];
        rect(a,b,1,4,ink);box(a-6,b+2,13,11,3,ink);
        box(a-5,b+3,11,9,2,c);rect(a-4,b+4,9,5,'#332958');
        rect(a-3,b+6,3,3,k%3?'#ffbe8a':'#ffd9a8');rect(a+2,b+6,2,3,k%2?'#ffbe8a':c);
        rect(a-4,b+4,2,2,'#ffffff66');
        if(active)halo(a,b+5,11,c,.7);
      }
      for(const s of [-1,1])leg(s,0,0,'#7290ba','#ffcd8c');
      oval(0,0,7,7,ink);oval(0,0,5,5,'#eb507e');oval(0,0,3,3,gold);
      if(!active)return;
      spark(0,0,paper,5);
      for(let i=0;i<12;i++){
        const u=(t-132*i)/1800;
        if(u<0||u>1)continue;
        const a=round((i%2?-22:18)+u*(60+i*3)+10*Math.sin(i+u*8)),b=round(-8-u*(65+i*4));
        const c=bright[i%4];
        ctx.save();ctx.globalAlpha*=Math.min(1,u*6,(1-u)*6);
        line(a,b+4,a+2,b+15,'#ffe6be');
        oval(a,b,5,6,ink);oval(a,b-1,4,5,c);
        rect(a-2,b-4,2,3,paper);rect(a-1,b+5,3,2,c);
        if(i%3===0)spark(a-9,b+1,paper,3);
        ctx.restore();
      }
    });
  }
  // The dome is a real half sphere. Its slit and the telescope point the same way.
  function dome(){
    const R=23,cx=26,cy=26;
    for(let v=-R-1;v<=10;v++)for(let u=-R-1;u<=R+1;u++){
      // The lower edge is the front half of an ellipse, everything above is the sphere.
      const inside=(r)=>v<=0?u*u+v*v<=r*r:(u/r)**2+(v/(r*.4))**2<=1;
      if(!inside(R+1.2))continue;
      if(!inside(R)){rect(cx+u,cy+v,1,1,ink);continue;}
      const z=Math.sqrt(Math.max(0,R*R-u*u-Math.min(0,v)**2)),lit=(-u*.62-v*.72+z*.35)/R;
      const tones=['#465c94','#576ca3','#7389bd','#93b3dd','#c3dcf5'];
      let c=tones[Math.max(0,Math.min(4,Math.floor((lit+.35)*3.6)))];
      // Meridian ribs meet at the top of the dome.
      const angle=Math.atan2(u,z*.92-v*.4);
      if(Math.abs(Math.sin(angle*4))<.13&&v<4&&v>-R+4)c='#4e639a';
      const slit=u+1+17*Math.sqrt((v+R)/(R+5));
      if(v<4&&v>-R&&Math.abs(slit)<=6)c=Math.abs(slit)>4.6?'#e6edff':'#1b2146';
      rect(cx+u,cy+v,1,1,c);
    }
  }
  function observatory(x,y,t,active,layout){
    const {halo,light,stamp}=CityPaint,still=reduced.matches?0:clock;
    at(x,y+7,()=>{
      // Cornice, dome and the barrel that looks out of the slit.
      oval(0,1,27,11,ink);oval(0,0,26,10,'#48c8f8');oval(0,-1,25,10,'#2c345d');
      stamp('dome',54,40,-26,-30,dome);
    });
    at(x,y,()=>{
      // The barrel leaves the dome through the slit. q runs along it, w is half its width.
      const tube=(c,q0,q1,w,off=0)=>{
        const k=.707,ax=-7,ay=-7,f=(q,n)=>[ax-k*q+k*n,ay-k*q-k*n];
        poly(c,...f(q0,off-w),...f(q0,off+w),...f(q1,off+w),...f(q1,off-w));
      };
      tube(ink,0,34,6);tube('#d98a4a',0,33,4.6);tube('#ffd08a',0,33,1.2,2.4);tube('#a85a48',0,33,1.1,-3.4);
      tube('#241c3ecc',0,4,4.6);tube('#241c3e66',4,7,4.6);
      for(const q of [14,24])tube('#7a4658',q,q+2.4,5.6);
      tube(ink,31,38,7.6);tube('#629bcf',32.5,37,6);tube('#aef6ff',35.5,37,6);
      const glint=active?1:.45+.3*Math.sin(still/1200);
      halo(-34,-35,active?32:15,'#6dfaff',glint);
      if(!active){
        // Now and then a shooting star crosses the sky above.
        const q=(still%9000)/1100;
        if(!reduced.matches&&q<1){
          const u=round(44-80*q),v=round(-78+34*q);
          ctx.save();ctx.globalAlpha*=Math.sin(q*Math.PI);
          line(u,v,u+15,v-6,'#9cdeff88');line(u,v,u+6,v-2,paper);spark(u,v,paper,2);ctx.restore();
        }
        return;
      }
      // Keep the cat under the header on short, wide screens.
      const dy=layout.plan==='wide'?Math.max(0,Math.min(30,round(37*CityCamera.view.scale+91-(y-CityCamera.view.top)))):0;
      ctx.translate(18,dy);
      // A shooting star draws a tiny cat constellation over the dome.
      const stars=[[-116,-59],[-125,-91],[-107,-80],[-81,-80],[-63,-91],[-72,-59],[-94,-49],[-116,-59]];
      const progress=Math.min(7,t/180);
      const [a,b]=stars[Math.floor(progress)];
      poly('#88ceff25',-52,-40-dy,-57,-30-dy,a-6,b+5,a+6,b-5);
      for(let i=0;i<progress;i++){
        const [u,v]=stars[i],[p,q]=stars[i+1],f=Math.min(1,progress-i);
        line(u,v,u+(p-u)*f,v+(q-v)*f,'#9cefff',2);
        light(u,v,'#50ffff',14);spark(u,v,paper,4);
      }
      if(progress===7){
        for(const s of [-1,1]){
          const u=-94+s*10;
          if(t>1730&&t<2170&&s===1)line(u-3,-67,u+3,-67,paper,2);
          else oval(u,-67,2,4,paper);
          line(-94,-60,-94+s*3,-63,'#ff92bc',2);
          for(let k=0;k<2;k++)line(-94+s*16,-62+k*3,-94+s*33,-64+8*k,'#adceff');
        }
      }
      for(let i=0;i<9;i++){
        const f=(t-220*i)/850;
        if(f<0||f>1)continue;
        const u=-8-12*i-76*f,v=-133-8*(i%3)+108*f;
        line(u,v,u+18,v-25,'#9cdeff8c',2);line(u,v,u+8,v-11,paper);
        spark(u,v,i%3?paper:gold,4);
      }
    });
  }
  // ---- Quiet loops of the places nobody has tapped yet
  const idle={
    light(t){
      // The lamp head follows its own faint beam across the sky.
      const {iso,halo}=CityPaint,[x,y]=iso(0,0,55),a=-1.75+.42*Math.sin(t/4200),dx=Math.cos(a),dy=Math.sin(a);
      const far=150,w=17;
      for(const [k,c] of [[1,'#ffe9a8'],[.5,'#fff2c4']]){
        // The light thins out on its way, so the beam has no visible end.
        const ray=ctx.createRadialGradient(x,y,6,x,y,far);
        for(const [q,a] of [[0,'3c'],[.35,'1e'],[1,'00']])ray.addColorStop(q,c+a);
        poly(ray,x-dy*4,y+dx*4,x+dy*4,y-dx*4,x+dx*far+dy*w*k,y+dy*far-dx*w*k,x+dx*far-dy*w*k,y+dy*far+dx*w*k);
      }
      // Drum of the lamp: q runs along the beam, w is half its width.
      const drum=(c,q0,w0,q1,w1,off=0)=>poly(c,x+dx*q0-dy*(w0+off),y+dy*q0+dx*(w0+off),x+dx*q0-dy*(off-w0),y+dy*q0+dx*(off-w0),
        x+dx*q1-dy*(off-w1),y+dy*q1+dx*(off-w1),x+dx*q1-dy*(w1+off),y+dy*q1+dx*(w1+off));
      rect(x-6,y+4,13,4,ink);rect(x-5,y+4,11,3,'#6a6390');for(const k of [-7,6]){rect(x+k-1,y-3,3,10,ink);rect(x+k,y-2,1,8,'#a7a5bf');}
      drum(ink,-7,4,-4,7);drum(ink,-4,7,8,7.5);drum('#5a5880',-6,3,-4,5.5);drum('#8d8ba3',-4,5.5,5,6);
      drum('#c9cfe4',-4,1.2,5,1.4,3);drum('#5a5880',-4,1,5,1.2,-4.5);drum('#f1b061',5,6.5,7,6.5);drum('#fff3bf',7,5.5,9,5.5);
      halo(x+dx*10,y+dy*10,17,'#ffcd75',.75);
    },
    cinema(t){
      // A silent film: a countdown, a running cat, a moon over the sea, the title.
      const {mural,iso,halo}=CityPaint,q=t%3600,tap=taps.get('cinema'),premiere=tap?.count===3&&clock-tap.at<3400;
      const scene=premiere?3:Math.floor(t/3600)%4;
      mural(-30,-32,13,56,30,'u',()=>{
        const dark=['#2b2140','#243a5e','#1e2a55','#401e44'][scene];
        rect(0,0,56,30,dark);
        if(scene===0){
          const n=3-Math.floor(q/1200),a=(q%1200)/1200*2*Math.PI-Math.PI/2;
          oval(28,15,12,12,'#ffe9c6');oval(28,15,11,11,'#4c3a62');line(28,15,round(28+11*Math.cos(a)),round(15+11*Math.sin(a)),'#ffe9c6');
          label(String(n),28,11,'#fff0a9',1.5,'center',1);
        }else if(scene===1){
          rect(0,20,56,10,'#3f7a5e');rect(0,20,56,1,'#7fc48c');for(let k=0;k<5;k++){const u=((k*17-q/28)%72+72)%72-8;rect(u,13,2,7,'#2c5a4c');oval(u+1,11,4,4,'#3f8f72');}
          const b=Math.abs(round(2*Math.sin(q/90))),s=round(q/110)%2;
          rect(22,14-b,12,5,'#ff9f4f');rect(32,10-b,6,6,'#ffb163');rect(32,8-b,1,2,'#ff9f4f');rect(37,8-b,1,2,'#ff9f4f');rect(36,12-b,1,1,ink);
          rect(18,11-b+s,5,2,'#ff9f4f');for(const k of [23,27,30,33])rect(k+(k+s)%2*2-1,19-b,1,2,'#d97a34');
        }else if(scene===2){
          rect(0,18,56,12,'#2f5f8c');oval(40,9,6,6,'#ffe9b0');oval(38,8,5,5,'#1e2a55');
          for(let k=0;k<9;k++)rect((k*13+round(q/200))%54,20+k%5*2,4,1,k%2?'#7fc0d8':'#4f87b0');
          for(const [u,v] of [[6,5],[14,9],[22,4],[29,8]])rect(u,v,1,1,(round(q/300)+u)%3?paper:'#7fa0c4');
          const u=round(6+q/170);poly('#e06c62',u,19,u+14,19,u+11,23,u+3,23);poly(paper,u+7,17,u+7,7,u+13,17);
        }else{
          label('BIG SCARY',28,6,'#ff9a76',1,'center',0);label('BOSS',28,16,'#fff0a9',1,'center',1);
          for(let k=0;k<6;k++)rect(4+k*9,2,2,1,round(q/400+k)%2?cream():'#9a5a6c');
        }
        // Dust and a passing line keep it looking like old film.
        ctx.globalAlpha=.13;rect((t/37)%56,0,1,30,paper);rect(0,(t/23)%30,56,1,paper);ctx.globalAlpha=1;
      });
      const glow=.34+.07*Math.sin(t/170)+.05*Math.sin(t/71),[x,y]=iso(-2,-20,18);
      halo(x,y,52,['#ffe2a8','#9fe0c0','#8fb4ff','#ff9ab0'][scene],glow,.7);
    },
    pool(t){
      Pastimes.jets(0,-14,t,19,15,8);
      const {halo}=CityPaint;halo(0,-14,33,'#58dbff',.45+.1*Math.sin(t/1100));
      rect(-1,-30-round(1.4*Math.sin(t/210)),3,20,'#cdf8ff');rect(0,-31-round(1.4*Math.sin(t/210)),1,20,paper);
    },
    coffee(t){
      const [x,y]=CityPaint.iso(-3,-12,43);
      Pastimes.puff(x-3,y-3,t,0,2);Pastimes.puff(x+4,y-3,t,1300,2);
    },
    pizza(t){
      const {iso,halo}=CityPaint,[x,y]=iso(-22,-22,36);
      Pastimes.puff(x,y,t,400,3);
      const [a,b]=iso(18,-17,5);halo(a,b,16,'#ff8a3c',.35+.12*Math.sin(t/130)+.08*Math.sin(t/47));
    },
    vinyl(t){
      const {iso,halo,stamp}=CityPaint,[x,y]=iso(-8,-14,45);
      stamp('record',35,35,x-17,y-17,()=>{
        for(let v=-17;v<=17;v++)for(let u=-17;u<=17;u++){
          const d=Math.hypot(u,v);if(d>17.3)continue;
          rect(17+u,17+v,1,1,d>16.2?ink:d>14.8?'#ff89dd':d<2?paper:d<6?'#ff4778':d<7?ink:round(d*1.4)%3===0?'#46357a':'#2a2048');
        }
      });
      // Two soft highlights and a mark on the label show that it turns.
      const a=t/1500*2*Math.PI;
      for(const s of [0,Math.PI])for(let k=-3;k<=3;k++)for(const r of [9,11,13]){
        const u=s-.75+k*.09;rect(round(x+r*Math.cos(u)),round(y+r*Math.sin(u)),1,1,k%3?'#7d68b8':'#b8a6ee');
      }
      rect(round(x+4*Math.cos(a)),round(y+4*Math.sin(a)),2,2,'#ffd16a');rect(round(x-4*Math.cos(a)),round(y-4*Math.sin(a)),1,1,paper);
      line(x+18,y-15,x+17,y-6,ink,3);line(x+17,y-6,x+9,y+1,ink,3);line(x+18,y-15,x+17,y-6,'#cfd6ea');line(x+17,y-6,x+9,y+1,'#cfd6ea');
      halo(x,y,30,'#ff63c4',.3+.08*Math.sin(t/700));
      Pastimes.notes(x-18,y-6,t,-7);
    },
    press(t){
      // Loose pages lift off the counter in the wind.
      const {iso}=CityPaint;
      for(let k=0;k<2;k++){
        const q=(t/7000+k*.5)%1;if(q>.8)continue;
        const [x,y]=iso(-14,20,8),u=round(x-q*46+Math.sin(q*14+k)*6),v=round(y-Math.sin(q*3.4)*26+q*12);
        ctx.save();ctx.globalAlpha*=Math.min(1,q*9,(.8-q)*7);
        const f=Math.sin(t/160+k*2);rect(u,v,5,f>0?3:2,paper);rect(u+1,v+1,3,1,'#8a86a0');ctx.restore();
      }
    }
  };
  // The loops are painted before the offices, the reactions after everything else.
  function loops(l,t,visible){
    for(const p of places(l))
      if(idle[p.id]&&visible(p.x,p.base-20,150))at(p.x,p.base,()=>idle[p.id](t));
  }
  function draw(l){
    const handlers={bridge:courier,light:beam,cinema:show,pool:fountain,coffee:liftoff,pizza:saucer,vinyl:concert,press:birds};
    for(const p of places(l)){
      const item=taps.get(p.id),on=hover==='secret-'+p.id;
      const u=p.x+(p.id==='bridge'?26:0),v=p.y-(p.id==='bridge'?24:9);
      if(on&&!careerOpen)CityPaint.halo(u,v,32,'#ffef9c',.75);
      const attraction=p.id==='wheel'?wheel:p.id==='stars'?observatory:null;
      if(attraction){
        const active=item?.count===3&&clock-item.at<3400;
        const t=active?(reduced.matches?1330:clock-item.at):0;
        attraction(p.x,p.y,t,active,l);
      }
      if(!item)continue;
      const {count,at}=item,dt=clock-at;
      if(dt>(count===3?3400:2400)){taps.delete(p.id);continue;}
      if(count<3){
        const ty=p.id==='bridge'?v-21:p.y-p.h/2-5;
        for(let k=0;k<3;k++){
          const px=u+(k-1)*10;
          oval(px,ty,4,4,ink);oval(px,ty,2,2,k<count?gold:'#65658a');
        }
        if(dt<420)spark(u,v,paper,reduced.matches?4:round(6*(1-dt/420)));
      }else if(!attraction){
        ctx.save();
        if(!reduced.matches)ctx.globalAlpha=Math.min(1,(3400-dt)/400);
        handlers[p.id](p.x,p.y,reduced.matches?1330:dt,l);
        ctx.restore();
      }
    }
  }
  return {places,bounds,controls,activate,paint,loops,draw,active:()=>taps.size>0};
})();
if(typeof module!=='undefined')module.exports=CitySecrets;
