// 產生 src/shared/beats.json：每個多音節字的「聽音拍節」切法。先用 VocabMaster 的 modules/syllables.js 算唸音切法，再照下面的字典規則修正。
// 用法：node tools/beats.mjs ../vocabmaster（VocabMaster 改了唸音切法、或這裡加了多音節字時才需要重跑）
// 再加一條字典的規則：短母音（/æ ɛ ɪ ɑ ʌ ʊ/）的閉音節不把後面的子音借走，
// 所以是 fam-i-ly、cab-in、sev-en、ba-nan-a（劍橋、韋氏斷字都這樣切），不是 fa-mi-ly。
// 字尾 -ed、-es、-ing 和複合字（week-end）也照字典，不借子音：need-ed、peach-es。
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const vm=process.argv[2];if(!vm){console.error('用法：node tools/beats.mjs VocabMaster資料夾');process.exit(1)}
const {wordSyllables}=await import(pathToFileURL(path.resolve(vm,'modules/syllables.js')).href);
const R=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src=fs.readFileSync(path.join(R,'src/p35/data3.js'),'utf8');
const {SPLIT,SYL3}=new Function(src+';return {SPLIT,SYL3}')();
const cuts=ps=>{const a=[];let k=0;ps.slice(0,-1).forEach(p=>{k+=p.length;a.push(k)});return a};
const fixed=[];const COMPOUND=['weekend'];
/* 唸音切法把閉音節（短母音）後面的子音借給下一拍時，改回拼字切塊的切點 */
function keepClosed(w,s){const sy=SYL3[w];if(!sy)return s;const wp=SPLIT[w].toLowerCase().split('|');if(wp.length!==s.length)return s;
  const cw=cuts(wp),cs=cuts(s);let ch=false;const out=cs.map((c,i)=>{if(c<cw[i]&&(sy.t[i]==='閉音節'||/^(ed|es|ing)$/.test(wp[i+1])||COMPOUND.includes(w))){ch=true;return cw[i]}return c});
  if(!ch)return s;const r=[];let a=0;[...out,w.length].forEach(c=>{r.push(w.slice(a,c));a=c});fixed.push(`${w}: ${s.join('-')} → ${r.join('-')}`);return r}
/* VocabMaster 拍數算錯的字（已回報），先在這裡更正 */
const FIX={buses:'bus-es',pinecone:'pine-cone'};
const out={},diff=[];
for(const w of Object.keys(SPLIT).sort()){const s=keepClosed(w,FIX[w]?FIX[w].split('-'):wordSyllables(w));if(s.join('')!==w)continue;out[w]=s.join('-');
  const n=(SYL3[w]?SYL3[w].p.length:SPLIT[w].split('|').length);if(s.length!==n)diff.push(`${w}: 拼字切塊 ${SPLIT[w]}（${n}）／唸音 ${s.join('-')}（${s.length}）`)}
fs.writeFileSync(path.join(R,'src/shared/beats.json'),JSON.stringify(out,null,0)+'\n');
console.log('字數',Object.keys(out).length,'拍數不同',diff.length,'閉音節改回',fixed.length);fixed.forEach(x=>console.log('  改',x));diff.forEach(x=>console.log(' ',x));
