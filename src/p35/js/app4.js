/* ========== 過關測驗（runTest 在 shared/test.js） ========== */
const trPool=ns=>[...new Set(ns.flatMap(n=>LBY[n].trans))];
const longW=ws=>ws.filter(w=>SYL3[w]);
const sylAns=w=>{const s=SYL3[w];return `<span class="en">${sp(w).split('|').map((p,k)=>k===s.s?`<u>${esc(p)}</u>`:esc(p)).join(' · ')}</span><div class="muted" style="font-size:.6em">${sameCut(w)?s.t.map(esc).join('、')+'　':''}底線是重音${sameCut(w)?'':`；拼讀規則的切法 ${esc(spW(w).replace(/\|/g,' | '))} 也算對`}</div>`};
const sylPart=(pool,max,need)=>({label:'拆音節',type:'mark',max,need,hint:'學生說出怎麼切、哪一節重讀，再唸出來',gen:()=>shuf(pool).slice(0,max),show:w=>esc(w),answer:sylAns,sayOf:w=>w});
function blockTest(st,title,msg,ws,trs,extra){
  runTest(st,{title,passMsg:msg,parts:[
   {label:'看字唸',type:'mark',max:10,need:8,hint:'3 秒內唸對才打勾',gen:()=>shuf(ws).slice(0,10),show:w=>esc(w),answer:w=>esc(ZH[w]||''),sayOf:w=>w},
   {label:'聽寫',type:'dict',max:10,need:7,hint:'學生寫在紙上。逐題按「唸」，寫完後公布答案，再填答對個數。',gen:()=>shuf(ws.filter(w=>!HOMO[w])).slice(0,10)},
   {label:'新字遷移',type:'mark',max:5,need:3,hint:'從沒上過的字，3 秒內唸對才打勾',gen:()=>shuf(trs).slice(0,5),show:w=>esc(w),answer:w=>esc(spDot(w)),sayOf:w=>w},
   {label:'看英文說中文',type:'mark',max:20,need:16,hint:'學生說出中文意思，意思對就算對',gen:()=>shuf(ws.filter(w=>ZH[w])).slice(0,20),show:w=>esc(w),answer:w=>esc(ZH[w])},
   ...(extra||[])]});
}
function actTest3(st,L){blockTest(st,'第 3 段過關','四項都過，可以進第 4 段',taughtTo(23),trPool([17,18,19,20,21,22,23]))}
function actTest4(st,L){const ws=reviewWords(L);blockTest(st,'第 4 段過關','五項都過，可以進第 5 段',ws,trPool([25,26,27,28,29,30,31,32]),[sylPart(longW(ws),5,4)])}
function actTest5(st,L){
  const long=longW(taughtTo(37).filter(w=>LESSON[w]>=32));
  runTest(st,{title:'期末過關',passMsg:'三項都過，完成 40 堂自然拼讀',parts:[
   {label:'看字唸並說中文',type:'dual',max:50,need:45,hint:'先看學生唸對沒有，再看中文意思對不對；兩個都對的題數要 45 題以上',gen:()=>shuf(ALLW).slice(0,50),show:w=>esc(w),answer:w=>esc(ZH[w]||''),sayOf:w=>w},
   {label:'長字聽寫',type:'dict',max:30,need:24,hint:'前 20 個是教過的長字，後 10 個是沒教過的雙音節字。先拍手數拍（聽音拍節），再一節一節寫。逐題按「唸」，寫完後公布答案，再填答對個數。',gen:()=>[...shuf(long.filter(w=>!HOMO[w])).slice(0,20),...shuf(UNL).slice(0,10)]},
   sylPart([...long,...UNL],10,8)]});
}
