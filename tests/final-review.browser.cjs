// Chromium acceptance: synthetic speech lifecycle, no Firebase or real learner data.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const allowed=new Set(['index.html','shared/style.css','pilot/final-review.html','pilot/final-review.mjs','pilot/long-vowels.css','pilot/advanced.css','pilot/final-review.css','pilot/final-review-data.mjs','pilot/final-cards.mjs','pilot/lesson9.css','pilot/review.css','pilot/points.mjs']);
const server=http.createServer((req,res)=>{const f=new URL(req.url,'http://localhost').pathname.replace(/^\//,'');if(!allowed.has(f))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{
 const {lessons,studyGroups,audioWord,sentenceWords}=await import('../pilot/final-review-data.mjs');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 for(const width of (process.env.WIDTHS||'320,390,1280').split(',').map(Number)){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
 const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.utterance=u;setTimeout(()=>{if(window.failAudio){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),10)},5)}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'index.html');
 const link=n=>p.locator('.lc').filter({has:p.locator('b',{hasText:new RegExp('^'+n+'$')})});
 await p.getByRole('button',{name:/上課投影/}).click({force:true});for(let n=33;n<=40;n++)assert.equal(await link(n).getAttribute('href'),'lessons-17-40.html#n='+n);
 await p.getByRole('button',{name:/學生練習/}).click({force:true});for(let n=33;n<=40;n++)assert.equal(await link(n).getAttribute('href'),'pilot/final-review.html?n='+n);
 for(let n=1;n<=40;n++){const expected=n<=8?'pilot/letters.html?n='+n:n===9?'pilot/lesson9.html':n<=13?'pilot/short-vowels.html?n='+n:n<=16?'pilot/review.html?n='+n:n<=24?'pilot/long-vowels.html?n='+n:n<=32?'pilot/advanced.html?n='+n:'pilot/final-review.html?n='+n;assert.equal(await link(n).getAttribute('href'),expected)}
 await p.getByRole('button',{name:/上課投影/}).click({force:true});for(let n=1;n<=40;n++)assert.equal(await link(n).getAttribute('href'),(n<=16?'lessons-01-16.html':'lessons-17-40.html')+'#n='+n);await p.getByRole('button',{name:/學生練習/}).click({force:true});
 for(const n of (process.env.LESSONS||'33,34,35,36,37,38,39,40').split(',').map(Number)){
  await p.goto(base+'index.html');await p.evaluate(()=>{localStorage.setItem('bhp-passlog','[]');localStorage.setItem('bhp35-n','28')});await link(n).click({force:true});await p.locator('#studyWord').waitFor();
  assert.equal(await p.locator('#teacherOriginal').getAttribute('href'),'../lessons-17-40.html#n='+n);assert.equal(await p.locator('#score').innerText(),'0');
  const groups=studyGroups(n);assert.equal(await p.locator('#studyGroupSelect option').count(),groups.length);
  let count=0;
  for(let g=0;g<groups.length;g++){await p.locator('#studyGroupSelect').selectOption(String(g));assert.deepEqual(await p.locator('#studyWords .chip-word').allTextContents(),groups[g].items.map(x=>x.word));count+=groups[g].items.length}
  await p.locator('#studyGroupSelect').selectOption('0');await p.evaluate(()=>window.scrollTo(0,0));
  const bounds=()=>p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));
  const sb=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#startGame').getBoundingClientRect().bottom,n:document.querySelector('#nextStudy').getBoundingClientRect().bottom}));assert.ok(sb.w<=width&&sb.b<=844&&sb.n<=844,JSON.stringify({n,width,sb}));
  if(width===390)await p.screenshot({path:'/tmp/final-study-'+n+'.png'});
  await p.locator('#studySound button').click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('聽過了'));assert.equal(await p.evaluate(()=>window.utterance.text),audioWord(groups[0].items[0].word));
  if(n===37){const g=groups.findIndex(x=>x.items.some(w=>w.word==='banana'));await p.locator('#studyGroupSelect').selectOption(String(g));await p.locator('#studyWords .study-chip').filter({has:p.getByText('banana',{exact:true})}).click({force:true});const tip=await p.locator('#studyTip').innerText();assert.ok(tip.includes('ba · nan · a')&&tip.includes('ba-na-na')&&tip.includes('第 2 拍'));if(width===390)await p.screenshot({path:'/tmp/final-banana-'+width+'.png'});}
  await p.locator('#studyGroupSelect').selectOption('0');
  await p.evaluate(()=>window.holdAudio=true);await p.locator('#studySound button').click({force:true});await p.waitForTimeout(15);await p.locator('#startGame').click({force:true});await p.evaluate(()=>{window.utterance?.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());
  await p.locator('#skip').click({force:true});assert.equal(await p.locator('#score').innerText(),'0');await p.locator('#journey button').first().click({force:true});
  for(let s=0;s<5;s++)for(let q=0;q<4;q++){
   const item=lessons[n].stations[s].items[q],first=p.locator('[data-answer]').first();
   if(item.cue)assert.equal(await p.locator('.meaning-cue').innerText(),'意思：'+item.cue);
   if(item.audio){
    assert.ok(await first.isDisabled());
    if(q===0&&s===0){
     await p.evaluate(()=>window.failAudio=true);await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));assert.ok(await first.isDisabled());assert.equal(await p.locator('#score').innerText(),'0');
     await p.evaluate(()=>{window.failAudio=false;window.holdAudio=true});await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForTimeout(20);await p.evaluate(()=>window.stale=window.utterance);await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.evaluate(()=>window.stale.onend?.());assert.ok(await first.isDisabled());await p.evaluate(()=>window.holdAudio=false)
    }
    await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);assert.equal(await p.evaluate(()=>window.utterance.text),item.audio);
   }else{assert.ok(await first.isEnabled());assert.equal(await p.getByRole('button',{name:'播放題目',exact:true}).count(),0)}
   const before=await bounds();assert.ok(before.w<=width&&before.b<=844,JSON.stringify({n,width,s,q,before}));
   if(width===390&&q===0)await p.screenshot({path:'/tmp/final-review-'+n+'-'+s+'.png'});
   if(item.kind==='choice'){
    if(q===0){const wrong=p.getByRole('button',{name:item.choices.find(x=>x!==item.answer),exact:true});await wrong.click({force:true});assert.ok(await p.locator('#next').isDisabled())}
    const right=p.getByRole('button',{name:item.answer,exact:true});if(q===0){await right.focus();await p.keyboard.press('Enter')}else await right.click({force:true})
   }else if(item.kind==='chunk'){
    await p.getByRole('button',{name:'確認拼字',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled());
    if(q===0){const wrong=item.choices.find(x=>x!==item.correct);await p.locator('.chunk-bank [data-chunk="'+wrong+'"]').click({force:true});await p.getByRole('button',{name:'確認拼字',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled())}
    await p.locator('.chunk-bank [data-chunk="'+item.correct+'"]').click({force:true});await p.getByRole('button',{name:'確認拼字',exact:true}).click({force:true})
   }else if(item.kind==='split'){
    await p.getByRole('button',{name:'確認分塊',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled());
    if(q===0){const wrong=[...Array(item.word.length-1)].map((_,i)=>i+1).find(i=>!item.correctCuts.includes(i));await p.locator('.split-seam[data-cut="'+wrong+'"]').click({force:true});if(item.correctCuts.length>1)await p.locator('.split-seam[data-cut="'+item.correctCuts[0]+'"]').click({force:true});await p.getByRole('button',{name:'確認分塊',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled());await p.getByRole('button',{name:'重選',exact:true}).click({force:true})}
    for(const cut of item.correctCuts)await p.locator('.split-seam[data-cut="'+cut+'"]').click({force:true});
    assert.equal(await p.locator('.split-preview').textContent(),item.answer.replaceAll('|','｜'));
    await p.getByRole('button',{name:'確認分塊',exact:true}).click({force:true})
   }else if(item.kind==='dictation'){
    const input=p.getByRole('textbox',{name:'輸入聽到的完整單字'});
    if(q===0){await input.fill('wrong');await input.press('Enter');assert.ok(await p.locator('#next').isDisabled());await p.getByRole('button',{name:'清空',exact:true}).click({force:true});await p.getByRole('button',{name:'顯示字母鍵盤',exact:true}).click({force:true});const open=await bounds();assert.ok(open.w<=width&&open.b<=844,JSON.stringify({n,width,s,q,open}));for(const letter of item.answer.toLowerCase())await p.locator('.dict-keys button').filter({hasText:new RegExp('^'+letter+'$')}).click({force:true});assert.equal(await input.inputValue(),item.answer.toLowerCase());await p.getByRole('button',{name:'確認單字',exact:true}).click({force:true})}
    else{await input.fill(item.answer);await input.press('Enter')}
   }else throw Error('Unknown exercise type '+item.kind);
   assert.ok(await p.locator('#next').isEnabled(),JSON.stringify({n,s,q,item}));const after=await bounds();assert.ok(after.w<=width&&after.b<=844,JSON.stringify({n,width,s,q,after}));await p.locator('#next').click({force:true});
  }
  assert.equal(await p.locator('#score').innerText(),'20');assert.ok((await p.locator('#challenge').innerText()).includes('不是老師的過關測驗'));if(n===40){const out=await p.locator('#challenge').innerText();assert.ok(out.includes('45/50')&&out.includes('24/30')&&out.includes('8/10'))}
  await p.reload();assert.equal(await p.locator('#score').innerText(),'20');await p.locator('#startGame').click({force:true});await p.locator('#skip').click({force:true});assert.equal(await p.locator('#score').innerText(),'20');await p.locator('#reviewWords').click({force:true});assert.ok(await p.locator('#wordStudy').isVisible());
  assert.deepEqual(await p.evaluate(()=>['bhp-passlog','bhp35-n'].map(k=>localStorage.getItem(k))),['[]','28']);assert.deepEqual(errors,[]);console.log('PASS',width,'L'+n,count+' study items; 20 tasks; audio, retries, chunk, cap, reload')
 }
 await browser.close()
 }
 server.close()
})().catch(e=>{console.error(e);server.close();process.exit(1)});
