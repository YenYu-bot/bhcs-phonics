// 產生 src/shared/beats.json：每個多音節字的「聽音拍節」切法。先用 VocabMaster 的 modules/syllables.js 算唸音切法。
// 用法：node tools/beats.mjs ../vocabmaster（VocabMaster 改了唸音切法、或這裡加了多音節字時才需要重跑）
// 網站顯示的切法用唸音切法，和 VocabMaster 一模一樣（fa-mi-ly、ba-na-na、ca-bin）；只更正 VocabMaster 拍數算錯的字（FIX）。
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const vm=process.argv[2];if(!vm){console.error('用法：node tools/beats.mjs VocabMaster資料夾');process.exit(1)}
const {wordSyllables}=await import(pathToFileURL(path.resolve(vm,'modules/syllables.js')).href);
const R=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src=fs.readFileSync(path.join(R,'src/p35/data3.js'),'utf8');
const {SPLIT,SYL3}=new Function(src+';return {SPLIT,SYL3}')();
/* VocabMaster 拍數算錯的字（已回報），先在這裡更正 */
const FIX={buses:'bus-es',pinecone:'pine-cone',weekend:'week-end'};
const out={},diff=[];
for(const w of Object.keys(SPLIT).sort()){const s=FIX[w]?FIX[w].split('-'):wordSyllables(w);if(s.join('')!==w)continue;out[w]=s.join('-');
  const n=(SYL3[w]?SYL3[w].p.length:SPLIT[w].split('|').length);if(s.length!==n)diff.push(`${w}: 拼字切塊 ${SPLIT[w]}（${n}）／唸音 ${s.join('-')}（${s.length}）`)}
fs.writeFileSync(path.join(R,'src/shared/beats.json'),JSON.stringify(out,null,0)+'\n');
console.log('字數',Object.keys(out).length,'拍數不同',diff.length);diff.forEach(x=>console.log(' ',x));
