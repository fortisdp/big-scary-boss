'use strict';

// Painted in study coordinates, with the desk and the cup on the same plane.
// The animated cat is painted in front of Li, clear of the lesson panel.
const TeaRoom=(()=>{
  const edge='#151729',wood='#4b3040',lit='#995958',jade='#487a77';
  function layout(){
    const story=mode==='intro'||mode==='prologue';
    const {cy,scale,side,beside,sx=W/2,top}=story?{cy:103,scale:1,top:250,side:false}:studyLayout();
    // On a small screen Li sits at the left end of a table as wide as the whole picture.
    const span=story?240:side?sx:beside?W-sx:Math.floor(W/2);
    const r=side?Math.min(107,span+3):beside?span+3:Math.min(166,span-4);
    const desk=round(scale*55),sill=desk-15;
    const sky=-Math.max(104,cy-12);
    const moon=side?-round(r*.2):-round(r*.65);
    const moonY=Math.max(43-cy,round(sky*.54));
    const lamps=beside?[]:side?[-r+19,r-19]:[-r+24,r-24];
    const height=side?H-cy:top-cy;
    return {r,desk,sill,sky,moon,moonY,lamps,side,beside,height,cy,span,scale};
  }
  function glow(x,y,r,c,amount,ratio=1){
    ctx.save();ctx.translate(x,y);ctx.scale(1,ratio);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,c+'d0');g.addColorStop(.42,c+'55');g.addColorStop(1,c+'00');
    ctx.globalAlpha*=amount;ctx.globalCompositeOperation='lighter';
    rect(-r,-r,2*r,2*r,g);ctx.restore();
  }
  function skyArt({r,sill,sky,moon,moonY,side}){
    const rnd=rng(9281);
    const horizon=sill-25;
    const dusk=ctx.createLinearGradient(0,sky,0,horizon);
    dusk.addColorStop(0,'#171e3d');dusk.addColorStop(.45,'#374472');
    dusk.addColorStop(.78,'#79618b');dusk.addColorStop(1,'#c17e89');
    rect(-r,sky,r*2,sill-sky,dusk);
    for(let i=0;i<55;i++)rect(rnd()*2*r-r,sky+rnd()*(horizon-sky)*.62,1,1,'#dbdbfa66');
    const moonR=side?9:sky< -168?15:11;
    glow(moon,moonY,moonR*4,'#f6a581',.46);
    oval(moon,moonY,moonR,moonR,'#ffdcaa');
    oval(moon+3,moonY-3,moonR-4,moonR-4,'#ffeabb');
    for(let i=0;i<19;i++){
      const x=rnd()*r*2-r,y=sky+(horizon-sky)*(.23+rnd()*.59);
      box(x,y,round(22+rnd()*35),3,1,'#d293ad27');rect(x-7,y+4,22,1,'#ffc6b62b');
    }
    rect(moon-23,moonY+6,33,2,'#b78ba5bd');rect(moon+4,moonY+3,24,1,'#e9a49f9e');
    for(let j=0;j<2;j++){
      for(let x=-r;x<r;x++){
        const peak=round(13*Math.cos(x/43+j*3)+8*Math.cos(x/19)+rnd()*3);
        rect(x,horizon-39+j*15-peak,1,55+peak,j?'#3d4167':'#515079');
      }
    }
    for(let j=0;j<2;j++){
      for(let x=-r;x<r;){
        const w=round(9+rnd()*13),h=round(7+rnd()*29+(j?0:9)),b=horizon+j*5;
        const c=j?'#252d4e':'#36385d';
        rect(x,b-h,w,h,c);rect(x+3,b-h-3,5,4,c);rect(x,b-h,2,h,'#98739344');
        if(rnd()<.23){rect(x+6,b-h-10,1,10,c);rect(x+6,b-h-10,1,1,'#ffa59d');}
        for(let k=3;k<h-2;k+=5)for(let a=3;a<w-2;a+=4){
          const p=rnd();if(p<.55)continue;
          rect(x+a,b-h+k,2,2,p<.72?'#7875a2':p<.9?'#dd9a80':'#ffe5a9');
        }
        x+=w+1;
      }
    }
    rect(-r,horizon+4,2*r,22,'#293756');
    for(let i=0;i<120;i++){
      const x=rnd()*r*2-r,y=horizon+6+rnd()*18;
      rect(x,y,rnd()*9+1,1,i%3?'#565883':'#937390');
    }
    for(let x=-r+5;x<r;x+=23){
      rect(x,horizon+1,2,2,'#ffc78c');glow(x,horizon+2,9,'#f99768',.47);
      for(let k=0;k<5;k++)rect(x+rnd()*7-5,horizon+6+3*k,rnd()*5+1,1,'#e59d8870');
    }
  }
  function lantern(x,y){
    at(x,y,()=>{
      rect(-1,-300,2,288,edge);box(-7,-20,15,6,2,edge);
      box(-14,-17,29,34,9,edge);box(-12,-15,25,30,8,'#944151');
      box(-10,-15,21,28,7,'#cb6049');box(-7,-14,15,26,5,'#e79255');
      box(-4,-12,9,22,4,'#ffc06a');
      for(let k=-12;k<=12;k+=4)rect(-12+round(k*k*.023),k,25-round(k*k*.023)*2,1,'#7d394477');
      rect(-7,14,15,4,edge);rect(-4,16,9,1,'#aa634d');
      rect(-1,18,3,7,'#d4884e');rect(-3,24,7,6,'#ac4b4c');rect(-1,25,1,6,'#e68862');
      glow(0,-1,46,'#ed7934',.47);
    });
  }
  function leaves(x,y,s){
    for(let j=0;j<3;j++){
      const length=[6,9,4][j];
      let a=x-s*10*j,b=y;
      for(let i=0;i<length;i++){
        const d=i%2?-1:1;
        line(a,b,a+d*2,b+6,'#232937',2);a+=d*2;b+=6;
        poly('#182436',a,b-4,a+9*d,b-4,a+5*d,b+4,a+2*d,b+5);
        poly(i%3?'#315554':'#437166',a,b-3,a+7*d,b-3,a+3*d,b+3);
      }
    }
  }
  function shelf(x,y,s){
    at(x,y,()=>{
      rect(-3,-195,96,285,edge);rect(1,-194,90,280,'#322234');
      for(let b=-150;b<=70;b+=41){
        rect(4,b-34,84,33,'#231d31');
        for(let k=0;k<4;k++)rect(9+k*22,b-34,2,33,'#362339');
        rect(1,b,89,5,'#603846');rect(1,b,89,1,'#965352');rect(1,b+5,90,4,edge);
      }
      for(const [a,b] of [[11,-27],[53,14],[34,-109],[4,-68]]){
        for(let j=0;j<5;j++){
          const h=[19,23,17,21,22][j],u=a+j*6;
          rect(u,b-h,6,h,edge);rect(u,b-h,5,h-1,['#774153','#426473','#a46254','#684064','#3d5c5c'][j]);
          rect(u,b-h+3,5,1,'#da986f');rect(u+1,b-5,3,2,'#b38470');
        }
      }
      for(const [a,b,c] of [[17,14,jade],[36,14,'#98534e'],[50,-27,'#a86550'],[72,-27,jade],[49,-68,jade],[16,-109,'#98605d']]){
        box(a-9,b-19,19,19,4,edge);box(a-7,b-17,15,16,3,c);
        rect(a-6,b-16,3,10,'#f8dba344');rect(a-6,b-20,13,3,'#b9825c');
        rect(a-3,b-12,6,7,'#e2b883');rect(a-1,b-11,2,4,'#814158');
      }
      leaves(27,-69,1);glow(10,-18,62,'#c26030',.21);
    },s<0);
  }
  function bonsai(x,y){
    at(x,y,()=>{
      oval(0,4,25,4,'#2e1c30aa');
      path(edge,7,0,-2,-9,-16,4,-28,-5,-42);
      path('#8c5549',3,0,-2,-7,-15,6,-28,-3,-41);
      path(edge,4,-5,-14,13,-16,18,-25);
      for(const [u,v,r] of [[-9,-39,18],[16,-26,13],[-17,-20,12]]){
        oval(u,v,r,8,edge);oval(u,v-2,r-2,6,'#1b3e48');
        for(let i=0;i<5;i++){
          const a=u+(i-2)*(r-4)/2,b=v-5+Math.abs(i-2)*2;
          oval(a,b,round(r*.4),5,i%2?'#2c6059':'#37695c');
          rect(a-2,b-4,5,1,i%2?'#7fa970':'#659267');
        }
      }
      box(-17,-5,35,10,3,edge);rect(-14,-3,29,5,'#405174');rect(-18,-6,37,3,edge);
      rect(-15,-6,30,1,'#729595');rect(-11,-2,9,1,'#7388a4');
    });
  }
  function table(l){
    const {desk:d,side,beside,height,span}=l;
    rect(-370,d-10,900,470,'#281c2e');
    for(let b=d+44;b<height+25;b+=16){
      rect(-345,b,690,15,'#3a2839');rect(-345,b+1,690,1,'#553443');
      for(let a=-300;a<=360;a+=51)rect(a+(b-d)%56,b,1,16,'#251d30');
    }
    if(height-d>=118){
      // Woven floor mats and a round cushion just below the low table.
      for(let a=-340;a<340;a+=64){
        rect(a,d+96,62,height-d,'#543344');
        for(let i=0;i<18;i++)rect(a,d+97+i*4,61,1,'#714051');
        rect(a,d+96,62,2,'#261c2e');
      }
      oval(0,d+127,56,18,edge);oval(0,d+124,54,16,'#703649');oval(0,d+120,50,14,'#a5584d');
      oval(0,d+119,43,11,'#7d4048');oval(0,d+118,42,10,'#934b4b');
      rect(-2,d+116,5,2,'#e09868');
    }
    const w=side||beside?span+15:Math.min(209,span+4),depth=Math.min(66,Math.max(33,height-d-30));
    at(0,d,()=>{
      for(const s of [-1,1])rect(s*(w-21)-8,depth,16,32,'#18172b');
      box(-w,-13,w*2,depth+23,5,edge);box(-w+3,-10,2*w-6,depth+17,3,'#4a2c39');
      rect(3-w,depth-6,2*w-6,2,'#874049');
      box(2-w,-11,2*w-4,depth+5,4,'#794345');
      rect(7-w,-9,2*w-14,2,'#a45c50');
      const rand=rng(1206);
      for(let i=0;i<130;i++)rect((2*w-37)*rand()-w+6,rand()*(depth-7)-7,rand()*19+3,1,i%2?'#ee956624':'#3c203328');
      glow(-63,6,97,'#e07634',.23,.36);glow(70,5,90,'#e2824c',.24,.33);
      rect(-52,-8,104,depth+14,'#3d384a');rect(-46,-8,92,depth+14,'#364756');
      for(const s of [-1,1]){
        rect(s*48,-8,1,depth+14,'#bd775e');
        for(let k=0;k<6;k++)rect(s*(5+k*7),depth+4,2,5,'#946056');
      }
      oval(1,2,round(l.scale*54),7,'#18172b8c');
      if(depth>=53&&(!side||span>=67)){
        // A bound notebook and red ribbon on the woven runner.
        at(side?span-40:0,31,()=>{
          for(const s of [-1,1])at(0,0,()=>{
            poly(edge,0,-13,27,-14,32,9,0,15);
            poly('#ae795b',0,-11,25,-12,29,8,0,12);
            poly('#ebca90',0,-10,23,-11,27,6,0,10);
            for(let k=0;k<4;k++)line(4,-6+4*k,19-k%2*5,-7+4*k,'#b48564');
          },s<0);
          rect(-1,-8,2,22,'#8a5047');rect(3,-9,3,24,'#ca5655');
          line(33,-5,41,12,edge,4);line(33,-5,40,11,'#dd9551',2);
        });
      }
    });
  }
  function backdrop(){
    const l=layout(),{r,desk,sill,sky,side,lamps,cy,span}=l;
    rect(-360,-428,940,890,edge);
    for(let i=-360;i<600;i+=24){
      rect(i,-403,22,618,'#362237');rect(i+2,-403,1,617,'#4b2a3d');
    }
    ctx.save();ctx.beginPath();ctx.rect(-r,sky,2*r,sill-sky);ctx.clip();
    skyArt(l);
    ctx.restore();
    const bar=round(r*.43);
    for(const a of [-r,-bar,bar,r]){
      rect(a-3,sky,7,sill-sky,edge);rect(a-2,sky,2,sill-sky,wood);rect(a+3,sky,1,sill-sky,'#814559');
    }
    for(const b of [sky,sill-4]){
      rect(-r,b,2*r,7,edge);rect(-r,b,2*r,2,'#7a4651');
    }
    // Lattice transom above the main panes.
    if(cy>134){
      rect(-r,sky+22,2*r,6,edge);
      for(let a=-r;a<r;a+=15)rect(a,sky,3,24,edge);
      rect(-r,sky+11,2*r,2,edge);
    }
    rect(-r-7,sill,2*r+14,24,wood);rect(-r-9,sill,2*r+18,4,edge);rect(-r-9,sill+1,2*r+18,1,lit);
    if(side){
      for(let a=r+5;a<W;a+=88)shelf(a,49-cy,1);
      rect(r+2,-cy,W,cy+desk,'#1513266e');
    }
    for(const s of [-1,1]){
      if(span>r+9)shelf(s*(r+8),sill-12,s);
      if(!side)leaves(s*(r-3),sky+4,s);
    }
    for(const x of lamps)lantern(x,side?-round(cy*.55):round(Math.min(-46,sky*.4)));
    table(l);
    // Leave the left corner free when the cat and tree would share a spot.
    if(!side&&(l.height-desk>=64||span>=round(74*l.scale)+139))bonsai(-Math.min(span-29,round(74*l.scale)+33),desk+1);
    // Shade the edges, keeping the face and lesson text clear.
    const vignette=ctx.createRadialGradient(0,-8,57,0,-2,Math.max(190,span+26));
    vignette.addColorStop(0,'#1e173000');vignette.addColorStop(1,'#100e25a0');
    rect(-340,-360,850,820,vignette);
  }
  function vapor(x,y,t){
    for(let i=0;i<2;i++){
      const age=((t+1190*i)%2570)/2570;
      ctx.save();ctx.globalAlpha*=.55*Math.sin(Math.PI*age);
      for(let j=0;j<12;j++){
        const z=age*20+j;
        const a=x+Math.sin(z*.4+t/670+i)*3+i*3;
        rect(a,y-z,2,1,'#ffe6cb');
      }
      ctx.restore();
    }
  }
  function pot(x,y,t,held=false){
    at(x,y,()=>{
      if(!held){oval(0,6,25,5,'#321f34');oval(0,4,23,4,'#543044');}
      path(edge,6,13,-14,21,-18,26,-15,24,-5,15,0);
      path('#598984',2,15,-14,22,-16,25,-13,22,-6,15,-1);
      poly(edge,-9,-10,-29,-20,-31,-15,-17,1,-9,3);
      poly('#477778',-10,-8,-28,-17,-19,-5,-10,1);
      box(-18,-18,36,26,10,edge);box(-15,-16,30,21,8,'#285066');box(-13,-15,22,16,6,jade);
      rect(-9,-12,5,2,'#b4b48f');rect(-14,-4,28,2,'#cf995d');
      box(-12,-21,24,6,2,edge);rect(-8,-19,16,2,'#f2bd6e');oval(0,-22,4,3,edge);
      if(!held)vapor(-26,-20,t);
    });
  }
  function kitten(x,y,t){
    at(x,y,()=>{
      const b=round(Math.sin(t/920));
      oval(0,6,29,7,edge);oval(0,5,27,5,'#80415b');
      oval(5,-2+b,17,11,edge);oval(5,-2+b,15,9,'#b45c45');
      oval(8,-5+b,10,6,'#d78354');
      for(let i=0;i<3;i++)rect(1+i*5,-11+b,2,5,'#8a4953');
      poly(edge,-23,1,-23,-17,-14,-12,-6,-12,1,-17,1,2,-6,6,-16,6);
      poly('#e89c61',-21,0,-21,-13,-15,-9,-6,-9,-1,-13,-1,1,-8,4,-15,4);
      oval(-11,1,6,3,'#f1c69a');rect(-17,-3,4,1,edge);rect(-9,-3,4,1,edge);
      rect(-12,-1,2,2,'#784356');path('#954e4c',4,19,-3,16,3,5,4,2,2+b);
      rect(2,2+b,4,3,'#ffcf8c');
    });
  }
  function animate(t,props=true){
    const {desk:d,r,sky,sill,scale,side,span}=layout();
    const rand=rng(907);
    for(let i=0;i<46;i++){
      const a=round((r*2-12)*rand()-r+6);
      const v=rand()*(sill-sky-16);
      if(Math.abs(Math.abs(a)-r*.43)<6||Math.abs(a)>r-42)continue;
      const b=sky+7+(v+t*(.016+rand()*.025))%(sill-sky-22);
      if(b>5&&Math.abs(a)>77||b<sky+27)continue;
      rect(a,b,1,rand()*4+1,'#d7e8ff2d');
    }
    for(const s of [-1,1]){
      const x=round(r*.65*s);
      rect(x+4*Math.sin(t/1630),sill-13,6,1,'#ffd1a579');
      rect(x-6+4*Math.cos(t/2000),sill-9,4,1,'#edd7bd68');
    }
    if(props&&!side){
      const a=Math.min(span-28,round(scale*79)+28);
      pot(a,d,t);
    }
  }
  return {layout,backdrop,animate,vapor,pot,kitten};
})();
