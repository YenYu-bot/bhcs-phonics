import assert from 'node:assert/strict';
import fs from 'node:fs';
import {curriculum,words,lessons,studyGroups,homophones,beatCount,audioWord,sentenceWords} from '../pilot/final-review-data.mjs';
const d=new Function(fs.readFileSync('src/p35/data3.js','utf8')+';return {LS3,ZH,WIPA,HOMO,SEG3,SPLIT,SYL3,UNL}')();
const beats=JSON.parse(fs.readFileSync('src/shared/beats.json','utf8'));
assert.equal(d.UNL.length,18);
// Check all generated student data and every exposed item, including audio,
// distractors, translations, feedback and review; reserved teacher UNL is
// never copied into the new student package or introduced by a new exercise.
const priorExposed=new Set();
const serialized=JSON.stringify({curriculum,words,lessons,study:Array.from({length:8},(_,i)=>studyGroups(33+i))});
for(const x of d.UNL)assert.ok(!new RegExp('\\b'+x+'\\b','i').test(serialized),'Reserved final word exposed: '+x);
for(let n=33;n<=40;n++){
 const l=d.LS3.find(x=>x.n===n),data=curriculum[n],groups=studyGroups(n),all=groups.filter(g=>!g.sentence).flatMap(g=>g.items.map(w=>w.word)),sent=groups.filter(g=>g.sentence).flatMap(g=>g.items.map(w=>w.word));
 assert.equal(lessons[n].title,l.t);assert.deepEqual(data.fam,l.fam);assert.deepEqual(data.sets,l.sets);assert.deepEqual(data.trans,l.trans);assert.deepEqual(data.sents,l.sents);assert.deepEqual(data.sight,l.sight);assert.deepEqual(sent,l.sents);
 for(const word of [...l.fam.flatMap(x=>x[1]),...l.sets.flat(),...l.sight]){assert.ok(all.includes(word),n+' missing '+word);assert.equal(words[word].meaning,d.ZH[word])}
 for(const g of groups)for(const x of g.items)assert.ok(x.meaning,n+' missing meaning '+x.word);
 if(n===38||n===39){
  const filter=x=>n===38?beatCount(x)===1:beatCount(x)>1;
  for(const k of l.review){const expected=d.LS3.find(x=>x.n===k).fam.flatMap(f=>f[1]).filter(filter);if(expected.length)assert.deepEqual(groups.find(g=>g.name==='第 '+k+' 堂複習').items.map(x=>x.word),[...new Set(expected)])}
  assert.ok(all.every(filter));
 }
 if(n===40)for(const before of d.LS3.filter(x=>x.n<38&&x.fam.length))assert.deepEqual(groups.find(g=>g.name==='第 '+before.n+' 堂複習').items.map(x=>x.word),[...new Set(before.fam.flatMap(f=>f[1]))]);
 for(const s of lessons[n].stations){assert.equal(s.items.length,4);assert.equal(new Set(s.items.map(q=>q.context||q.answer)).size,4);for(const q of s.items){
  assert.ok(q.instruction&&q.explanation);
  if(q.kind==='choice'){assert.ok(q.choices.includes(q.answer));assert.equal(q.choices.length,new Set(q.choices).size)}
  if(q.audioOnly){assert.ok(words[q.answer].ipa);for(let i=0;i<q.choices.length;i++)for(let j=i+1;j<q.choices.length;j++){const a=q.choices[i],b=q.choices[j];assert.ok(words[a].ipa&&words[b].ipa);assert.notEqual(words[a].ipa,words[b].ipa);assert.ok(!homophones(a,b));}}
  if(q.kind==='chunk'){assert.equal(q.prefix+q.correct+q.suffix,q.answer);assert.ok(q.choices.includes(q.correct));assert.equal(q.cue,words[q.answer].meaning);assert.ok(q.audio)}
  if(q.kind==='split'){assert.equal(q.answer,d.SPLIT[q.word]);assert.equal(q.answer.replaceAll('|','').toLowerCase(),q.word.toLowerCase());let k=0;assert.deepEqual(q.correctCuts,q.answer.split('|').slice(0,-1).map(x=>k+=x.length));assert.ok(q.cue&&q.audio)}
  if(q.kind==='dictation'){assert.ok(q.cue&&q.audio);if(n!==39||s.name!=='新字聽寫')assert.equal(q.cue,words[q.answer].meaning)}
  if(s.name==='新字挑戰'||s.name==='新字聽寫'){assert.ok(data.trans.includes(q.answer));assert.ok(!all.includes(q.answer));assert.ok(!q.explanation.includes('undefined'));if(q.choices)for(const c of q.choices)assert.ok(!all.includes(c));if(n===39)assert.ok(!priorExposed.has(q.answer),'Earlier transfer answer reused as new: '+q.answer)}
  if(n===39)assert.ok(!/\b(subject|suspect)\b/i.test(JSON.stringify(q)),'role-dependent isolated stress');
 }}
 for(const word of all)priorExposed.add(word);
 for(const q of lessons[n].stations.flatMap(s=>s.items)){priorExposed.add(q.answer.toLowerCase());for(const c of q.choices||[])priorExposed.add(c.toLowerCase())}
}
assert.equal(d.SPLIT.banana,'ba|nan|a');assert.equal(beats.banana,'ba-na-na');
assert.equal(d.SYL3.fantastic.s,1);assert.equal(d.SYL3.dinosaur.s,0);
assert.equal(beatCount('rain'),1);assert.equal(beatCount('banana'),3);
assert.deepEqual(lessons[37].stations[2].items.find(q=>q.word==='banana').correctCuts,[2,5]);
assert.equal(d.SEG3.jumped.at(-1)[3],'ed.t');assert.equal(d.SEG3.played.at(-1)[3],'ed.d');assert.equal(d.SEG3.landed.at(-1)[3],'ed.id');
assert.ok(homophones('road','rode'));assert.ok(homophones('sea','see'));assert.ok(homophones('too','two'));
assert.equal(audioWord('read'),'I can read to Mom.');assert.equal(audioWord('row'),'Mike can row the boat.');
console.log('160 questions, exact original teaching coverage, reserve bank disjoint (18), distinct beat/spelling cuts, homophones and contextual dictation PASS');
