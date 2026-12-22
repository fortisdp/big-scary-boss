'use strict';

// Side view from the bridge. The skyline is painted once in the map's palette,
// then viewed through the warm haze of the sunrise.
const Morning=(()=>{
  const glow=CityPaint.halo,dark='#1c1935',steel='#443557',sun='#ffbc7e';
  function surface(w,h){
    return Object.assign(document.createElement('canvas'),{width:w,height:h});
  }
  const city=surface(600,170),plain=surface(600,170),coach=surface(132,54);
  function into(c,paint){
    const previous=ctx;
    ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
    try{ctx.clearRect(0,0,c.width,c.height);paint();}finally{ctx=previous;}
  }
  // Only NEXUS stands clear. The other offices are scattered through the haze
  // and look out from behind the blocks in front of them.
  function district(offices){
    const r=rng(3619);
    // Every tower faces the viewer, like the street below it.
    function block(x,w,y,bright){
      const [wall,shade,roof,glass]=bright?
        ['#4d4a78','#3b3866','#8f86ad','#8180b4']:['#7d5682','#6b4a77','#c98495','#c97b84'];
      rect(x,y,w,170-y,wall);rect(x+w-round(w*.22),y,round(w*.22),170-y,shade);
      rect(x,y,w,1,roof);rect(x,y,1,170-y,roof);
      const kind=r();
      if(kind<.3){rect(x+4,y-5,w-9,5,wall);rect(x+4,y-5,w-9,1,roof);}
      else if(kind<.5){rect(x+round(w/2),y-13,1,13,shade);rect(x+round(w/2),y-13,1,2,paper);}
      else if(kind<.62){rect(x+3,y-7,8,5,shade);rect(x+4,y-2,1,2,shade);rect(x+9,y-2,1,2,shade);}
      for(let v=y+4;v<164;v+=6)for(let u=x+3;u<x+w-3;u+=4){
        const c=r();
        if(c<.62)rect(u,v,2,3,c<.08?'#ffe7ae':c<.2?sun:c<.4?glass:'#30264766');
      }
    }
    for(let x=-9;x<600;){const w=round(24+r()*20);block(x,w,round(58+r()*50),false);x+=w+round(r()*3);}
    // The offices from the city map, seen from the front.
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    for(const [n,x,y,k] of offices){
      const c=Facades.image(n),w=round(c.width*k),h=round(c.height*k);
      ctx.drawImage(c,round(x-w/2),y-h,w,h);
    }
    ctx.restore();
    if(offices.length){
      ctx.globalCompositeOperation='source-atop';rect(0,0,600,170,'#a9608a8c');ctx.globalCompositeOperation='source-over';
      for(let x=-14;x<600;){const w=round(17+r()*22);block(x,w,round(92+r()*34),false);x+=w+round(r()*9);}
    }
    Facades.draw(6,offices.length?300:330,offices.length?172:176);
    for(let x=-10;x<600;){
      const w=round(15+24*r());
      block(x,w,round(128+r()*26),true);x+=w+round(r()*4);
    }
    ctx.globalCompositeOperation='source-atop';
    const haze=ctx.createLinearGradient(0,40,0,166);
    haze.addColorStop(0,'#d86f8f55');haze.addColorStop(.6,'#cc688775');haze.addColorStop(1,'#ff947da5');
    rect(0,0,600,166,haze);
    ctx.globalCompositeOperation='source-over';
    for(let x=0;x<600;x+=6){
      const y=round(159+r()*5);
      oval(x,y,6,6,'#474363');oval(x-2,y-2,4,3,'#675477');
      if(r()<.26)rect(x,y-2,2,1,'#fff7ce');
    }
    rect(0,165,600,3,'#564061');rect(0,168,600,1,'#ffab86');
  }
  let ready=false;
  function vista(scroll,offices=true){
    if(!ready){
      into(city,()=>district([[5,58,150,.62],[3,151,139,.5],[1,222,131,.5],[4,417,146,.58],[2,520,140,.6]]));
      into(plain,()=>district([]));ready=true;
    }
    ctx.drawImage(offices?city:plain,-round(scroll),0);
    glow(269,115,101,'#ff9554',.33);
  }
  function wheel(x,angle){
    at(x,-8,()=>{
      oval(0,0,8,8,dark);oval(0,0,6,6,'#413551');oval(0,0,5,5,'#e5a684');
      oval(0,0,4,4,'#786078');oval(0,0,2,2,'#ffc58f');
      for(let i=0;i<5;i++){
        const a=angle+i*2*Math.PI/5;
        rect(3.5*Math.cos(a),3.5*Math.sin(a),1,1,paper);
      }
      rect(-2,-5,5,1,paper);rect(-2,6,5,1,'#895c6f');
    });
  }
  function door(x,slide){
    at(x,-36,()=>{
      box(-10,0,20,30,2,dark);
      rect(-9,2,18,26,'#5a4057');rect(-8,25,16,3,'#332640');rect(-8,25,16,1,sun);
      for(const dir of [-1,1]){
        const a=dir*(slide+4)-4;
        box(a,1,8,28,1,dark);rect(a+1,2,6,25,'#885570');rect(a+1,3,6,14,'#39334f');
        rect(a+1,19,6,7,'#432e49');rect(a+2,4,3,12,'#645777');
        line(a+2,10,a+6,6,'#ffdfc3a6');rect(a+1,2,6,1,'#d98675');
      }
    });
  }
  function bus(time,travel,slide=0){
    // Only the sprung body rises over the seams. Axles stay level with the road.
    const bounce=x=>Math.max(0,1-Math.abs(((travel+x+500)%100)-50)/10);
    const dy=travel?-round(Math.max(bounce(33),bounce(-35))):0;
    into(coach,()=>at(64,51,()=>{
      at(0,dy,()=>{
        box(-58,-42,116,36,5,dark);box(-55,-40,111,32,3,'#c53f44');
        box(-53,-40,107,26,2,'#ffb662');rect(-55,-36,107,18,'#ffde94');
        rect(-51,-40,100,2,paper);rect(-54,-38,108,1,'#ffdb91');
        box(-37,-45,34,4,1,dark);rect(-36,-44,32,2,'#c57560');rect(-35,-44,29,1,'#ffda9d');
        for(let x=-31;x<-19;x+=3)rect(x,-43,2,1,steel);
        box(12,-44,20,2,1,dark);rect(13,-43,18,1,'#f9a467');
        rect(-55,-16,110,6,'#eb5a42');rect(-55,-17,110,1,'#ffeda9');
        rect(-55,-11,110,2,'#a83642');rect(-54,-7,110,3,dark);
        rect(-54,-8,110,1,'#f7976b');
        for(let i=0;i<4;i++)rect(-53,-16+i*2,7,1,'#87364a');
        rect(-57,-16,3,5,'#ff3862');rect(-57,-16,3,2,paper);
        // Recessed window frames with passengers, moving glass highlights and a driver.
        for(const [x,w] of [[-53,13],[-39,13],[-25,13],[-11,13],[24,12],[37,12]]){
          box(x,-36,w,17,1,dark);rect(x+1,-35,w-2,12,'#755476');
          rect(x+1,-35,w-2,4,'#b36e78');rect(x+1,-31,w-2,1,'#473753');
          if(x!==-25){
            const bob=round(.62*Math.sin(time/320+x));
            at(x+6,-25+bob,()=>{
              oval(0,0,3,4,'#372843');oval(0,4-bob,5,1,'#372843');
              if(x===37){rect(-2,-4,7,2,dark);rect(2,-1,2,2,sun);line(1,2,5,3,dark,2);}
            });
          }
          const a=round((time*.018-x+120)%34);
          if(a<21)for(let y=0;y<13;y++){
            const first=Math.max(1,a-round(y*.6)),end=Math.min(w-2,a-round(y*.6)+3);
            if(first<=end)rect(x+first,y-34,end-first+1,1,'#ffe1b85c');
          }
          line(x+2,-29,x+6,-33,'#ffd6be93');rect(x+1,-35,w-2,1,'#f6b693');rect(x+1,-19,w-2,1,'#fff3c7');
        }
        door(13,slide);
        for(const x of [-35,33]){
          oval(x,-8,10,10,dark);ctx.clearRect(x-10,-5,21,8);
          path('#ff925b',1,x-10,-11,x-8,-15,x-4,-18,x+4,-18,x+8,-15,x+10,-11);
        }
        rect(50,-36,6,17,dark);rect(51,-35,4,14,'#ba7b87');rect(54,-34,2,12,'#fff2be');
        path(dark,1,55,-31,60,-31,61,-29);box(59,-29,4,7,1,dark);rect(60,-28,2,4,'#a46a76');
        box(49,-17,9,6,1,'#ff9a56');rect(51,-16,6,4,paper);
        box(47,-10,12,4,1,dark);rect(48,-10,10,1,'#e7a98d');
        rect(-17,-14,4,2,'#ffdc79');rect(43,-40,6,1,'#fffac6');
      });
      wheel(-35,travel/8);wheel(33,travel/8);
    }));
  }
  function bridge(t,duration){
    const u=Math.min(1,t/duration),pan=round(u*289),x=round(139+192*u);
    vista(41*u);
    const r=rng(71);
    for(let i=0;i<112;i++){
      const y=round(170+r()*100),light=i%2;
      rect((light?202+r()*132:r()*480)+Math.sin(t/450+i)*6,y,5+r()*22,1+i%2,light?'#ffd89293':'#df879090');
    }
    for(let i=0;i<3;i++){
      const a=100+403*i-round(108*u);
      rect(a-6,36,12,144,'#292642');rect(a-5,36,2,140,'#c47479');
      rect(a,38,3,136,'#423554');box(a-9,32,18,9,2,dark);rect(a-7,32,13,1,'#d68b80');
      rect(a-3,29,6,3,'#ff725f');glow(a,30,13,'#ff5b33',.55);
      for(const dir of [-1,1])for(let k=1;k<=5;k++){
        const b=a+dir*28*k;
        line(a,38+k*2,b,178,'#34294eba',2);rect(b-2,172,6,6,dark);
      }
    }
    rect(0,167,480,1,'#674560');rect(0,157,480,3,steel);rect(0,157,480,1,'#f6907c');
    for(let i=-1;i<12;i++){
      const a=i*50-pan%50;
      rect(a,157,3,21,steel);rect(a,157,1,20,'#cb7b7b');
    }
    for(let i=0;i<5;i++){
      const a=i*169+38-pan%169;
      path(dark,4,a,177,a,88,a+11,77,a+22,77);rect(a,89,1,87,'#925874');
      rect(a+11,80,15,3,paper);rect(a+12,83,13,1,sun);glow(a+19,83,36,'#ffb358',.74);
      box(a-2,166,8,12,1,dark);
    }
    rect(0,175,480,3,dark);rect(0,178,480,16,'#48364f');rect(0,178,480,1,'#ba6567');
    for(let i=-1;i<7;i++){
      const a=i*100-pan%100;
      line(a+50,178,a+45,194,'#302840',2);
      rect(a,189,49,2,'#e19a83');rect(a+9,182,16,1,'#68425c');
      rect(a+65,185,7,1,'#68425c');rect(a+46,179,8,1,'#dd8480');
    }
    for(let i=0;i<4;i++){
      const a=98+i*310-pan;
      poly('#332847',a-48,202,a+48,202,a+18,222,a+18,270,a-18,270,a-18,222);
      rect(a-19,221,37,3,steel);rect(a-18,224,4,40,'#784665');
    }
    rect(0,193,480,12,dark);rect(0,194,480,2,'#df7963');rect(0,196,480,4,'#573854');
    for(let a=-pan%32;a<480;a+=32){rect(a,196,2,4,'#271f3e');rect(a+2,197,2,1,'#ffb583');}
    oval(x,188,58,3,'#19152bd1');
    bus(t,x+pan);
    poly('#ffd99430',x+54,171,x+119,178,x+134,186,x+54,176);
    ctx.drawImage(coach,x-64,137);
    glow(x+55,174,22,'#ffac44',.84);glow(x-55,174,10,'#ff293e',.56);
  }
  return {bridge,vista};
})();
