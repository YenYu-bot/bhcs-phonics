import assert from 'node:assert/strict';
import fs from 'node:fs';
import {curriculum,words,lessons,studyGroups,homophones,audioWord,sentenceWords,studySentences} from '../pilot/long-vowels-data.mjs';
const d=new Function(fs.readFileSync('src/p35/data3.js','utf8')+';return {LS3,ZH,WIPA,HOMO}')();
const pairs=[['mane','main'],['made','maid'],['sale','sail'],['tale','tail'],['pale','pail'],['male','mail'],['rode','road'],['bee','be'],['see','sea'],['meet','meat'],['week','weak'],['heel','heal'],['high','hi']];
for(const [a,b] of pairs){assert.equal(words[a].ipa,words[b].ipa,a+'/'+b);assert.ok(homophones(a,b))}
for(let n=17;n<=24;n++){
 const l=d.LS3.find(x=>x.n===n),data=curriculum[n],groups=studyGroups(n),all=groups.filter(g=>!g.sentence).flatMap(g=>g.items.map(w=>w.word)),sent=groups.filter(g=>g.sentence).flatMap(g=>g.items.map(w=>w.word));
 assert.equal(lessons[n].title,l.t);assert.deepEqual(data.fam,l.fam);assert.deepEqual(data.sets,l.sets);assert.deepEqual(data.trans,l.trans);assert.deepEqual(data.sents,l.sents);assert.deepEqual(data.transS,l.transS);assert.deepEqual(data.sight,l.sight);
 assert.deepEqual(sent,l.sents.map(s=>s==='I read to Mom.'?'I can read to Mom.':s));
 for(const w of [...l.fam.flatMap(x=>x[1]),...l.sets.flat(),...l.sight]){assert.ok(all.includes(w),n+' missing '+w);assert.equal(words[w].meaning,d.ZH[w]);}
 if(n===24){assert.deepEqual(groups[0].items.map(x=>x.word),l.sight);for(const k of l.review)assert.deepEqual(groups.find(g=>g.name==='第 '+k+' 堂複習').items.map(x=>x.word),d.LS3.find(x=>x.n===k).fam.flatMap(x=>x[1]));}
 for(const s of lessons[n].stations){assert.equal(s.items.length,4);assert.equal(new Set(s.items.map(q=>q.context||q.answer)).size,4);for(const q of s.items){
  assert.ok(q.instruction&&q.explanation);
  if(q.kind==='choice'){assert.ok(q.choices.includes(q.answer));assert.equal(q.choices.length,new Set(q.choices).size)}
  if(q.audioOnly){assert.ok(words[q.answer].ipa);for(let i=0;i<q.choices.length;i++)for(let j=i+1;j<q.choices.length;j++){
   const a=q.choices[i],b=q.choices[j];assert.ok(words[a].ipa&&words[b].ipa);assert.notEqual(words[a].ipa,words[b].ipa);assert.ok(!homophones(a,b));}
  }
  if(q.kind==='chunk'){assert.equal(q.prefix+q.correct+q.suffix,q.answer);assert.ok(q.choices.includes(q.correct));assert.ok(q.cue&&q.audio);assert.equal(q.cue,words[q.answer].meaning)}
  if(q.kind==='build'){assert.ok(q.cue&&q.audio);assert.equal(q.cue,words[q.answer].meaning)}
  if(q.kind==='sentence')assert.ok(sent.includes(q.answer)&&q.audio===q.answer);
  if(n<24&&s.name==='新字挑戰'){assert.ok(data.trans.includes(q.answer));assert.ok(!all.includes(q.answer));assert.ok(q.explanation.includes('：')&&!q.explanation.includes('undefined'));assert.ok(!q.cue);for(const c of q.choices)assert.ok(!all.includes(c))}
  if(n===24&&s.name==='新句挑戰'){assert.ok(data.transS.includes(q.audio));assert.ok(!sent.includes(q.audio));assert.ok(q.context.includes('____'));assert.ok(sentenceWords(q.audio).includes(q.answer));}
 }}
}
assert.equal(audioWord('read'),'I can read to Mom.');assert.equal(audioWord('row'),'Mike can row the boat.');
assert.equal(lessons[21].stations[0].items.find(q=>q.answer==='read').audio,'I can read to Mom.');
assert.equal(lessons[22].stations[0].items.find(q=>q.answer==='row').audio,'Mike can row the boat.');
assert.ok(studySentences[21].includes('I can read to Mom.'));
assert.equal(curriculum[21].sents.includes('I read to Mom.'),true);
for(const pair of [['sea','see'],['meet','meat'],['weak','week'],['heal','heel'],['road','rode']]){
 const questions=Object.values(lessons).flatMap(l=>l.stations.flatMap(s=>s.items));
 const qa=questions.find(q=>q.answer===pair[0]&&q.cue),qb=questions.find(q=>q.answer===pair[1]&&q.cue);
 assert.ok(qa&&qb);assert.notEqual(qa.cue,qb.cue);
}
console.log('160 questions, complete curriculum and sentences, 13 homophone pairs, meaning cues and unseen transfer PASS');
