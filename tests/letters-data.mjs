import assert from 'node:assert/strict';
import fs from 'node:fs';
import {letters,firstLessons,letterPictures,alphabet,lessons,soundDisplay,namePrompt} from '../pilot/letters-data.mjs';
const source=new Function(fs.readFileSync('src/p12/data.js','utf8')+';return {LET,LS}')();
assert.deepEqual(letters,source.LET);assert.equal(letters.length,26);
for(const l of letters){assert.equal(namePrompt(l.l),l.U+'.');assert.match(namePrompt(l.l),/^[A-Z]\.$/)}
for(const [n,cfg] of Object.entries(lessons)){
 const original=source.LS[Number(n)-1];
 assert.equal(cfg.title,original.t);
 for(const l of original.letters)assert.ok(cfg.study.join('').includes(l));
 assert.equal(new Set(cfg.study.join('')).size,cfg.study.join('').length);
 assert.equal(cfg.stations.length,5);
 for(const s of cfg.stations){
  assert.equal(s.items.length,4);assert.equal(new Set(s.items.map(x=>x.answer)).size,4);
  for(const q of s.items){
   assert.equal(q.choices.length,4);
   const opts=q.choices.map(x=>typeof x==='string'?x:x.word);
   assert.equal(new Set(opts).size,4);
   assert.ok(opts.includes(q.answer));
   if(q.kind==='phoneme'){
    assert.equal(q.clip,true);
    assert.equal(q.answer,soundDisplay(q.audio));
    assert.equal(new Set(opts.map(c=>alphabet[c==='qu'?'q':c].snd)).size,4);
   }
   if(q.kind==='name'){assert.equal(q.audio,q.answer.toUpperCase()+'.');assert.ok(!q.clip)}
   if(q.kind==='wordSound'){assert.equal(q.answer==='qu'?q.audio.slice(0,2):q.answer==='x'?q.audio.at(-1):q.audio[0],q.answer)}
   if(q.kind==='picture'){assert.equal(new Set(q.choices.map(x=>x.meaning)).size,4)}
   if(q.kind==='picture')for(const c of q.choices){assert.ok(c.meaning);if(c.pic.startsWith('svg:'))assert.ok(letterPictures[c.pic.slice(4)])}
  }
 }
}
assert.equal(lessons[8].study.join(''),'abcdefghijklmnopqrstuvwxyz');
assert.equal([...lessons[7].study.join('')].sort().join(''),'abcdefghijklmnopqrstuvwxyz');
assert.equal(lessons[6].stations[3].items.find(q=>q.answer==='x').audio,'fox');
console.log('160 tasks, source 26 letters/all example cards, unique options and distinct phonemes PASS');
