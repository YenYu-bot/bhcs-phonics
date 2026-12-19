/* ========== 過關測驗（runTest 在 shared/test.js） ========== */
function actTest1(st){
  runTest(st,{title:'第 1 段過關',passMsg:'四項都過，可以進第 2 段',parts:[
   {label:'大小寫配對',type:'mark',max:26,need:24,hint:'看大寫，學生說出或寫出小寫',gen:()=>shuf(LET.map(x=>x.l)),show:l=>l.toUpperCase(),answer:l=>`<span class="en">${l}</span>`,word:l=>l.toUpperCase()},
   {label:'看字母說音',type:'mark',max:26,need:22,hint:'看小寫，學生說出字母音（不是字母名）',gen:()=>shuf(LET.map(x=>x.l)),show:l=>l,answer:l=>`/${esc(SND[l])}/　${esc(B1W[l][0][0])}`},
   {label:'聽字找開頭字母',type:'mark',max:10,need:8,hint:'按「唸」，學生說出或指出開頭字母',gen:()=>shuf(LET.filter(x=>x.l!=='x')).slice(0,10).map(x=>pick(x.words)[0]),show:()=>'🔊',auto:true,sayOf:w=>w.replace('-',' '),answer:w=>`<span class="en">${hlInit(w,w[0])}</span> ${picHTML(PIC[w])}`,word:w=>w},
   {label:'默寫 a～z',type:'num',max:26,need:24,hint:'全班在紙上依序默寫 a 到 z 的小寫，老師改完填答對個數。',gen:()=>[]}
  ]});
}
function actTest2(st){
  runTest(st,{title:'第 2 段過關',passMsg:'四項都過，可以進第 3 段',parts:[
   {label:'看字唸',type:'mark',max:10,need:8,hint:'3 秒內唸對才打勾',gen:()=>shuf(REVIEW2).slice(0,10),show:w=>esc(w),answer:w=>esc(ZH[w]||''),sayOf:w=>w},
   {label:'聽寫',type:'dict',max:10,need:7,hint:'學生寫在紙上。逐題按「唸」，寫完後公布答案，再填答對個數。',gen:()=>shuf(REVIEW2).slice(0,10)},
   {label:'新字遷移',type:'mark',max:5,need:3,hint:'從沒上過的字，3 秒內唸對才打勾',gen:()=>shuf(POOL_TEST).slice(0,5),show:w=>esc(w),sayOf:w=>w},
   {label:'看英文說中文',type:'mark',max:20,need:16,hint:'學生說出中文意思，意思對就算對',gen:()=>shuf(REVIEW2.filter(w=>ZH[w])).slice(0,20),show:w=>esc(w),answer:w=>esc(ZH[w])}
  ]});
}
