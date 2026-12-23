import assert from 'node:assert/strict';
import fs from 'node:fs';
import {curriculum,words,lessons,studyGroups,homophones,audioWord} from '../pilot/advanced-data.mjs';
const d=new Function(fs.readFileSync('src/p35/data3.js','utf8')+';return {LS3,ZH,WIPA,HOMO,SEG3,SPLIT}')();
for(let n=25;n<=32;n++){
 const l=d.LS3.find(x=>x.n===n),data=curriculum[n],groups=studyGroups(n),all=groups.filter(g=>!g.sentence).flatMap(g=>g.items.map(w=>w.word)),sent=groups.filter(g=>g.sentence).flatMap(g=>g.items.map(w=>w.word));
 assert.equal(lessons[n].title,l.t);assert.deepEqual(data.fam,l.fam);assert.deepEqual(data.sets,l.sets);assert.deepEqual(data.trans,l.trans);assert.deepEqual(data.sents,l.sents);assert.deepEqual(data.sight,l.sight);assert.deepEqual(sent,l.sents);
 for(const word of [...l.fam.flatMap(x=>x[1]),...l.sets.flat(),...l.sight]){assert.ok(all.includes(word),n+' missing '+word);assert.equal(words[word].meaning,d.ZH[word]);}
 for(const group of groups)for(const x of group.items)assert.ok(x.meaning,n+' missing meaning '+x.word);
 if(n===32){assert.deepEqual(groups[0].items.map(x=>x.word),l.sight);for(const k of l.review.filter(x=>x!==32))assert.deepEqual(groups.find(g=>g.name==='第 '+k+' 堂複習').items.map(x=>x.word),d.LS3.find(x=>x.n===k).fam.flatMap(x=>x[1]));}
 for(const s of lessons[n].stations){assert.equal(s.items.length,4);assert.equal(new Set(s.items.map(q=>q.context||q.answer)).size,4);for(const q of s.items){
  assert.ok(q.instruction&&q.explanation);
  if(q.kind==='choice'){assert.ok(q.choices.includes(q.answer));assert.equal(q.choices.length,new Set(q.choices).size)}
  if(q.audioOnly){assert.ok(words[q.answer].ipa);for(let i=0;i<q.choices.length;i++)for(let j=i+1;j<q.choices.length;j++){
   const a=q.choices[i],b=q.choices[j];assert.ok(words[a].ipa&&words[b].ipa);assert.notEqual(words[a].ipa,words[b].ipa);assert.ok(!homophones(a,b));}
  }
  if(q.kind==='chunk'){assert.equal(q.prefix+q.correct+q.suffix,q.answer);assert.ok(q.choices.includes(q.correct));assert.ok(q.cue&&q.audio);assert.equal(q.cue,words[q.answer].meaning)}
  if(q.kind==='split'){assert.ok([29,32].includes(n));assert.equal(q.answer,d.SPLIT[q.word]);assert.equal(q.correctCut,q.answer.indexOf('|'));assert.equal(q.answer.replace('|',''),q.word);assert.ok(q.cue&&q.audio&&q.instruction.includes('拼讀分塊'));if(n===32)assert.ok(q.instruction.includes('不是拍音節'))}
  if(q.kind==='build'){assert.ok(q.cue&&q.audio);assert.equal(q.cue,words[q.answer].meaning)}
  if(s.name==='新字挑戰'){assert.ok(data.trans.includes(q.answer));assert.ok(!all.includes(q.answer));assert.ok(q.explanation.includes('：')&&!q.explanation.includes('undefined'));assert.ok(!q.cue);for(const c of q.choices)assert.ok(!all.includes(c))}
 }}
}
// Distinguish grapheme size and phoneme count, derived from formal pronunciation metadata.
assert.deepEqual(d.SEG3.black.slice(0,2).map(x=>x[1]),['b','l']);
assert.deepEqual(d.SEG3.ship[0].slice(0,2),['sh','ʃ']);
assert.deepEqual(d.SEG3.catch.at(-1).slice(0,2),['tch','tʃ']);
assert.deepEqual(d.SEG3.thin[0].slice(0,2),['th','θ']);assert.deepEqual(d.SEG3.this[0].slice(0,2),['th','ð']);
assert.deepEqual(d.SEG3.sing.at(-1).slice(0,2),['ng','ŋ']);assert.deepEqual(d.SEG3.sink.at(-1).slice(0,2),['nk','ŋk']);
assert.equal(d.SEG3.lemon.find(x=>x[0]==='o')[1],'ə');assert.equal(d.SEG3.seven.filter(x=>x[0]==='e').at(-1)[1],'ə');
assert.ok(homophones('whale','wail'));assert.ok(homophones('too','two'));assert.ok(homophones('for','four'));
assert.equal(audioWord('row'),'Mike can row the boat.');
console.log('160 questions, exact original vocabulary/sentences, sound counts, homophones, spelling splits, meaning-cued transfer PASS');
