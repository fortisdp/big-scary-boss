'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {companies}=require('./content.js');
const env=vm.createContext({});
vm.runInContext(['pixels','interface'].map(f=>fs.readFileSync(require.resolve('./'+f+'.js'),'utf8')).join('\n'),env);
const run=(code,args={})=>{Object.assign(env,args);return JSON.parse(vm.runInContext('JSON.stringify('+code+')',env));};

test('Every abbreviation is spelled by highlighted letters of its English phrase',()=>{
  for(const job of companies)for(const [code,{full}] of Object.entries(job.terms)){
    const at=run('termMarks(code,full)',{code,full});
    assert.equal(at.map(i=>full[i]).join('').toUpperCase(),code.toUpperCase().replace('2','T'),code);
    assert.ok(at.every((n,i)=>!i||n>at[i-1]),code);
  }
  assert.deepEqual(run('termMarks("EBITDA",full)',{full:'Earnings Before Interest Taxes Depreciation And Amortization'}),[0,9,16,25,31,48]);
});

test('Marker colours pick out terms and numbers, but not digits inside a term or a clock',()=>{
  const words=msg=>run('markText(msg).map(m=>[m.kind,msg.slice(m.start,m.end)])',{msg});
  assert.deepEqual(words('За 1800 рублей получили 40 кликов. Чему равен CPC?'),[['term','CPC'],['number','1800'],['number','40']]);
  assert.deepEqual(words('B2B и D2C, SaaS, eCPM'),[['term','B2B'],['term','D2C'],['term','SaaS'],['term','eCPM']]);
  assert.deepEqual(words('Стажёр. 09:00'),[]);
  assert.deepEqual(words('Было 30 000, стало 12,5%.'),[['number','30 000'],['number','12,5%']]);
});

test('Balanced lines keep the text, the width and thousands together',()=>{
  const text='Уличный экран дал 30 000 показов. Как сравнить цену тысячи показов с другим экраном?';
  for(let width=120;width<330;width+=15)for(const size of [1,1.25,1.5]){
    const rows=run('balanced(text,width,size)',{text,width,size});
    assert.equal(rows.join(' ').replaceAll('\u00a0',' '),text);
    assert.equal(rows.length,run('wrap(text,width,size)').length);
    assert.ok(rows.some(row=>row.includes('30\u00a0000')));
    assert.ok(run('balanced(text,width,size).every(r=>measure(r,size,.5)<=width)'));
  }
});

test('Interface letters land on whole screen pixels with even stems at any scale',()=>{
  for(const scale of [2.13,2.85,3,3.77,4.4])for(const size of [1,1.25,1.5,2,3]){
    const cell=scale*size;
    for(const ch of 'ШЖщOДйЙCPR80'){
      const parts=run('fitGlyph(ch,cell,cell,1)',{ch,cell});
      assert.ok(parts.length&&parts.flat().every(Number.isInteger)&&parts.every(([,,w,h])=>w>0&&h>0),ch+cell);
    }
    const stems=run('fitGlyph("Ш",cell,cell,1)').filter(([,y])=>y===0).map(([,,w])=>w);
    assert.equal(stems.length,3);assert.equal(new Set(stems).size,1);
  }
});
