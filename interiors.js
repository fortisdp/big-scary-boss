'use strict';

// Portraits and cutscenes share the same local frame as the interview.
// Bake distant detail into the room canvas. Only the small moving layers
// below are painted again while the typing clock is running.
const Offices=(()=>{
  const {halo}=CityPaint;
  const night='#17172d',brass='#bc7d51',cream='#ffdea1';
  function tint(y,h,...colors){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    rect(-200,-400,900,1030,g);
  }
  function clip(x,y,w,h,draw){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();draw();ctx.restore();
  }
  function frame(x,w,color,shine=brass){
    rect(x,-360,w,540,night);rect(x+2,-350,w-5,522,color);
    rect(x+w-2,-340,1,510,shine);
  }
  function sill(y,c,edge){
    rect(-190,y,870,40,night);rect(-190,y+2,870,4,c);rect(-190,y+1,870,1,edge);
    rect(-190,y+9,870,20,c);rect(-190,y+10,870,17,'#19132970');
  }
  function desk(base,top,edge,shine){
    rect(-200,159,900,470,night);rect(-200,162,900,460,base);
    const g=ctx.createLinearGradient(0,162,0,292);
    g.addColorStop(0,top);g.addColorStop(1,base);rect(-200,162,900,132,g);
    rect(-200,162,900,2,edge);rect(-200,164,900,1,shine);
    const rand=rng(113);
    for(let i=0;i<170;i++)rect(rand()*820-158,165+rand()*106,rand()*50+2,1,i%3?'#16163022':'#ffe2a712');
    for(const y of [198,240,294,367,451]){
      rect(-200,y,900,2,'#17122a80');rect(-200,y+2,900,1,'#fff4ca23');
    }
    // Reflected pool of light and a leather writing pad.
    halo(241,184,203,shine,.21,.23);
    box(135,168,220,23,9,'#120b2399');box(135,167,220,21,9,base);
    for(let i=147;i<343;i+=5)rect(i,185,3,1,edge);
    oval(245,177,104,7,'#150f299e');
  }
  function sky(x,y,r,tone,moon){
    const rand=rng(x+57);
    for(let i=0;i<320;i++){
      const u=rand()*830-160,v=rand()*268-186;
      if(i%24===0)spark(u,v,tone,2);else rect(u,v,1,1,'#fff2dd9a');
    }
    halo(x,y,r*3.7,tone,.7);
    oval(x,y,r,r,moon);oval(x-2,y-2,r-2,r-2,cream);
    for(let i=0;i<45;i++){
      const u=rand()*620-100,v=rand()*110-28;
      rect(u,v,rand()*62+8,1,'#ffdabc42');rect(u+6,v-3,rand()*30+7,3,'#ffbbba19');
    }
  }
  function towers(seed,colors,lights,base=74){
    const rand=rng(seed);
    colors.forEach((c,j)=>{
      for(let x=-180;x<670;){
        const w=round(14+rand()*22),y=round(base+20*j+rand()*39-17);
        rect(x,y,w,165-y,c);rect(x+4,y-4,w-10,6,c);
        if(rand()>.48){
          rect(x+6,y-15,1,15,c);rect(x+6,y-15,1,2,'#ee9096');
        }
        rect(x,y,2,163-y,'#ffa9a82e');
        for(let v=y+4;v<149;v+=6)for(let u=x+4;u<x+w-2;u+=6){
          if(rand()<.4)rect(u,v,rand()>.8?4:2,2,lights[round(rand()*(lights.length-1))]);
        }
        x+=w+round(rand()*6);
      }
    });
  }
  function motes(t,x,y,w,h,c,n){
    for(let i=0;i<n;i++){
      const v=(t/141+53*i)%h,u=x+i*71%w+3*Math.sin(v/14+i);
      if(v>3&&v<h-4)rect(u,y+h-v,1+(i%6===1),1,c);
    }
  }
  function shelf(x,w,y,colors){
    rect(x,y-49,w,51,night);rect(x+4,y-46,w-8,45,'#2e223a');
    const rand=rng(266+y);
    for(let u=x+7;u<x+w-14;){
      const h=round(rand()*20+18),b=round(4+rand()*6);
      rect(u,y-h,b,h,colors[round(rand()*(colors.length-1))]);
      rect(u+1,y-h,1,h,'#ffffff1f');rect(u+1,y-h+4,b-2,1,'#ffca8288');
      rect(u+1,y-6,b-2,2,'#ffca8288');u+=b+1;
    }
    rect(x,y-2,w,2,'#170c2659');rect(x,y,w,5,'#532e42');rect(x,y,w,1,'#ab6657');
  }
  function frond(x,y,len,seed){
    const rand=rng(seed);
    for(let i=0;i<len;i++){
      const u=x+Math.sin(i+seed)*3,v=y+i*6,s=i%2?1:-1;
      line(u,v,u+s*2,v+9,'#273540',2);
      poly('#162034',u,v,u+s*12,v+1,u+s*6,v+11,u,v+6);
      poly(i%3?'#305454':'#3e6d61',u,v,u+s*10,v+1,u+s*6,v+9,u,v+5);
      line(u,v,u+s*5,v+5,rand()>.5?'#789467':'#4c7961');
    }
  }
  function agency(){
    tint(-44,153,'#262345','#8e5073','#fa9469','#ffbf7d');
    sky(138,60,22,'#ff9e64','#ffb467');
    for(let j=0;j<4;j++)rect(99,62+4*j,78,1+j*.6,'#f99570');
    towers(37,['#97516c','#633b5b','#332940'],['#f5ad73','#d5826e','#a17791'],98);
    for(const x of [-85,42,171,300])frame(x,9,'#532e43','#d18660');
    for(let y=-136;y<=31;y+=10){
      rect(-180,y,494,5,'#382335');rect(-180,y+1,490,3,'#80505a');rect(-180,y+4,490,1,'#df8261');
    }
    for(const x of [16,154,279])rect(x,-140,1,176,'#d19170');
    rect(154,31,1,51,'#f4bf7b');box(152,81,5,7,1,ink);rect(153,82,3,4,'#d98152');
    sill(140,'#653245','#da785a');
    rect(307,-300,372,470,'#442840');
    for(let x=308;x<670;x+=17){
      rect(x,-300,2,460,'#5a3342');rect(x+2,-300,1,460,'#382339');
    }
    // Framed agency emblem, with the prize ball and a paddle.
    box(320,30,68,82,2,night);rect(323,33,62,75,'#b86e46');rect(325,35,58,71,'#613343');
    rect(328,38,52,65,cream);rect(330,40,48,61,'#244556');
    for(let i=0;i<4;i++)line(333,49+i*13,375,61+i*13,'#325561',2);
    line(357,68,369,81,night,7);line(358,67,369,79,'#eaa063',4);
    oval(348,63,15,15,night);oval(348,62,13,13,'#a03c46');oval(347,60,12,11,'#e8604d');
    path('#ff9965',2,338,59,341,54,345,52);oval(368,52,5,5,ink);oval(368,51,4,4,cream);
    label('MEDIA',354,87,cream,1,'center',.5);
    for(let y=-147;y<162;y+=51)shelf(398,92,y,['#6b414f','#385060','#775360','#8c4d43']);
    frame(392,9,'#513040');frond(416,6,10,9);frond(431,5,5,10);
    // Late sunlight through the shades.
    poly('#ffb14d12',30,1,69,1,187,158,145,158);
    halo(119,109,142,'#ff7749',.33);
    ctx.save();ctx.globalAlpha=.84;plant(22,161);ctx.restore();
    desk('#3e2536','#9c5143','#db8755','#ffc36f');
    files(122,183);phone(46,187);mug(351,183,false);
    poly('#ffc7691a',401,132,458,132,490,182,367,182);
    lamp(431,184);halo(431,136,62,'#ffad48',.52);halo(425,179,82,'#ff9b46',.4,.18);
  }
  function agencyMotion(t){
    TeaRoom.vapor(351,152,t);
    motes(t,325,45,140,105,'#ffedb991',15);
    const x=339-(t/81)%492;
    clip(71,35,229,58,()=>{
      // A tiny advertising airship drifts past the sunset.
      at(x,68+Math.sin(t/860)*2,()=>{
        poly('#69364c',-10,-1,-19,-6,-17,0,-19,4,-9,2);
        box(-5,3,9,5,1,ink);rect(-3,5,4,1,cream);
        oval(0,0,14,6,'#64354c');oval(0,-1,13,5,'#ac5257');
        rect(-8,-5,16,1,'#ffb875');rect(-12,-2,24,2,'#ee9168');
      });
      frame(171,9,'#532e43','#d18660');
      rect(154,31,1,51,'#f4bf7b');box(152,81,5,7,1,ink);rect(153,82,3,4,'#d98152');
    });
    if(t%6300<510)spark(367,49,paper,round(Math.sin(t%6300/510*Math.PI)*3));
  }

  function reef(){
    tint(-60,203,'#193251','#236572','#1f465f','#1a2444');
    const rand=rng(518);
    for(let i=0;i<26;i++){
      const x=rand()*740-113,w=rand()*25+2;
      poly('#8ae2cb0b',x,-43,x+w,-43,x-66,135,x-68-w*.3,135);
    }
    for(let i=0;i<280;i++){
      const x=rand()*700-110,y=rand()*152-40;
      rect(x,y,rand()*9+1,1,'#96fff037');
      if(i%8===0)path('#8fe4d631',1,x,y,x+6,y-3,x+19,y-2,x+26,y-3);
    }
    for(let i=0;i<45;i++){
      const x=rand()*675-100,y=round(101-rand()*44);
      poly('#172d4899',x-11,139,x-5,y+5,x,y,x+8,y+10,x+15,138);
    }
    for(let x=-100;x<600;x+=32){
      const base=140+rand()*6;
      oval(x,base,23,9,'#151e37');
      for(let i=0;i<4;i++){
        const a=x+i*6,h=rand()*32+12,s=i%2?1:-1;
        const c=i%3?'#237573':'#1e5664';
        poly(c,a,base,a+3*s,base-h*.4,a-4*s,base-h,a+7*s,base-h*.42,a+4*s,base);
        line(a+1,base-5,a+4*s,base-h*.45,'#389785');
      }
      for(let i=0;i<9;i++)oval(x+rand()*36-18,base-2,round(2+rand()*4),round(1+rand()*3),i%3?'#142238':'#384260');
    }
    for(const x of [16,102,303,382,456])at(x,139,()=>{
      for(const [a,h] of [[-14,24],[-5,33],[8,19],[15,25]]){
        path('#4f3456',5,-2,0,a*.5,-13,a,-h+6,a,-h);
        path('#c26176',3,0,0,a*.5+1,-13,a+1,-h+6,a+1,-h);
        path('#e0877b',2,a+1,-h+4,a+1,-h);
      }
    });
    for(const u of [-55,69,187,294,413,534])frame(u,7,'#25374e','#499597');
    sill(143,'#273b50','#5fadac');
    halo(345,37,100,'#36d7d5',.23);
    // A rope scratching post, two padded shelves and its dangling toy.
    rect(435,29,28,121,ink);
    for(let y=30;y<146;y+=4){rect(438,y,22,4,'#835168');line(438,y+3,458,y,'#cf8a76',2);}
    for(const y of [30,122]){
      box(420,y,77,13,4,ink);box(422,y+2,72,8,3,'#843956');rect(426,y+2,65,2,'#c46775');
    }
    desk('#262038','#64334e','#b95166','#fdad7a');
    files(124,180);mug(350,183,true);
    oval(426,180,39,5,'#1b1835');
    box(397,145,59,35,4,ink);box(399,147,55,31,3,'#aa4e46');
    rect(402,151,49,23,'#347b80');rect(405,151,3,23,'#74baac');
    oval(427,146,29,5,ink);oval(427,146,26,3,'#eca969');oval(427,146,22,2,'#804151');
    oval(424,162,10,6,cream);poly(cream,430,162,438,156,438,168);rect(419,160,2,2,ink);
    oval(49,185,32,5,ink);oval(49,162,25,25,night);oval(49,162,23,23,'#9a374f');
    oval(46,158,19,18,'#cf4761');
    for(let j=0;j<4;j++){
      path('#f18877',2,30+j*5,151-j*3,46+j*4,162-j*4,62+j*2,169-j*4);
      path('#69284c',2,34+j*6,177+j*2,41+j*6,167+j*2,50+j*6,159+j);
    }
    path('#c64553',2,63,177,77,188,99,190,122,187,135,191);
  }
  function reefMotion(t){
    for(const [x,y,s,shade] of [[345,68,1,0],[373,47,-1,1],[374,96,-1,2],[120,74,-1,0],[95,50,1,2],[33,96,1,1]]){
      const phase=t/1350+x;
      at(x+Math.sin(phase)*13,y+4*Math.sin(t/522+x),()=>{
        const w=round(Math.sin(t/176+x)*2),c=['#ea7656','#f8b062','#729dd3'][shade];
        poly('#282647',-7,0,-17+w,-7,-16+w,0,-17+w,7);
        poly(c,-7,0,-15+w,-4,-14+w,0,-15+w,5);
        poly('#ba5261',-6,-4,-3,-10,3,-9,7,-4);
        oval(0,0,11,7,ink);oval(0,0,10,6,c);rect(-6,-5,2,11,cream);rect(0,-6,3,13,paper);
        path('#ffda91',1,-6,-4,-2,-5,4,-5);
        oval(6,-1,2,2,paper);rect(6,-2,2,2,ink);
        poly('#b14d67',-1,1,-5,3,-3,7,2,4);
      },s<0);
    }
    for(let i=0;i<44;i++){
      const x=(i%2?309:77)+i*13%92+2*Math.sin(t/580+i),y=120-(i*38+t/57)%145;
      if(i%4)rect(x,y,1,2,'#aaffee80');
      else{oval(x,y,2,2,'#acffec82');oval(x,y,1,1,'#295875');rect(x-1,y-1,1,1,paper);}
    }
    const dx=round(6*Math.sin(t/741));
    line(428,42,426+dx,83,'#ffbb85');
    oval(426+dx,89,7,7,ink);oval(426+dx,88,6,6,'#d35872');rect(423+dx,84,4,2,'#ffad81');
    TeaRoom.vapor(350,151,t);
  }

  function penthouse(){
    tint(-72,210,'#161630','#2c315a','#765181','#e5838b');
    sky(360,49,18,'#eca5bb','#ffc697');
    towers(45,['#573e70','#36345d','#212341'],['#848bc7','#cc85a1','#f7b784'],77);
    rect(-185,93,855,5,'#231e37');rect(-185,93,855,1,'#d58686');
    for(let x=-130;x<660;x+=49){
      rect(x,98,6,48,night);
      path('#2b203b',3,x-11,98,x+1,110,x+15,98);
    }
    for(let x=-160;x<670;x+=94){
      frame(x,7,'#423155','#bb7570');
      poly('#edbab610',x+9,3,x+70,-61,x+92,-61,x+10,48);
      poly('#edbab60b',x+9,54,x+92,-52,x+92,-40,x+9,65);
    }
    sill(146,'#513048','#d8816e');
    desk('#262037','#63344c','#cf7469','#ffa86c');
    // Brass art déco pendant over the desk, plus a flowering orchid.
    for(const [x,y] of [[22,55],[468,38],[435,58]]){
      rect(x,-240,2,y+240,'#231d38');rect(x+2,-240,1,y+240,'#c78e68');
      box(x-10,y-10,22,23,6,night);box(x-8,y-9,18,20,5,'#bb684d');
      box(x-6,y-7,14,16,4,'#fcc473');rect(x-3,y-6,7,13,'#ffebae');
      rect(x-8,y+8,18,2,'#8e4948');rect(x-5,y-11,12,3,brass);
      halo(x,y,41,'#ff934d',.59);
    }
    files(107,184);files(62,178);
    oval(414,184,29,4,ink);
    // Keep some bare stem visible between the flowers and the crown of leaves.
    const stem=[414,156,412,138,404,118,390,103,372,99,356,104,344,114];
    path('#122732',5,...stem);
    path('#448072',3,...stem);
    path('#99c48a',1,415,153,413,138,405,118,391,103,373,99,357,104,345,114);
    path('#122732',5,402,121,397,119,385,122);
    path('#508769',3,406,123,397,119,385,122);
    path('#99c48a',1,407,123,397,119,385,122);
    poly('#36715d',412,137,417,125,427,122,423,130);
    path('#84b17a',1,412,137,419,128,425,124);
    for(const [x,y] of [[344,114],[357,103],[374,98],[391,104],[382,121]]){
      for(const [a,b] of [[0,-4],[-5,-1],[5,-2],[-3,4],[3,4]]){
        oval(x+a,y+b,5,4,'#722955');oval(x+a,y+b-1,4,3,b>0?'#c95a84':'#ee92a0');
      }
      oval(x,y+1,3,3,'#993058');oval(x,y,2,1,cream);
    }
    for(let j=0;j<4;j++){
      const a=j%2?1:-1,b=j<2?157:165;
      poly('#163144',415,162,416+a*12,b-18,416+a*29,b-20,416+a*23,b-10);
      path('#38816f',2,415,158,416+a*12,b-16,416+a*26,b-19);
    }
    box(395,150,39,34,9,ink);box(398,152,33,29,7,'#356064');
    oval(414,151,18,3,ink);oval(414,151,15,2,'#422439');
    path('#538e6d',3,413,147,414,151);
    rect(397,153,35,3,'#efa563');rect(403,158,4,17,'#5b8c85');rect(406,180,19,2,brass);
    // Graph paper with a fountain pen.
    poly(ink,329,168,379,168,395,186,347,187);
    poly('#dfb392',332,169,378,169,391,184,348,185);
    for(let i=0;i<5;i++)rect(340+6*i,171,3,4+i,'#80586b');
    path(ink,3,358,181,389,174);rect(384,174,3,3,gold);rect(356,182,4,1,cream);
  }
  function commute(t){
    const x=665-(t/29)%1040;
    for(let j=0;j<4;j++){
      const base=x+45*j;
      box(base,81,44,12,3,'#231f40');rect(base+2,82,40,1,'#df7480');
      for(let i=0;i<6;i++)rect(base+4+i*6,84,4,4,i%3?'#ffc97e':'#bc6678');
      rect(base+2,90,40,1,'#915576');
    }
    rect(x+1,88,3,2,paper);halo(x,88,12,'#ffbf73',.46);
    for(let i=0;i<105;i++){
      const v=(t/9+i*127)%263-118,u=i*97%660-89-Math.floor(v/4);
      if(v<94||u<324||u>459)line(u,v-5,u-1,v,'#bccaff56');
    }
    clip(-170,80,845,13,()=>{
      for(let u=-160;u<670;u+=94)frame(u,7,'#423155','#bb7570');
    });
  }

  function velvet(x,flip){
    at(x,0,()=>{
      rect(-230,-330,244,490,'#271834');
      for(let i=0;i<6;i++){
        const a=-25+i*18,b=-20+i*9;
        poly('#321931',a,-215,a+24,-215,a+23,9,b+14,110,a+24,165,a,165,b,110,a,15);
        poly(i%2?'#582042':'#6a2547',a+3,-214,a+20,-214,a+20,8,b+9,110,a+18,165,a+6,165,b+2,110,a+3,11);
        path('#973653',2,a+17,-180,a+17,6,b+7,108,a+16,165);
      }
      path(brass,2,85,-119,85,10,40,110,78,161);
      path('#e2a469',2,-33,101,13,111,37,104);
      rect(28,107,2,19,brass);oval(29,128,3,4,'#f4b960');rect(26,131,7,10,brass);
    },flip);
  }
  function candle(x,y,t){
    at(x,y,()=>{
      box(-10,-4,21,6,2,night);rect(-7,-3,15,2,brass);
      rect(-4,-22,9,18,ink);rect(-2,-18,5,15,'#995444');rect(-1,-17,1,13,'#fbe49b');
      box(-8,-22,17,6,2,brass);rect(-8,-22,17,2,cream);
      rect(-5,-35,11,13,'#c07661');rect(-5,-35,7,13,'#fec58b');rect(-4,-35,3,9,cream);
      rect(0,-37,1,3,ink);
      const f=Math.sin(t/203+x)+Math.sin(t/127);
      poly('#ff8943',-4,-38,0,-44,2+f,-51+f,4,-39,1,-36);
      oval(0,-40,2,3,'#fff3a7');halo(0,-40,32+round(f),'#ff8036',.6,.98);
    });
  }
  function observatory(){
    tint(-95,246,'#141933','#35255a','#83437a');
    sky(351,53,20,'#fe96ae','#efac87');
    oval(358,48,18,18,'#462e62');
    for(let a=0;a<Math.PI;a+=.005)rect(242+178*Math.cos(a),-16+168*Math.sin(a),1,1,'#c7837c');
    // A brass celestial chart etched into the glass.
    for(let a=0;a<180;a+=3){
      const rad=a*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
      const r=a%15?173:166;
      line(242+177*c,-16+167*s,242+r*c,-16+(r-10)*s,'#d49275');
      if(a%15===0)spark(242+184*c,-16+174*s,'#f0bc88',2);
    }
    for(const x of [97,386]){
      at(x,0,()=>{
        path('#efa79180',1,-44,42,-35,79,-54,98,-29,115,3,93,15,72);
        for(const [a,b] of [[-44,42],[-35,79],[-54,98],[-29,115],[3,93],[15,72]])spark(a,b,cream,2);
      },x<200);
    }
    // Suspended star charms.
    for(const x of [105,154,314,398]){
      const y=x%3*12+38;rect(x,-210,1,y+210,'#bb7568');
      for(let i=5;i<y;i+=12)oval(x,i,1,1,'#f9977a');
      poly(brass,x,y-6,x-5,y+2,x,y+11,x+6,y+2);
      poly(cream,x,y-3,x-3,y+2,x,y+7,x+3,y+2);
    }
    sill(144,'#6a334d',brass);
    velvet(6,false);velvet(475,true);
    desk('#2c1c42','#5d2c5b','#c37662','#ffc68d');
    for(let i=0;i<4;i++){
      const x=71+i*15,y=169-i*3;
      poly(ink,x-13,y+17,x,y,x+25,y,x+12,y+17);
      poly('#e49b75',x-10,y+15,x+1,y+1,x+22,y+1,x+11,y+15);
      poly('#68345d',x-8,y+14,x+2,y+2,x+20,y+2,x+10,y+14);
      spark(x+6,y+8,cream,3);
    }
    oval(360,181,35,6,ink);box(334,173,53,9,3,'#a25b49');
    rect(342,178,37,2,cream);oval(360,149,29,29,night);oval(360,149,26,26,'#ba6aab');
    oval(360,149,24,24,'#543574');oval(360,147,22,22,'#4f4e93');
    path('#ffc2cd',2,339,143,343,134,350,129,357,128);
    rect(345,135,3,4,paper);rect(349,132,3,2,paper);
    path('#9fa1ed',2,371,167,377,161,380,154);
    at(360,0,()=>both(()=>{
      poly(brass,-28,161,-21,170,0,177,-23,178);rect(-23,174,12,1,cream);
    }));
  }
  function divination(t,mood){
    for(const [x,y] of [[44,167],[28,182],[62,185],[431,180],[449,164]])candle(x,y,t);
    const c=mood<0?'#ff806c':'#7df4e4';
    halo(360,150,55,c,.45+.07*Math.cos(t/410));
    for(let n=0;n<3;n++){
      const r=8+4*n;
      for(let i=0;i<26;i++){
        const a=i/9+t/650+n*3;
        rect(360+Math.cos(a)*r,149+Math.sin(a)*r*.45+6*(n-1),2,1,i<20?c:paper);
      }
    }
    spark(360,149+Math.sin(t/460)*3,paper,4);
    motes(t,305,46,102,92,'#ffddacab',16);
  }

  function exchange(){
    tint(-84,234,'#172543','#285267','#db916b');
    towers(420,['#4d455e','#30344a','#1d273b'],['#e29069','#ffc180','#69a7a7'],83);
    for(let x=-172;x<655;x+=73)frame(x,5,'#273549','#619690');
    sill(144,'#4f414b','#d49057');
    for(const [x,w] of [[-86,142],[62,119],[309,108],[424,151]]){
      rect(x+w/2-9,114,18,43,ink);rect(x+w/2-5,114,4,43,'#475060');
      box(x,45,w,80,5,night);box(x+2,47,w-4,75,4,'#405260');
      rect(x+5,50,w-10,68,'#132c40');
      for(let i=57;i<119;i+=12)rect(x+6,i,w-12,1,'#294354');
      for(let i=x+10;i<x+w-5;i+=13)rect(i,57,1,61,'#213b50');
      const rand=rng(x+540);
      let y=100;
      for(let i=x+12;i<x+w-13;i+=6){
        const prev=y;
        y=Math.min(104,Math.max(72,y+round(rand()*22)-12));
        const c=y>prev?'#de6d59':'#4bb799';
        rect(i,Math.min(prev,y)-4,1,Math.abs(y-prev)+9,c);
        rect(i-2,Math.min(prev,y),5,Math.abs(y-prev)+1,c);
      }
      label(x===309?'RTB':'CPM',x+11,55,'#fdc780');
      rect(x+5,109,w-10,9,'#111e33');
      for(let i=x+9;i<x+w-10;i+=4)rect(i,116,2,-rand()*7,'#386a75');
      rect(x+w-16,120,5,1,'#87eeaf');
    }
    desk('#162336','#30515a','#be7754','#ffd175');
    phone(47,185);files(128,181);
    // A ticker tape roll in a walnut holder.
    box(402,158,65,27,4,night);box(405,161,59,21,3,'#6f4244');
    box(410,147,47,24,6,'#282038');box(413,150,41,17,6,'#a97662');
    oval(445,158,9,8,ink);oval(445,158,7,6,cream);oval(445,158,3,3,'#905053');
    rect(415,161,20,13,'#efc585');rect(411,173,45,4,night);rect(415,177,20,2,brass);
    for(let i=0;i<3;i++)rect(419,163+i*3,8+i*2,1,'#a4544b');
    oval(359,182,33,5,ink);box(333,175,52,6,2,'#945446');
    rect(335,175,48,2,cream);
  }
  function market(t,mood){
    for(const x of [62,309]){
      const up=mood>=0,b=x===309?7:12;
      label((up?'+':'-')+(b+Math.floor(t/3000)%3)+'.'+(Math.floor(t/800)%10)+'%',x+42,55,up?'#7fd7af':'#ff8677');
      const y=80+round(Math.sin(t/530+x)*10);
      rect(x+90,y,1,21,cream);rect(x+88,y+4,5,12,up?'#58c89e':'#ec7769');
    }
    const ring=(t%7800)<600;
    at(359+(ring?Math.sin(t/63)*2:0),173,()=>{
      box(-3,-29,7,14,2,ink);rect(-1,-28,3,8,brass);box(-6,-30,13,5,2,cream);
      oval(0,-6,20,17,ink);oval(0,-6,18,15,'#bd6a37');oval(-3,-7,14,14,'#f5ac47');
      rect(-23,-4,47,6,night);rect(-21,-3,43,3,'#febe54');rect(-20,-3,24,1,paper);
      path(cream,3,-14,-9,-11,-15,-6,-18);rect(9,-15,2,9,'#dd7e32');
      if(ring){line(-25,-16,-31,-20,cream,2);line(25,-16,31,-20,cream,2);}
    });
    halo(359,160,38,'#ffb343',.28);
  }

  function treasury(){
    tint(-80,225,'#16182f','#424878','#997099');
    sky(149,60,22,'#bcacec','#d7cde8');
    for(const x of [-20,45,104,123,177,243,291,398]){
      const y=68+(x+50)%41;
      poly('#2e2649',x-19,146,x-17,y+12,x-11,y+11,x,y-25,x+10,y+11,x+16,y+13,x+19,146);
      rect(x,y-31,1,12,'#261e39');rect(x-3,y-28,7,1,ink);
      for(let i=-1;i<2;i++)rect(x+i*7-1,y+15,3,10,'#d0856e');
    }
    for(let x=6;x<=300;x+=95){
      frame(x,13,'#442945','#a76667');
      at(x+6,0,()=>both(()=>{
        poly(night,0,-251,48,-251,48,-17,15,10,4,61,0,61);
        path('#96606d',2,5,35,15,10,48,-17);
        rect(3,35,5,3,brass);
      }));
    }
    sill(144,'#472538',brass);velvet(-8,false);
    // Riveted vault door with a concentric combination dial.
    rect(305,-340,380,500,'#302339');
    for(let y=-210;y<149;y+=28)for(let x=310;x<600;x+=63){
      box(x,y,61,26,3,night);box(x+2,y+2,57,21,2,'#4c3241');
      rect(x+16,y+7,27,6,'#322031');rect(x+18,y+8,24,2,brass);oval(x+30,y+18,2,2,night);
    }
    box(309,22,128,132,10,night);box(312,25,122,125,9,'#675169');box(316,29,114,118,7,'#352a43');
    for(const y of [39,116]){
      box(304,y,14,18,2,night);rect(306,y+2,10,14,brass);rect(309,y+2,2,14,cream);
    }
    for(const [r,c] of [[54,night],[52,'#886059'],[50,'#453649'],[43,brass],[41,night],[38,'#625069'],[34,'#3d364f'],[25,night],[21,'#5f4856']])oval(373,87,r,r,c);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,x=373+47*Math.sin(a),y=87-47*Math.cos(a);
      oval(x,y,2,2,night);oval(x,y-1,1,1,'#dda571');
      line(373+37*Math.sin(a),87-37*Math.cos(a),373+33*Math.sin(a),87-33*Math.cos(a),i%4?brass:cream);
    }
    desk('#361e35','#6b3443','#bd6d48','#ffcf82');
    for(let i=0;i<4;i++){
      const x=57+i%2*6,y=183-i*10;
      box(x-35,y-10,70,12,3,night);rect(x-30,y-8,62,7,'#d19669');
      rect(x-32,y-9,9,10,i%2?'#84334a':'#224856');rect(x-27,y-8,2,8,cream);
      rect(x-30,y-4,58,1,'#af6756');
    }
    for(const [x,y,n] of [[336,184,3],[353,179,7],[374,184,5],[393,178,2],[413,186,1],[433,181,1],[327,189,1]]){
      for(let i=0;i<n;i++){
        const v=y-4*i;
        oval(x,v,11,4,night);oval(x,v,10,3,'#b05c39');oval(x,v-2,10,3,'#efaa49');
        oval(x,v-2,8,2,'#bc743d');rect(x-7,v-1,4,3,cream);rect(x+5,v+1,2,2,'#fb9144');
      }
    }
    halo(360,166,72,'#ffa73e',.32,.65);
  }
  function vault(t){
    at(373,87,()=>{
      const turn=between(t%11000,0,940)+between(t%11000,1440,1990);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3+turn*Math.PI/3,x=round(26*Math.cos(a)),y=round(26*Math.sin(a));
        line(-3,-3,x-3,y-3,night,7);line(-2,-2,x-2,y-2,brass,5);line(0,-2,x,y-2,cream,1);
        oval(x,y,4,4,ink);oval(x,y,3,3,'#dd9250');rect(x-1,y-2,3,2,cream);
      }
      oval(0,0,10,10,ink);oval(0,0,8,8,brass);oval(-1,-2,6,5,'#f4bb71');
      oval(0,-2,2,2,night);rect(-1,0,3,4,night);
    });
    for(const [x,y] of [[108,168],[127,183],[450,178]])candle(x,y,t);
    for(const [x,y] of [[346,153],[378,167],[396,175],[92,148]]){
      const a=(t+x*139)%4200;
      if(a<650)spark(x,y,paper,round(4*Math.sin(Math.PI*a/650)));
    }
    clip(114,21,82,83,()=>{
      for(let j=0;j<3;j++){
        const u=(t/36)%315-j*17;
        at(222-u,58+j*8+Math.sin(u/14)*4,()=>both(()=>{
          const flap=Math.sin(t/113+j)*4;
          poly(night,0,-1,-4,flap-2,-9,flap-3,-6,flap+1,-3,2,0,3);
        }));
      }
    });
  }

  function orbital(){
    tint(-62,224,'#0f132a','#22244a','#4f4165');
    const rand=rng(711);
    for(let j=0;j<425;j++){
      const x=rand()*600-60,y=rand()*280-154;
      if(j%37)rect(x,y,1,1,'#ddedff99');else spark(x,y,'#d3e4ff',2);
    }
    // The curve of a blue planet, with bands of clouds and city lights.
    const horizon=x=>231-Math.sqrt(Math.max(0,199**2-(x-439)**2));
    halo(360,64,119,'#23a6d2',.48);
    for(let x=250;x<650;x++){
      const y=horizon(x);
      rect(x,y-5,1,163,'#2abfff44');rect(x,y-2,1,163,'#84e3e3');
      rect(x,y,1,163,'#3694bf');rect(x,y+6,1,157,'#285584');rect(x,y+21,1,142,'#23365d');
    }
    for(let i=0;i<284;i++){
      const x=264+rand()*219,y=horizon(x)+rand()*96;
      if(y<136)rect(x,y,rand()*18+1,1+rand()*2,i%5?'#9afffd28':'#7096cc52');
    }
    for(const x of [-72,24,103,424,496]){
      frame(x,66,'#22314d','#426b82');
      for(let y=-186;y<153;y+=21){
        box(x+4,y,55,19,2,night);rect(x+6,y+2,51,14,'#283957');
        for(let j=0;j<6;j++)rect(x+8+4*j,y+4,2,9,'#131d36');
        rect(x+37,y+6,16,2,'#101929');rect(x+38,y+6,6,1,'#4ba7aa');
      }
    }
    for(const x of [168,411]){
      frame(x,10,'#384468','#65a4aa');rect(x+3,-145,2,269,'#58bdc3');
    }
    sill(137,'#344766','#51a1ba');
    desk('#161f35','#2c4259','#43728a','#74dfdd');
    for(const x of [13,393]){
      box(x,147,78,40,5,night);box(x+3,149,72,34,4,'#354b68');
      for(let j=0;j<3;j++)for(let i=0;i<7;i++){
        const u=x+6+i*10,v=154+j*9;
        rect(u,v,8,7,night);rect(u,v,7,4,(i+j)%4?'#849eba':j===1?'#f57873':'#4ccbbe');
      }
    }
    for(let i=0;i<4;i++){
      oval(125,182-i*4,19,5,night);oval(125,180-i*4,18,4,'#45637d');
    }
    box(110,141,31,27,9,night);box(113,143,25,21,7,'#b13955');
    box(115,144,19,17,5,'#ed5e5a');rect(119,146,5,6,'#ffc082');
    oval(356,180,29,6,night);oval(356,178,24,5,'#517390');oval(356,177,19,4,'#1c3c58');oval(356,177,16,3,'#6befe4');
  }
  function orbit(t,mood){
    for(const x of [24,103,424,496])for(let i=0;i<11;i++){
      const y=-92+21*i,c=(Math.floor(t/350)+x+i*7)%5;
      rect(x+37,y,4,2,c===0?'#e98570':'#5dedcf');rect(x+44,y,3,2,c<3?'#407993':'#98e1df');
    }
    const c=mood<0?'#ff816e':'#66f5e0';
    const y=149+Math.sin(t/720)*3;
    poly(c+'22',341,176,342,y,370,y,371,176);halo(356,160,42,c,.43);
    at(356,y,()=>{
      const pts=[];
      for(let i=0;i<4;i++){
        const a=t/1300+i*Math.PI/2;
        pts.push([round(14*Math.cos(a)),round(5*Math.sin(a))]);
      }
      for(let i=0;i<4;i++){
        const [x,v]=pts[i],[u,w]=pts[(i+1)%4];
        path(c,1,x,v-11,u,w-11,u,w+10,x,v+10);
      }
    });
    halo(125,151,32,'#fe4248',.41+.17*Math.sin(t/460));
    motes(t,314,13,90,106,'#88feffbf',9);
  }

  // Art IDs are stable even when the career order changes.
  const rooms=[
    [agency,agencyMotion],[reef,reefMotion],[penthouse,commute],
    [orbital,orbit],[observatory,divination],[exchange,market],[treasury,vault]
  ];
  return {
    paint(id){
      rooms[id][0]();
      const falloff=ctx.createRadialGradient(241,111,92,241,111,342);
      falloff.addColorStop(0,'#120e2000');falloff.addColorStop(1,'#0f1028b0');
      rect(-200,-400,900,1030,falloff);
    },
    animate(id,t,mood){rooms[id][1](t,mood);},
    // Shared with the player's own desks in workplaces.js.
    kit:{tint,clip,sky,towers,frame,shelf,frond,motes,candle}
  };
})();

function floorArt(id){Offices.paint(id);}
function floorDetail(id,t,mood=0){Offices.animate(id,t,mood);}
