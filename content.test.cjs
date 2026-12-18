const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
test('Original four banks retain all 60 prompts, spellings and their order',()=>{
  const {legacyInterviews}=require('./content.js');
  assert.equal(createHash('sha256').update(JSON.stringify(legacyInterviews)).digest('hex'),'085ec7dcb72c655642c83be86dbac6f11eb7530551a46b89e055cc6b85862ba6');
});
