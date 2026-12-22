'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
global.round=Math.round;
const {cityLayout,blocks,quayLot}=require('./city.js');
// In the browser the painters share one scope, so the test loads them into one as well.
const src=file=>fs.readFileSync(require.resolve('./'+file+'.js'),'utf8');
const files=['pixels','city-paint','vehicles','city-secrets','districts','gardens','townscape','pastimes'];
const {CitySecrets,Districts,Gardens,Townscape,Pastimes,MotorPool}=vm.runInNewContext(files.map(src).join('\n')+
  '\n({CitySecrets,Districts,Gardens,Townscape,Pastimes,MotorPool})',{quayLot});
const l=cityLayout(480,300),offices=blocks(480,300,l);
const plot=p=>p.row==null?'west '+p.i+','+p.j:'quay '+p.row+','+p.col;

test('Three-tap attractions are spread over the city, at least two blocks apart',()=>{
  const spots=CitySecrets.places(l);
  for(const [n,p] of spots.entries())for(const q of spots.slice(0,n))
    assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=2.5*l.pitch,p.id+' '+q.id);
  // Every quarter of the map hides something.
  for(const west of [true,false])for(const north of [true,false])
    assert.ok(spots.some(p=>p.x<l.width/2===west&&p.y<l.bottom/2===north));
});

test('Every lively corner stands on a free lot of its own',()=>{
  const taken=new Set([...offices,...CitySecrets.places(l).filter(p=>p.id!=='bridge')].map(plot));
  for(const [i,j] of Object.values(Districts.sites))taken.add(plot({i,j}));
  assert.ok(Pastimes.list.length>=9);
  for(const p of Pastimes.list){
    assert.ok(!taken.has(plot(p)),p.id);
    taken.add(plot(p));
    if(p.row!=null)continue;
    assert.ok((p.i+p.j)%2===0&&p.i+p.j<l.river,p.id);
    assert.ok(!Gardens.contains(p.i,p.j,l)&&!Townscape.grove(p.i,p.j),p.id);
  }
});

test('No tower hides the entrance of the office behind it',()=>{
  for(const {i,j} of offices){
    // Lots on the river and beyond it are low warehouses.
    if(i==null||i+j+2>=l.river-1)continue;
    const front=Districts.site(i,j+2)||Townscape.kind(i,j+2);
    assert.ok(!['skyline','rotunda','skyway','deco'].includes(front),[i,j].join());
  }
});

test('The tram never meets a car at a crossing and stops at the station',()=>{
  let seed=97;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const lanes=MotorPool.routes(l,random).filter(([s,b])=>!Townscape.lane(l,s,b));
  let cars=0,open=0,left=Infinity,right=-Infinity;
  for(let t=0;t<160000;t+=37){
    const tram=Townscape.tramway(l,t);
    left=Math.min(left,tram.x);right=Math.max(right,tram.x);
    if(tram.open)open++;
    for(const car of MotorPool.traffic(l,lanes,t)){
      const dx=(car.x-tram.x)/2,dy=car.y-tram.y;
      if(Math.abs(dx)>40)continue;
      cars++;
      // u runs down to the right, v down to the left, as in the painters.
      const [along,across]=[13,5],[a,b]=car.s===1?[along,across]:[across,along];
      assert.ok(Math.abs(dy+dx)>=6+a||Math.abs(dy-dx)>=23+b,JSON.stringify({t,car,tram}));
    }
  }
  assert.ok(cars>1000&&open>100);
  // It leaves the map on both sides, so nobody sees it turn round.
  assert.ok(left<-40&&right>l.width/2);
});
