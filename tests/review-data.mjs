import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {lessons,curriculum,sentenceWords} from '../pilot/review-data.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const formal=JSON.parse(vm.runInNewContext(read('src/p12/data.js')+'\nJSON.stringify({ls:LS.filter(l=>l.n>=14&&l.n<=16),SIGHT,ZH})',{}));
for(const l of formal.ls){
 const cfg=lessons[l.n],data=curriculum[l.n];
 assert.equal(cfg.stations.length,5);
 const study=new Set(data.study.map(x=>x.word));
 assert.equal(study.size,data.study.length);assert.ok(data.study.every(x=>x.meaning&&x.family));
 if(l.fam)for(const [family,ws] of l.fam)for(const word of ws)assert.ok(data.study.some(x=>x.word===word&&x.family===family&&x.meaning===formal.ZH[word]));
 if(l.n===14)assert.ok(l.sets.flat().every(w=>study.has(w)));
 if(l.n===15)assert.ok(l.kitems.every(([w])=>study.has(w)));
 if(l.n===16)assert.deepEqual([...study],formal.SIGHT);
 assert.deepEqual(data.sents,l.sents);
 for(const s of cfg.stations){assert.equal(s.items.length,4);for(const i of s.items){assert.ok(i.audio&&i.answer&&i.explanation);if(i.kind==='choice'){assert.ok(i.choices.includes(i.answer));assert.equal(i.choices.length,new Set(i.choices).size)}if(i.kind==='sentence')assert.ok(sentenceWords(i.answer).length>=4);if(i.kind==='build'){const bank=l.n===14?'abdefgiklmnoprstu':'abcdefhiklmnpstuw';assert.ok([...i.answer].every(c=>bank.includes(c)))}}}
 const rescue=cfg.stations[4].items;
 for(const i of rescue){assert.ok((l.trans||l.transS).includes(i.answer));assert.ok(!study.has(i.answer)&&!l.sents.includes(i.answer));assert.ok(!cfg.stations.slice(0,4).some(s=>s.items.some(q=>q.audio===i.answer)))}
}
assert.ok(lessons[15].stations[1].items.some(x=>x.audio==='six'&&x.answer==='4 個音'&&x.explanation.includes('3 個字母')));
assert.ok(lessons[15].stations[1].items.some(x=>x.audio==='duck'&&x.answer==='3 個音'&&x.explanation.includes('4 個字母')));
assert.deepEqual(lessons[14].stations[2].items.map(x=>[x.audio,x.answer]),[['hats','/s/'],['pigs','/z/'],['beds','/z/'],['nuts','/s/']]);
assert.ok(read('pilot/review.mjs').includes('不考大小寫和標點'));
console.log('PASS: formal curriculum, 60 exercises, prior vowels, plurals, six/duck phonemes, high-frequency sentences and transfer boundaries');
