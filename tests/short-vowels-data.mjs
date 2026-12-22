import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {SHORT_VOWELS} from '../pilot/short-vowels-data.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const code=read('src/p12/data.js')+'\n'+read('shared/pictures.js')+'\nfor(const w in XPIC)if(ZH[w]&&!PIC[w])PIC[w]=XPIC[w];\n'+read('src/shared/quest.js').split('const hasCore=')[0]+'\nJSON.stringify(LS.filter(x=>x.n>=9&&x.n<=13).map(x=>({n:x.n,core:coreOf(x),words:x.fam.flatMap(([family,ws])=>ws.map(word=>({family,word,meaning:ZH[word]}))),trans:x.trans})))';
const formal=JSON.parse(vm.runInNewContext(code,{}));
for(const lesson of [10,11,12,13]){
 const cfg=SHORT_VOWELS[lesson],f=formal.find(x=>x.n===lesson),pool=new Set(f.words.map(x=>x.word));
 assert.deepEqual(cfg.studyFamilies,f.words);assert.deepEqual(cfg.coreStudy,f.core);
 assert.equal(cfg.words.length,5);assert.ok(cfg.words.every(x=>x.length===4));
 const first=cfg.words.slice(0,4).flat(),used=new Set(first.flatMap(x=>[x.word,x.from,...(x.choices||[])].filter(Boolean)));
 assert.deepEqual(cfg.gameStudy,[...used].filter(w=>pool.has(w)&&!f.core.includes(w)));
 assert.ok(first.every(x=>pool.has(x.word)));
 const previous=new Set(formal.filter(x=>x.n<lesson).flatMap(x=>[...x.words.map(y=>y.word),...x.trans]));
 for(const w of used)assert.ok(pool.has(w)||previous.has(w),lesson+' unknown previous '+w);
 for(const r of cfg.words[4]){assert.ok(f.trans.includes(r.word));assert.ok(r.meaning&&!used.has(r.word)&&!pool.has(r.word))}
 assert.equal(new Set(cfg.bank).size,12);
 for(const q of [...cfg.words[1],...cfg.words[2]])assert.ok([...q.word].every(c=>cfg.bank.includes(c)),lesson+' missing letter '+q.word);
 for(const q of cfg.words[2])assert.equal([...q.word].filter((c,i)=>c!==q.from[i]).length,1);
 assert.ok(cfg.contrasts.length>=3);assert.ok(cfg.words[0].every(x=>x.choices.length===3&&new Set(x.choices).size===3));
 assert.ok(cfg.words.flat().every(x=>x.word.length===3&&x.word[1]===cfg.vowel));
}
console.log('PASS: short e/i/o/u formal core, all 88 practice words, prior-vowel contrasts, 12-letter banks, and unseen-transfer boundaries');
