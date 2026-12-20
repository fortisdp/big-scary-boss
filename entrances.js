'use strict';

// Everything is painted on the same 480-wide stage. Props which tell the
// story stay within the central 310 pixels visible in portrait mode.
const Entrances=(()=>{
  const {halo}=CityPaint;
  const cream='#ffedba',brass='#eb9954',teal='#6cffff',night='#16162e';
  function wash(top,bottom,y=184){
    const g=ctx.createLinearGradient(0,-20,0,y);
    g.addColorStop(0,top);g.addColorStop(1,bottom);
    rect(-175,-350,860,940,g);
  }
  function ledge(y,wood,light){
    rect(-180,y,880,435,ink);rect(-180,y+3,880,9,light);
    rect(-180,y+5,880,6,wood);rect(-180,y+14,880,410,wood);
    for(let i=-185;i<696;i+=50){
      rect(i,y+17,4,338,'#24162a63');rect(i+4,y+18,2,334,'#ffcf801c');
    }
  }
  function frame(x,y,w,h,c){
    box(x,y,w,h,5,ink);box(x+3,y+3,w-6,h-6,3,c);
    box(x+6,y+6,w-12,h-12,2,ink);
  }
  function sign(text,x,y,w,c){
    frame(x-w/2,y,w,30,c);
    label(text,x,y+9,paper,1.5,'center',.5);
  }
  function lamp(x,y){
    rect(x-2,y-230,4,230,ink);
    box(x-8,y-7,16,10,3,ink);oval(x,y+9,17,11,ink);
    oval(x,y+9,14,9,'#a95540');oval(x,y+12,13,5,brass);oval(x,y+13,9,3,cream);
    halo(x,y+21,64,'#ffb662',.72);
  }
  function actor(job,t,talk,x,y,k,gaze,flinch=0,smile=false){
    StoryFilm.actor(x,y,k,()=>Applicant.draw(job.index,t,{inside:true,talk,gaze,flinch,smile}));
  }
  function arch(x,y,r,color,rim){
    oval(x,y,r,r,night);rect(x-r,y,r*2+1,340,night);
    oval(x,y,r-4,r-4,rim);rect(x-r+4,y,r*2-7,340,rim);
    oval(x,y,r-9,r-9,ink);rect(x-r+9,y,r*2-17,340,ink);
    oval(x,y,r-12,r-12,color);rect(x-r+12,y,r*2-23,340,color);
  }
  function foyer(){
    wash('#693e51','#e3905c');
    for(let x=-125;x<640;x+=31){
      rect(x,-220,3,391,'#65394a');rect(x+3,-220,1,391,'#ffbd7040');
    }
    for(const x of [-53,216]){
      frame(x,19,173,138,'#784154');
      rect(x+8,27,157,122,'#ffd487');
      for(let k=0;k<7;k++){
        const h=25+(k*37)%45;
        rect(x+9+k*22,149-h,21,h,k%2?'#c96c5e':'#eb8464');
        for(let i=1;i<=3;i++)rect(x+13+k*22,149-h+i*6,9,2,'#ffba73');
      }
      rect(x+83,27,6,123,ink);
      for(let j=0;j<5;j++){
        rect(x+5,26+j*9,163,6,'#853e48');
        rect(x+6,26+j*9,161,2,'#ef9562');
      }
    }
    frame(122,31,88,96,'#e99a57');rect(129,38,74,82,'#9b383d');
    for(let j=0;j<4;j++)line(129,99+j*6,194,46+j*6,'#ba4642',3);
    line(154,65,181,90,ink,9);line(155,67,182,91,'#ffc765',5);
    oval(156,63,18,18,ink);oval(156,62,15,15,'#f54d37');oval(150,55,6,3,'#ff9762');
    oval(185,58,6,6,cream);label('MEDIA',166,100,cream,1.5,'center',1);
    sign('БОСС  >',336,91,98,'#e89d58');
    plant(61,190);plant(437,182);
    lamp(211,18);lamp(410,19);
    halo(308,86,104,'#ffac61',.53);
  }
  function ping(t,job,talk){
    const time=Math.max(0,t-360),flight=Math.min(time/625,4.3);
    const x=116+flight*42,bounce=4*(flight%1)*(1-flight%1);
    const y=156-[61,28,16,11,7][Math.floor(flight)]*bounce;
    const follow=between(t,330,2650);
    actor(job,t,talk,235+12*follow,96,.81,-4+8*follow,pulse(t,905,989,1040,1270));
    ledge(165,'#823f3a','#ffbc68');
    rect(-150,167,830,6,'#2e826d');rect(155,167,3,6,paper);
    frame(161,175,158,30,brass);label('ПРИЁМНАЯ',240,184,cream,1.5,'center',.5);
    // The ball crosses the counter in successively lower parabolas.
    oval(x,168,round(5+3*(1-bounce)),2,'#1620418f');
    oval(x,y,8,8,ink);oval(x,y,6,6,'#ec995b');oval(x-1,y-1,5,5,paper);
    line(304,165,337,155,ink,8);line(306,166,335,156,brass,4);
    oval(351,155,25,11,ink);oval(351,153,22,7,'#df3546');oval(348,151,16,4,'#ff6241');
  }

  function coatroom(){
    wash('#48263d','#d27575');
    arch(318,83,54,'#33516a','#ea9486');
    for(let i=0;i<5;i++)rect(282,77+i*14,72,2,'#5ac4bb60');
    rect(316,41,4,107,night);rect(276,94,84,4,night);
    halo(319,80,65,'#52d3d0',.39);
    for(const x of [-110,7,126,424,542]){
      frame(x-58,-45,116,245,'#734253');rect(x-49,-38,98,235,'#844554');
      rect(x-49,45,98,9,ink);rect(x-48,46,96,3,'#ffb475');
      for(let i=-1;i<=1;i++){
        const a=x+i*30,c=['#6c85a5','#ee866e','#4a9c99'][i+1];
        path(ink,4,a-5,51,a-6,43,a,41,a+4,44,a+4,53,a-1,56,a-1,63);
        path(gold,2,a-4,50,a-5,45,a,42,a+5,45,a+5,52,a,57,a,62);
        poly(ink,a,57,a-14,69,a-18,133,a-12,132,a-16,165,a+15,165,a+11,132,a+17,133,a+13,69);
        poly(c,a,62,a-11,70,a-14,128,a-9,121,a-12,161,a+12,161,a+9,120,a+13,126,a+10,71);
        path('#2b224482',2,a-8,69,a,82,a+7,68,a,81,a,156);
        for(let k=0;k<3;k++)rect(a+3,93+k*12,3,3,cream);
      }
      rect(x-52,24,104,7,ink);rect(x-50,25,100,2,brass);
    }
    lamp(201,15);lamp(400,24);
    rect(-140,164,810,322,'#492d42');rect(-139,165,813,5,'#a85950');
    oval(325,183,65,9,'#774452');
  }
  function kitten(t,job,talk){
    const peek=between(t,890,1390),tap=pulse(t,2060,2320,2770,3010);
    const blink=pulse(t,1570,1620,1660,1740);
    actor(job,t,talk,247-37*between(t,80,1250),105,.9,-3+7*peek,4*peek*(1-peek),t>1710);
    at(330,179,()=>{
      const height=round(43*peek);
      ctx.save();ctx.beginPath();ctx.rect(-51,-131,106,115);ctx.clip();
      at(0,4-height,()=>{
        both(()=>{
          poly(ink,-25,-7,-22,-39,-7,-27);
          poly('#ff9744',-22,-11,-20,-34,-8,-23);poly('#de5851',-19,-21,-18,-29,-12,-23);
        });
        box(-25,-27,51,43,13,ink);box(-22,-24,45,38,11,'#f49243');
        poly('#a53e32',-4,-24,5,-24,0,-15);
        both(()=>{
          oval(-6,0,10,8,cream);
          if(blink<.5){oval(-10,-10,5,6,ink);rect(-12,-14,3,3,paper);}
          else line(-14,-8,-7,-9,ink,2);
          path(paper,1,-18,-2,-31,-6);
        });
        poly('#582234',-4,-5,5,-5,0,-1);
      });
      ctx.restore();
      box(-36,-31,72,36,4,ink);rect(-33,-28,66,30,'#bb633c');
      rect(-31,-25,62,20,'#e99755');rect(-5,-26,10,27,'#ffe08a');
      rect(-36,-30,72,4,'#ffbd6c');
      if(peek>.6)both(side=>{
        const v=side===1?round(22*tap):0;
        at(-round(v*.53),0,()=>{
          box(-24,-34-v,15,13+v,4,ink);
          box(-22,-32-v,11,9+v,3,paper);
          if(v>12)oval(-17,-27-v,3,3,'#ee7b77');
        });
      });
    });
  }

  function curtain(){
    wash('#161431','#643466');
    const rand=rng(991);
    for(let j=0;j<186;j++)rect(rand()*770-145,rand()*230-34,1,1,'#ffefcaac');
    arch(240,105,93,'#332355','#b7696a');
    for(let i=0;i<18;i++){
      const a=i*Math.PI/17;
      spark(240+round(Math.cos(a)*71),102-round(Math.sin(a)*71),'#ffcc86',i%3?1:3);
    }
    oval(237,61,19,19,gold);oval(245,56,17,17,'#332355');
    for(const x of [105,378])lamp(x,32);
  }
  function velvet(t,job,talk){
    const p=between(t,20,1220),oracle=between(t,1300,1770);
    at(240,0,()=>both(()=>{
      const hem=round(-113*p);
      for(let y=-205;y<340;y+=2){
        const u=round(hem*(1-.000022*(Math.max(0,Math.min(233,y))-121)**2));
        rect(-355,y,355+u,2,'#511945');
        for(let i=0;i<10;i++){
          const a=u-i*32;
          rect(a-31,y,9,2,'#361638');rect(a-22,y,13,2,'#77244f');rect(a-22,y,3,2,'#9c3458');
        }
        rect(u-5,y,3,2,brass);
      }
      box(hem-38,113,41,13,3,ink);rect(hem-35,116,35,6,gold);
      line(hem-9,119,hem-1,159,brass,2);oval(hem,160,4,8,gold);
    }));
    actor(job,t,talk,242-36*p,112,.72+.15*p,-2+6*oracle,4*oracle*(1-oracle));
    ledge(172,'#43234e','#c76579');
    at(329,139+3*Math.sin(t/296),()=>{
      box(-31,24,63,16,6,ink);rect(-26,28,53,6,brass);rect(-22,30,45,2,gold);
      oval(0,0,33,33,ink);oval(0,0,30,30,'#493370');oval(-2,-3,27,25,'#944dc1');
      oval(-8,-9,19,16,'#ba73dd');
      path(cream,3,-24,-9,-20,-16,-13,-21,-8,-21);
      if(oracle){
        const h=round(12*oracle);
        oval(0,0,19,h+2,ink);oval(0,0,17,h,paper);oval(1,0,8,h,'#0ba5ad');
        rect(0,-h,3,2*h,ink);rect(-4,-4,4,3,paper);
      }
      halo(0,-3,56,'#f05bff',.36+.34*oracle);
      for(let i=0;i<5;i++)spark(38*Math.cos(i*3+t/520),35*Math.sin(i*3+t/520),cream,2);
    });
  }

  function cityWindow(cool){
    wash(cool?'#222750':'#113246',cool?'#df8299':'#eba870');
    const rand=rng(147);
    for(let i=0;i<105;i++)rect(rand()*780-160,rand()*96,1,1,'#fff8cdbb');
    if(cool){
      oval(135,62,21,21,'#ffe7b8');halo(135,62,71,'#fd9c7b',.53);
    }
    for(let i=0;i<2;i++){
      for(let x=-143;x<655;x+=29){
        const y=round(rand()*65)+60+i*30;
        rect(x,y,29,200,i?'#252245':'#644567');
        rect(x,y,4,160,'#20214083');
        for(let u=x+7;u<x+28;u+=7)for(let v=y+7;v<189;v+=8)
          if(rand()>.41)rect(u,v,4,3,rand()>.5?'#fac18d':'#8876b8');
      }
    }
  }
  function skybridge(){
    cityWindow(true);
    for(let x=-146;x<652;x+=102){
      rect(x,-170,9,333,ink);rect(x+5,-170,3,339,'#5477aa');
      poly('#ccfbff1a',x+10,87,x+100,12,x+100,38,x+10,113);
    }
    rect(-175,123,850,6,night);rect(-175,124,850,2,'#80e8ff');
    rect(-175,158,850,343,'#2c3255');rect(-175,158,850,4,night);
    for(let x=-167;x<672;x+=45)line(x,162,240+(x-240)*4,322,'#171836',2);
    for(const y of [169,182,201,230])rect(-175,y,855,2,ink);
    at(240,0,()=>both(()=>{
      poly(night,-355,-64,-99,-64,-1,15,-112,32,-355,3);
      path('#496597',6,-313,4,-114,22,-7,9);
      path(teal,2,-265,11,-112,29,-5,15);
      poly('#16395d',-325,161,-112,161,0,191,0,202);
    }));
  }
  function walkway(t,job,talk){
    const walk=between(t,350,3140);
    for(let i=0;i<4;i++){
      const d=2*((95*i-t/14+380)%380)-110;
      const x=d-14;
      rect(x,-40,12,204,night);rect(x+2,-40,4,201,'#526799');
      rect(x+2,28,1,91,'#96edff');
      line(x,162,x-26,246,'#151938',3);
    }
    sign('А   >   Б',240,21,117,'#6397cd');
    for(let i=0;i<3;i++){
      const x=317+22*i;
      path(i===Math.floor(t/270)%3?paper:'#55c4e6',4,x,109,x+9,117,x,125);
    }
    actor(job,t,talk,179+107*walk,105+3*Math.sin(t/121),.82,3-5*between(t,1510,1900),pulse(t,1760,1910,1970,2290));
    rect(-170,175,850,4,night);rect(-170,179,850,4,'#6de2f8');rect(-170,183,850,44,'#161f43bb');
    for(let i=0;i<5;i++){
      const x=round((i*147-t/6+735)%735)-115;
      rect(x,176,10,65,night);rect(x+2,176,4,65,'#415e92');
    }
  }
  function exchange(){
    cityWindow(false);
    for(let x=-151;x<660;x+=77){
      rect(x,-158,7,366,night);rect(x+1,-160,2,366,'#5e797b');
    }
    for(let x=-89;x<623;x+=185){
      frame(x,67,168,79,'#38606a');rect(x+7,74,154,65,'#152d40');
      for(let i=0;i<5;i++)rect(x+9,78+12*i,150,1,'#275465');
    }
    rect(-170,26,850,38,night);rect(-170,28,850,2,'#57a99e');rect(-170,59,850,2,'#57a99e');
    rect(-170,142,850,173,'#192340');
  }
  function trading(t,job,talk){
    for(let i=0;i<9;i++){
      const x=round(i*124-t/20-209);
      label(['CPC +12%','CPM -3%','RTB +7%'][i%3],x,39,i%3===1?'#f78472':mint,1.5,'left',.5);
    }
    for(let i=0;i<15;i++){
      const x=107+i*10,y=123-round(3*i+9*Math.sin(i+t/495));
      const c=i%4?mint:'#ff8061';
      rect(x,y-7,2,22,c);rect(x-2,y-4,6,14,c);
    }
    const hit=pulse(t,970,1170,1230,1660);
    actor(job,t,talk,222-12*hit,108,.84,-4+8*between(t,688,975),hit);
    ledge(165,'#323449','#669da3');
    at(338,157,()=>{
      oval(0,9,41,6,night);box(-37,-1,74,12,3,ink);rect(-34,2,68,5,brass);
      rect(-5,-85,10,84,ink);rect(-2,-81,4,77,'#8b4d37');
      const swing=t<955?0:round(10*Math.sin((t-955)/91)*Math.exp(-(t-955)/740));
      const x=swing;
      path(ink,5,-18,-79,0,-86,18,-79);
      at(x,-43,()=>{
        oval(-2*x,16,8,8,ink);oval(-2*x,16,5,5,brass);
        box(-24,-31,48,47,18,ink);box(-21,-28,42,41,16,'#c05a27');
        box(-20,-27,33,36,14,'#ef982b');box(-18,-23,18,28,8,gold);
        rect(-14,-17,6,14,cream);
        box(-33,4,66,15,4,ink);rect(-30,7,60,8,brass);rect(-29,7,55,4,'#ffdf62');
        if(t>960&&t<2000)both(()=>path(cream,2,-37,-16,-42,-11,-39,-2));
        halo(-6,-10,46,'#ffb44e',.3+hit*.4);
      });
    });
  }
  function vault(){
    wash('#151329','#6b344c');
    for(let y=-56;y<=226;y+=26){
      rect(-170,y,850,3,ink);rect(-170,y+3,850,1,'#946078');
      for(let x=-154+(y%52?25:0);x<652;x+=57)rect(x,y,3,26,ink);
    }
    for(const x of [45,101,387,430]){
      arch(x,78,26,'#994951','#874358');
      rect(x-1,62,3,130,ink);rect(x-17,96,34,3,ink);
    }
    oval(298,115,99,101,night);oval(298,115,93,96,'#643d55');oval(298,115,87,91,ink);
    for(let j=0;j<24;j++){
      const a=Math.PI*j/12;
      oval(298+round(92*Math.cos(a)),115+round(94*Math.sin(a)),2,2,brass);
    }
    sign('БАНК',145,26,84,'#d79757');
    // The open vault reveals the count's candlelit office.
    ctx.save();ctx.beginPath();ctx.arc(298,115,85,0,2*Math.PI);ctx.clip();
    for(let i=0;i<5;i++){
      const x=222+i*34;
      arch(x,80,17,'#85334d',brass);rect(x-1,72,3,99,night);
      for(let k=0;k<3;k++)rect(x-8,81+k*15,17,2,ink);
    }
    rect(204,145,190,64,'#352034');poly('#ac4352',290,145,322,145,370,191,221,191);
    ctx.restore();
  }
  function lock(t,job,talk){
    const turn=between(t,264,1510),open=between(t,1500,2960);
    halo(302,113,113,'#f35c43',open*.73);
    at(298+round(168*open),115,()=>{
      for(const [r,c] of [[86,night],[82,'#563d59'],[76,'#817186'],[73,ink],[65,'#412b45'],[58,'#342437']])oval(0,0,r,r,c);
      for(let i=0;i<8;i++){
        const a=Math.PI*i/4+turn*2.36+open*2.04,u=Math.cos(a),v=Math.sin(a);
        const x=round(57*u),y=round(57*v);
        line(-6,-6,x-6,y-6,ink,13);line(-3,-3,x-3,y-3,'#ae6352',7);
        line(-2,-3,x-1,y-3,'#ffba6d',2);
        oval(x,y,7,7,ink);oval(x,y,4,4,gold);
      }
      oval(0,0,28,28,ink);oval(0,0,24,24,brass);oval(0,0,20,20,'#772643');label('$',0,-12,cream,3,'center',1);
    });
    actor(job,t,talk,180+41*open,111,.82,4-3*open,pulse(t,1380,1540,1610,1970));
    ledge(179,'#572c42','#ca865d');
    for(const x of [115,367]){
      candlestick(x,181,t,true);halo(x,129,40,'#ff7940',.55+.1*Math.cos(t/61));
    }
  }
  function lift(){
    wash('#0b122b','#314d78');
    const rand=rng(36);
    for(let i=0;i<410;i++){
      const x=rand()*780-140,y=rand()*201-25;
      rect(x,y,1,1,paper);if(i%29===0)spark(x,y,'#a6ebff',2);
    }
    oval(300,243,242,186,'#263d86');oval(300,248,242,186,'#2a5896');
    halo(289,79,173,'#53d7ff',.77,.42);
  }
  function express(t,job,talk){
    const up=between(t,314,3110);
    for(let i=0;i<21;i++){
      const x=i*41-153,y=round(33+(i*47)%89+up*183);
      rect(x,y,39,211,'#182343');rect(x+5,y,3,195,'#4594cc');
      for(let j=1;j<14;j++)rect(x+15,y+j*12,18,3,'#427bbb');
    }
    for(let j=0;j<18;j++){
      const x=(j*53)%719-145,y=(j*37)%65-92+round(up*321);
      if(y>-10&&y<207)oval(x,y,68,12,'#bde9ff43');
    }
    at(240,0,()=>both(()=>{
      rect(-345,-230,208,603,night);rect(-143,-105,24,451,'#283f62');
      rect(-124,-105,7,456,night);rect(-130,-82,3,439,teal);
      path('#5792b8',3,-145,10,-109,50,-109,139,-143,189);
      poly('#8fbffd1f',-111,44,-28,5,-26,23,-111,99);
      rect(-145,131,145,7,night);rect(-145,132,145,2,'#508fc7');
      halo(-126,86,37,'#169aff',.65,3);
    }));
    frame(178,6,124,33,'#337d9f');label('NEXUS',190,17,teal,1,'left',.5);
    poly(mint,248,25,254,17,260,25);label(String(1+round(98*up)).padStart(2,'0'),277,14,mint,2,'center',.5);
    const accel=pulse(t,185,550,855,1470),stop=pulse(t,2800,3060,3090,3440);
    actor(job,t,talk,240,111+6*accel-5*stop,.87,-4+8*up,stop);
    for(const x of [106,367])for(let i=0;i<3;i++){
      const y=round(139+30*i-(t/16)%87);
      path('#71efff',2,x,y,x+5,y-5,x+10,y);
    }
  }
  return {
    foyer:{paint:foyer,draw:ping,still:1740,sounds:[360,985,1610,2235,2860]},
    coatroom:{paint:coatroom,draw:kitten,still:2490,sounds:[1210]},
    curtain:{paint:curtain,draw:velvet,still:1970,sounds:[1370]},
    skybridge:{paint:skybridge,draw:walkway,still:1560,sounds:[560,1140,1720,2300,2880]},
    exchange:{paint:exchange,draw:trading,still:1410,sounds:[1000]},
    vault:{paint:vault,draw:lock,still:630,sounds:[513,930,1460,1710]},
    lift:{paint:lift,draw:express,still:2630,sounds:[440,3090]}
  };
})();
