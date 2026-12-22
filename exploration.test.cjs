'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const Camera=require('./camera.js'),Secrets=require('./city-secrets.js');
const {cityLayout,blocks,quayLot}=require('./city.js');
const {TeaRoomMusic}=require('./study-music.js');
const round=global.round=Math.round;
const screens=[[310,705],[310,671],[310,480],[310,336],[370,336],[410,322],[480,300],[480,270],[653,270]];
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' != '+b);

test('Camera preserves the pixel under the pointer, follows a pinch centre, and clamps at all edges',()=>{
  for(const [w,h] of screens){
    const l=cityLayout(w,h),world=l,v=Camera.project(world);
    const x=w*.7,y=l.dock*.41;
    const z=Camera.around(world,v,1.8,x,y,13,-8);
    close(z.left+(x+13)*z.scale,v.left+x*v.scale);
    close(z.top+(y-8)*z.scale,v.top+y*v.scale);
    for(const factor of [.1,1,5]){
      const start=Camera.around(world,v,factor,x,y,10000,10000);
      assert.equal(start.left,0);assert.equal(start.top,0);
      const end=Camera.around(world,v,factor,x,y,-10000,-10000);
      assert.ok(end.zoom>=.75&&end.zoom<=2.5);
      close(end.left+world.viewWidth/end.zoom,world.width);
      close(end.top+world.viewBottom/end.zoom,world.bottom);
      assert.ok(end.top+l.viewHeight/end.zoom<=world.height+.001);
    }
    assert.deepEqual(blocks(w,h,l).map(b=>[b.x,b.y]),blocks(w,h,world,v).map(b=>[b.x,b.y]));
  }
});

test('All ten secrets are reachable and their hits match the moving world across screen shapes',()=>{
  for(let i=440;i<=2420;i+=5){
    const a=i/1000,w=a<1.17?Math.max(310,round(336*a)):Math.max(410,round(Math.min(480,315*a)),round(270*a)),h=round(w/a);
    const l=cityLayout(w,h),spots=Secrets.places(l);
    assert.equal(new Set(spots.map(p=>p.id)).size,10);
    for(const p of spots){
      if(p.row!=null){
        const {px,py}=quayLot(l,p.row,p.col);
        assert.deepEqual([p.x,p.base],[px,py]);
        assert.ok(!blocks(w,h,l).some(b=>b.row===p.row&&b.col===p.col));
      }else if(p.id!=='bridge'){
        assert.ok((p.i+p.j)%2===0&&p.i+p.j<l.river);
        assert.ok(!blocks(w,h,l).some(b=>b.i===p.i&&b.j===p.j));
      }
      const px=p.left==null?p.x:p.left+p.w/2,py=p.top==null?p.y:p.top+p.h/2;
      for(const zoom of [.75,1,2.5]){
        const v=Camera.project(l,zoom,px-l.viewWidth/(2*zoom),py-l.viewBottom/(2*zoom));
        const [x,y,r,s]=Secrets.bounds(p,l,v);
        const u=(px-v.left)/v.scale,t=(py-v.top)/v.scale;
        assert.ok(x>=0&&x<u&&u<x+r&&y>=0&&y<t&&t<y+s&&y+s<=l.dock+.001,p.id);
        assert.ok(u>4&&u<w-4&&t>46&&t<l.dock-5);
        for(const b of blocks(w,h,l,v)){
          assert.ok(b.left>=x+r||b.right<=x||b.top>=y+s||b.bottom<=y,
            [p.id,w,h,zoom,b.i,b.j].join(' '));
        }
      }
    }
  }
});

test('Two new attractions have independent three-tap reactions and cooldowns',()=>{
  const env={clock:500,dirty:false,audio:{tone(){}},tuneHz:x=>x,live:{textContent:''},module:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('./city-secrets.js'),'utf8'),env);
  const hit=id=>env.module.exports.activate('secret-'+id);
  for(let i=0;i<2;i++){hit('wheel');hit('stars');env.clock+=180;}
  assert.equal(env.live.textContent,'');
  hit('wheel');assert.match(env.live.textContent,/шары/);
  hit('stars');assert.match(env.live.textContent,/созвездие/);
  for(let i=0;i<3;i++)hit('wheel');
  assert.match(env.live.textContent,/созвездие/);
});

test('The minute-long reading score loops and switches to the existing check score',()=>{
  const {slots,step,bars,arrange}=TeaRoomMusic;
  const count=slots*bars;
  close(count*step,60);
  function notes(index){
    const events=[];
    arrange(index,(name,n,len,gain,pan,late)=>{
      assert.ok(['keys','cloud','bass','plink'].includes(name));
      assert.ok(Number.isInteger(n)&&len>0&&gain>0&&gain<.2&&Math.abs(pan)<=1&&late>=0&&late<step);
      events.push([name,n,len,gain,pan,late]);
    });
    return events;
  }
  for(let i=0;i<count;i++)assert.deepEqual(notes(i),notes(i+count));
  const playing=new Set(),TeaMusic=require('./study-music.js');
  const CityRadio={create(ctx,out,track){return {update(on){if(on)playing.add(track);else playing.delete(track);}};}};
  const audio=vm.runInNewContext(fs.readFileSync(require.resolve('./sound.js'),'utf8')+'\nnew OfficeAudio()',{TeaMusic,TeaRoomMusic,CityRadio});
  audio.ctx={state:'running'};
  audio.studyMusic(true,false);assert.deepEqual([...playing],[TeaRoomMusic]);
  audio.studyMusic(true,true);assert.deepEqual([...playing],[TeaMusic]);
  audio.studyMusic(true,false);assert.deepEqual([...playing],[TeaRoomMusic]);
  audio.musicVolume=0;audio.studyMusic(true,false);assert.equal(playing.size,0);
  audio.musicVolume=4;audio.studyMusic(false,false);assert.equal(playing.size,0);
});

test('Independent mixer levels, mute, and the volume overlay preserve game state',()=>{
  const env={round,audio:{music:true,musicVolume:7,effectVolume:8,muted:false,start(){},mix(){},tone(){},toggle(){this.muted=!this.muted;}},
    keys:{blur(){}},performance:{now:()=>1234},timerStart:0,hover:'',live:{},dirty:false,
    TitleScreen:{persist(){}},updateTimer(){},announce(){}};
  const mixer=vm.runInNewContext(fs.readFileSync(require.resolve('./mixer.js'),'utf8')+'\nVolume',env);
  mixer.handle('sound');assert.ok(mixer.open);
  mixer.handle('musicVolumeDown');assert.equal(env.audio.musicVolume,6);assert.equal(env.audio.effectVolume,8);
  mixer.handle('master');assert.ok(env.audio.muted);
  mixer.handle('effectVolumeUp');assert.equal(env.audio.effectVolume,9);assert.ok(!env.audio.muted);
  mixer.handle('closeVolume');assert.ok(!mixer.open);assert.equal(env.timerStart,1234);
});
