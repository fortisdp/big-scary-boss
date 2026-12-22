'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Formula=require('./formula.js');
const plain=s=>s.replaceAll('\u00a0',' ');
const type=(...keys)=>{const f=new Formula();for(const k of keys)f.press(k);return f;};
test('Multiplication goes before addition and a percent sign divides by a hundred',()=>{
  const f=new Formula();
  f.insert(480000);f.press('÷');f.insert(400);f.press('×');f.press('1');f.press('000');
  f.press('×');f.insert(1.5,true);f.press('×');f.insert(4,true);
  assert.equal(plain(f.text),'480 000÷400×1 000×1,5%×4%');
  assert.equal(f.value,720);
  assert.equal(type('2','+','3','×','4').value,14);
  assert.equal(type('9','-','8','÷','4','-','1').value,6);
  assert.equal(type('7','0','%','×','1','%','+','3','0','%','×','4','%').value,.019);
});
test('An unfinished formula and a division by zero have no value',()=>{
  assert.equal(new Formula().value,undefined);
  assert.equal(type('5','×').value,undefined);
  assert.equal(type('5','÷','0').value,undefined);
  assert.equal(type('×','÷','+').text,'');
  assert.equal(type('-','4','0').value,-40);
});
test('The equals key folds a sum into one number, so any task needs no brackets',()=>{
  const f=type('1','2','5','0','-','8','0','0');
  assert.ok(f.press('='));assert.equal(f.text,'450');assert.equal(f.press('='),false);
  f.press('×');f.press('2');assert.equal(f.value,900);
  f.press('=');f.press('7');assert.equal(f.text,'7');
});
test('A card or a digit replaces a finished number, a second sign replaces the first',()=>{
  const f=new Formula();
  f.insert(300);f.insert(40);assert.equal(f.text,'40');
  f.press('×');f.press('÷');assert.equal(f.text,'40÷');
  f.press('8');f.press('Backspace');f.press('Backspace');assert.equal(f.text,'40');
  f.press('5');assert.equal(f.text,'5');
  f.press(',');f.press(',');f.press('5');f.press('%');f.press('%');assert.equal(f.text,'5,5%');
  f.press('Backspace');assert.equal(f.text,'5,5');
  f.press('C');assert.ok(f.empty);
  assert.equal(type('0','0','7').text,'7');assert.equal(type(',').text,'0,');
});
test('Long input stops at nine digits and seven numbers',()=>{
  assert.equal(plain(type(...'1234567890').text),'123 456 789');
  assert.equal(type('1','000','000','000').text.length,9);
  const f=new Formula();
  for(let i=0;i<9;i++){f.insert(1);f.press('+');}
  assert.equal(f.tokens.length,13);assert.equal(f.value,7);
});
test('Results are written with a comma, split thousands and no float noise',()=>{
  const write=v=>plain(Formula.format(v));
  assert.equal(write(1550000),'1 550 000');assert.equal(write(-300.5),'-300,5');
  assert.equal(write(.1+.2),'0,3');assert.equal(write(.019),'0,019');assert.equal(write(1234.567),'1 234,57');
  assert.equal(write(-.00001),'0');
});
