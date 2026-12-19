// 產生 src/shared/beats.json：每個多音節字的「聽音拍節」（唸音切法），直接用 VocabMaster 的 modules/syllables.js 算，
// 兩邊切法才會一樣。用法：node tools/beats.mjs ../vocabmaster
// 只有 VocabMaster 改了唸音切法時才需要重跑。
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const vm=process.argv[2];if(!vm){console.error('用法：node tools/beats.mjs VocabMaster資料夾');process.exit(1)}
const {wordSyllables}=await import(pathToFileURL(path.resolve(vm,'modules/syllables.js')).href);
const R=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src=fs.readFileSync(path.join(R,'src/p35/data3.js'),'utf8');
const {SPLIT,SYL3}=new Function(src+';return {SPLIT,SYL3}')();
/* VocabMaster 拍數算錯的字（已回報），先在這裡更正 */
const FIX={buses:'bus-es',pinecone:'pine-cone'};
const out={},diff=[];
for(const w of Object.keys(SPLIT).sort()){const s=FIX[w]?FIX[w].split('-'):wordSyllables(w);if(s.join('')!==w)continue;out[w]=s.join('-');
  const n=(SYL3[w]?SYL3[w].p.length:SPLIT[w].split('|').length);if(s.length!==n)diff.push(`${w}: 拼字切塊 ${SPLIT[w]}（${n}）／唸音 ${s.join('-')}（${s.length}）`)}
fs.writeFileSync(path.join(R,'src/shared/beats.json'),JSON.stringify(out,null,0)+'\n');
console.log('字數',Object.keys(out).length,'拍數不同',diff.length);diff.forEach(x=>console.log(' ',x));
