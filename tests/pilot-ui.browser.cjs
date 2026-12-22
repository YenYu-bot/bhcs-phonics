// Optional Chromium acceptance: install playwright-core; set CHROME_PATH to its Chromium executable. Synthetic speech and demo only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../pilot');
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const f=path.basename(u.pathname);if(!['lesson9.html','lesson9.css','lesson9.mjs','points.mjs','cloud.mjs','short-vowels-data.mjs'].includes(f)){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port+'/';const launch=()=>chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
for(const width of [320,390,1280]){
 const browser=await launch();const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.addInitScript(()=>{localStorage.setItem('bhp-demo-lesson9-points-v1',JSON.stringify({L09:['listen','blend','swap','spell','check']}));Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.lastSpoken=u;setTimeout(()=>{if(window.audioFail){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),20)},15)}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(base+'pilot/lesson9.html');
 assert.ok(await p.locator('#wordStudy').isVisible());assert.ok(await p.locator('#learner').isHidden());
 assert.equal(await p.locator('#studyWords button').count(),8);
 assert.equal(await p.locator('#studyWord').innerText(),'cat');
 assert.match(await p.locator('#studyMeaning').innerText(),/貓/);
 assert.equal(await p.locator('#score').innerText(),'0');
 const allWords=[];
 for(const [j,n] of [[0,8],[1,6],[2,20]]){
   await p.locator('#studySets button').nth(j).click();
   assert.equal(await p.locator('#studyWords button').count(),n);
   allWords.push(...await p.locator('#studyWords .chip-word').allTextContents());
 }
 assert.equal(new Set(allWords).size,34);
 const formal=fs.readFileSync(path.join(root,'../src/p12/data.js'),'utf8').match(/\{n:9,b:2,t:'短 a',acts:A2,\s*fam:(\[[^\n]+\]),/);
 assert.ok(formal,'formal lesson-9 family source found');
 const formalWords=JSON.parse(formal[1].replace(/'/g,'"')).flatMap(([,members])=>members);
 assert.deepEqual(allWords.slice().sort(),formalWords.slice().sort());
 for(const w of ['dam','tab','cab','lad'])assert.ok(!allWords.includes(w));
 await p.locator('#studySets button').nth(0).click();
 await p.locator('#studyWords button').nth(1).click();
 assert.equal(await p.locator('#studyWord').innerText(),'hat');
 await p.locator('#studySound button').click();await p.waitForFunction(()=>document.querySelector('#studyAudioStatus').textContent.includes('聽過'));
 assert.equal(await p.evaluate(()=>window.lastSpoken.text),'hat');
 await p.locator('#nextStudy').click();assert.equal(await p.locator('#studyWord').innerText(),'man');
 await p.evaluate(()=>window.audioFail=true);await p.locator('#studySound button').click();await p.waitForFunction(()=>document.querySelector('#studyAudioStatus').textContent.includes('沒播出來'));await p.evaluate(()=>window.audioFail=false);await p.locator('#studySound button').click();await p.waitForFunction(()=>document.querySelector('#studyAudioStatus').textContent.includes('聽過'));
 assert.equal(await p.locator('#score').innerText(),'0');
 await p.evaluate(()=>window.scrollTo(0,0));
 const prepBounds=await p.evaluate(()=>({start:document.querySelector('#startGame').getBoundingClientRect().bottom,next:document.querySelector('#nextStudy').getBoundingClientRect().bottom,width:document.documentElement.scrollWidth}));console.log(width,'practice',prepBounds);assert.ok(prepBounds.start>0&&prepBounds.start<844&&prepBounds.next<844&&prepBounds.width<=width);
 await p.screenshot({path:'/tmp/phonics-prep-'+width+'.png',fullPage:true});
 await p.evaluate(()=>window.holdAudio=true);await p.locator('#studySound button').click();await p.waitForTimeout(40);
 await p.locator('#startGame').click();await p.evaluate(()=>{window.lastSpoken.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());
 const metrics=await p.evaluate(()=>({stage:Math.round(document.querySelector('#challenge').getBoundingClientRect().top),actions:Math.round(document.querySelector('.actions').getBoundingClientRect().bottom),width:document.documentElement.scrollWidth}));console.log(width,'stage',metrics);assert.ok(metrics.stage<380);assert.ok(metrics.actions<=844);assert.ok(metrics.width<=width);
 assert.equal(await p.locator('.mission').count(),5);assert.ok(await p.locator('[data-answer]').first().isDisabled());
 await p.evaluate(()=>window.holdAudio=true);await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForTimeout(40);await p.locator('.mission').nth(1).click();await p.evaluate(()=>{window.lastSpoken.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());await p.locator('.mission').nth(0).click();
 await p.evaluate(()=>window.audioFail=true);await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForTimeout(100);assert.ok(await p.locator('[data-answer]').first().isDisabled());await p.locator('#skip').click();assert.equal(await p.locator('#score').innerText(),'0');await p.evaluate(()=>window.audioFail=false);await p.locator('.mission').nth(0).click();assert.equal(await p.locator('#questionCount').innerText(),'1 / 4 題');
 await p.locator('#reviewWords').click();assert.ok(await p.locator('#wordStudy').isVisible());assert.equal(await p.locator('#studyWord').innerText(),'man');assert.equal(await p.locator('#score').innerText(),'0');
 await p.locator('#startGame').click();assert.equal(await p.locator('#questionCount').innerText(),'1 / 4 題');assert.ok(await p.locator('[data-answer]').first().isDisabled());
 const qs=[['cat','fan','map','bag'],['hat','man','dad','ham'],['cap','map','mat','man'],['cat','man','map','bag'],['dam','tab','cab','lad']];
 const from=['cat','cap','map','mat'];
 for(let step=0;step<5;step++)for(let i=0;i<4;i++){const w=qs[step][i];
   assert.ok(await p.locator('[data-answer]').first().isDisabled());
   const bounds=await p.evaluate(()=>({bottom:document.querySelector('.actions').getBoundingClientRect().bottom,width:document.documentElement.scrollWidth}));
   assert.ok(bounds.width<=width,JSON.stringify({step,i,bounds}));
   assert.ok(bounds.bottom<=844,JSON.stringify({step,i,bounds}));
   if(step===2){
     assert.equal((await p.locator('.train-car').allTextContents()).join(''),from[i]);
     assert.equal(await p.locator('.answers').count(),0);
     assert.ok(!((await p.locator('#challenge').innerText()).includes(w)),'destination must not be visible before listening');
   }
   if(step===4){
     assert.equal(await p.locator('.answers,.letter-bank').count(),0);
     assert.equal(await p.locator('.spell input').inputValue(),'');
     assert.ok(!(await p.locator('#challenge').innerText()).includes(w));
     assert.ok(await p.getByRole('img',{name:'尚未解鎖的救援寶箱'}).isVisible());
   }
   await p.getByRole('button',{name:'播放題目',exact:true}).click();
   await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);
   assert.equal(await p.evaluate(()=>window.lastSpoken.text),step===2?from[i]+'. '+w+'.':w);
   if(step===1){
     assert.equal(await p.locator('.letter-bank button').count(),12);
     for(const l of w)await p.locator('.letter-bank button').filter({hasText:new RegExp('^'+l+'$')}).click();
     await p.getByRole('button',{name:'讓列車出發'}).click();
   }else if(step===2){
     const diff=[...w].findIndex((c,k)=>c!==from[i][k]);
     if(i===0){
       // Wrong change must not reveal the target or earn a badge.
       await p.locator('.train-car').nth(0).click();
       await p.locator('.letter-bank button').filter({hasText:/^b$/}).click();
       await p.getByRole('button',{name:'讓列車出發'}).click();
       assert.ok(await p.locator('#guide').evaluate(e=>e.classList.contains('retry')));
       assert.equal(await p.locator('#score').innerText(),'8');
       assert.equal(await p.locator('#next').isDisabled(),true);
     }
     await p.locator('.train-car').nth(diff).click();
     await p.locator('.letter-bank button').filter({hasText:new RegExp('^'+w[diff]+'$')}).click();
     await p.getByRole('button',{name:'讓列車出發'}).click();
   }else if(step===3||step===4){
     if(step===4&&i===0){
       await p.locator('.spell input').fill('dad');
       await p.getByRole('button',{name:'解鎖寶箱'}).click();
       assert.ok(await p.locator('#guide').evaluate(e=>e.classList.contains('retry')));
       assert.ok(await p.getByRole('img',{name:'尚未解鎖的救援寶箱'}).isVisible());
       assert.equal(await p.locator('#score').innerText(),'16');
     }
     await p.locator('.spell input').fill(w);
     await p.getByRole('button',{name:step===4?'解鎖寶箱':'核對',exact:true}).click();
     if(step===4){assert.ok(await p.locator('.rescued').isVisible());assert.ok((await p.locator('.rescue-caption').innerText()).includes(w))}
   }else{
     const button=p.locator('.answers button').filter({hasText:new RegExp('^'+w+'$')});
     if(i===0){await p.locator('.answers button').filter({hasText:/^hat$/}).click();assert.ok(await p.locator('#guide').evaluate(e=>e.classList.contains('retry')));assert.equal(await p.locator('#score').innerText(),'0')}
     await button.click();
   }
   if(step===1||step===2)assert.ok(await p.locator('.train-track.departed').isVisible());
   assert.ok(await p.locator('#guide').evaluate(e=>e.classList.contains('success')));
   assert.equal(await p.locator('#next').isDisabled(),false);

   await p.locator('#next').click();
   if(i===3)assert.equal(await p.locator('#score').innerText(),String((step+1)*4));
 }
 assert.equal(await p.locator('.summary-badges .collected').count(),5);assert.match(await p.locator('.first-check').innerText(),/3 \/ 4 題/);assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('bhp-demo-lesson9-points-v1')).L09.length),5);
 await p.getByRole('button',{name:'再練一次'}).click();await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);await p.locator('.answers button').filter({hasText:/^cat$/}).click();assert.equal(await p.locator('#score').innerText(),'20');
 await p.locator('#teacher').click();assert.ok(await p.locator('#intro').isHidden());assert.equal(await p.locator('#teachNav button').count(),6);await p.locator('#teachNav button').nth(2).click();assert.ok((await p.locator('#slide .word').innerText()).includes('man'));await p.locator('#student').click();await p.reload();assert.equal(await p.locator('#score').innerText(),'20');assert.ok(await p.locator('#wordStudy').isVisible());assert.deepEqual(err,[]);console.log(width,'PASS: word preparation, audio guard, delayed source/destination, train and swap, independent rescue and retries, cap, teacher and reload');await browser.close()
}
server.close()
})().catch(e=>{console.error(e);server.close();process.exit(1)})
