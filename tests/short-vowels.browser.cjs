// Optional real browser acceptance: NODE_PATH with playwright-core; CHROME_PATH for Chromium.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const allowed=new Set(['index.html','shared/style.css','pilot/lesson9.html','pilot/short-vowels.html','pilot/lesson9.mjs','pilot/lesson9.css','pilot/short-vowels-data.mjs','pilot/points.mjs','pilot/cloud.mjs']);
const server=http.createServer((req,res)=>{const f=new URL(req.url,'http://localhost').pathname.replace(/^\//,'');if(!allowed.has(f))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{
 const {SHORT_VOWELS}=await import('../pilot/short-vowels-data.mjs');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port+'/';
 for(const width of [320,390,1280]){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
  const ctx=await browser.newContext({viewport:{width,height:844}});
  await ctx.addInitScript(()=>{if(!localStorage.getItem('bhp-demo-lesson9-points-v3'))localStorage.setItem('bhp-demo-lesson9-points-v3',JSON.stringify({L09:['listen']}));Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.lastSpoken=u;setTimeout(()=>{if(window.audioFail){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),20)},10)}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
  await p.goto(base+'index.html');await p.getByRole('button',{name:/上課投影/}).click();
  const link=n=>p.locator('.lc').filter({has:p.locator('b',{hasText:new RegExp('^'+n+'$')})});
  for(let n=9;n<=13;n++)assert.equal(await link(n).getAttribute('href'),'lessons-01-16.html#n='+n);
  await p.getByRole('button',{name:/學生練習/}).click();
  assert.equal(await link(9).getAttribute('href'),'pilot/lesson9.html');assert.equal(await link(14).getAttribute('href'),'lessons-01-16.html#n=14');
  for(let n=10;n<=13;n++){
   const cfg=SHORT_VOWELS[n];
   await p.goto(base+'index.html');assert.equal(await link(n).getAttribute('href'),'pilot/short-vowels.html?n='+n);
   await link(n).click();await p.locator('#studyWord').waitFor({state:'visible'});
   assert.ok(await p.locator('#wordStudy').isVisible());assert.equal(await p.locator('#brandLesson').innerText(),'第 '+n+' 堂・短 '+cfg.vowel);
   assert.equal(await p.locator('#studyWord').innerText(),cfg.coreStudy[0]);assert.equal(await p.locator('#score').innerText(),'0');
   const listed=[];for(let k=0;k<3;k++){await p.locator('#studySets button').nth(k).click();listed.push(...await p.locator('#studyWords .chip-word').allTextContents())}
   assert.deepEqual(listed.slice().sort(),cfg.studyFamilies.map(x=>x.word).sort());
   await p.locator('#studySets button').first().click();
   assert.ok(await p.locator('#contrastBox').isVisible());
   // Model audio neither changes score nor unlocks a subsequent question.
   await p.locator('#contrastPairs button').first().click();await p.waitForFunction(()=>document.querySelector('#contrastStatus').textContent.includes('聽過'));
   await p.locator('#studySound button').click();await p.waitForFunction(()=>document.querySelector('#studyAudioStatus').textContent.includes('聽過'));
   await p.evaluate(()=>window.scrollTo(0,0));const metrics=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#startGame').getBoundingClientRect().bottom,n:document.querySelector('#nextStudy').getBoundingClientRect().bottom}));
   assert.ok(metrics.w<=width&&metrics.b<=844&&metrics.n<=844,JSON.stringify({n,width,metrics}));
   if(width===390)await p.screenshot({path:'/tmp/pilot-short-'+n+'-390.png',fullPage:true});
   await p.evaluate(()=>window.holdAudio=true);await p.locator('#studySound button').click();await p.waitForTimeout(40);
   await p.locator('#startGame').click();await p.evaluate(()=>{window.lastSpoken.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());
   for(let step=0;step<5;step++)for(let q=0;q<4;q++){
    const item=cfg.words[step][q];
    assert.ok(await p.locator('[data-answer]').first().isDisabled());
    const bounds=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));
    assert.ok(bounds.w<=width&&bounds.b<=844,JSON.stringify({n,width,step,q,bounds}));
    if(step===0){for(const b of await p.locator('.answers button').all())assert.equal(await b.locator('.phon-vowel').count(),1)}
    if(step===2){assert.equal((await p.locator('.train-car').allTextContents()).join(''),item.from);assert.ok(!(await p.locator('#challenge').innerText()).includes(item.word))}
    if(step===4){assert.ok(!(await p.locator('#challenge').innerText()).includes(item.word));assert.equal(await p.locator('.spell input').inputValue(),'')}
    await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);
    assert.equal(await p.evaluate(()=>window.lastSpoken.text),item.from?item.from+'. '+item.word+'.':item.word);
    if(step===0){
      if(q===0){const w=item.choices.find(x=>x!==item.word);await p.locator('.answers button').filter({hasText:new RegExp('^'+w+'$')}).click();assert.ok(await p.locator('#next').isDisabled());assert.equal(await p.locator('#score').innerText(),'0')}
      await p.locator('.answers button').filter({hasText:new RegExp('^'+item.word+'$')}).click();
    }else if(step===1){
      for(const c of item.word)await p.locator('.letter-bank button').filter({hasText:new RegExp('^'+c+'$')}).click();
      await p.getByRole('button',{name:'讓列車出發'}).click();
    }else if(step===2){
      const i=[...item.word].findIndex((c,k)=>c!==item.from[k]);await p.locator('.train-car').nth(i).click();await p.locator('.letter-bank button').filter({hasText:new RegExp('^'+item.word[i]+'$')}).click();await p.getByRole('button',{name:'讓列車出發'}).click();
    }else{await p.locator('.spell input').fill(item.word);await p.getByRole('button',{name:step===4?'解鎖寶箱':'核對',exact:true}).click();if(step===4)assert.ok((await p.locator('.rescue-caption').innerText()).includes(item.meaning))}
    assert.ok(await p.locator('#next').isEnabled());await p.locator('#next').click();
   }
   assert.equal(await p.locator('#score').innerText(),'20');assert.equal(await p.locator('.summary-badges .collected').count(),5);
   await p.reload();assert.equal(await p.locator('#score').innerText(),'20');assert.ok(await p.locator('#wordStudy').isVisible());
   await p.locator('#teacher').click();assert.equal(await p.locator('#teacherOriginal').getAttribute('href'),'../lessons-01-16.html#n='+n);assert.equal(await p.locator('#teachNav button').count(),6);
   assert.deepEqual(err,[]);console.log('PASS',width,'L'+n,'word list, contrast audio, all 20 prompts, cap, reload, teacher link');
  }
  await p.goto(base+'pilot/lesson9.html');assert.equal(await p.locator('#score').innerText(),'4');
  await browser.close();
 }
 server.close();
})().catch(e=>{console.error(e);server.close();process.exit(1)});
