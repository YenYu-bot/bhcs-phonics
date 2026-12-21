/* Run against build.py --inline; synthetic records only. */
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const key='bhp-passlog', old={id:'a',name:'測試甲',n:8,d:'2026-12-01',t:1}, other={...old,id:'b',name:'測試乙'};
const initial=JSON.stringify([old,other]);
function open(file,hash='',raw=initial){
  const w=new JSDOM(readFileSync(path.join(__dirname,'../build',file),'utf8'),{
    runScripts:'dangerously',url:'https://records.test/'+file+hash,beforeParse(win){
      if(raw!==null)win.localStorage.setItem(key,raw);
      const p=win.Storage.prototype, get=p.getItem,set=p.setItem;
      win.raw=()=>get.call(win.localStorage,key);
      p.getItem=function(k){if(k===key&&win.failRead)throw Error('read denied');return get.call(this,k)};
      p.setItem=function(k,v){if(k===key&&win.failWrite)throw Error('write denied');return set.call(this,k,v)};
      win.Audio=function(){this.play=()=>Promise.resolve()};
      win.SpeechSynthesisUtterance=function(t){this.text=t};
      win.speechSynthesis={getVoices:()=>[],cancel(){},speak(){}};
      win.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>({width:1})});
      win.confirm=()=>true;
    }
  }).window;
  const q=s=>w.document.querySelector(s), click=s=>q(s).click(), toast=()=>q('#toast').textContent;
  return {w,q,click,toast};
}
const wait=()=>new Promise(r=>setTimeout(r,20));
async function importFile({w,q},payload,reject=false){
  const el=q('#xFile');
  Object.defineProperty(el,'files',{configurable:true,value:[{text:()=>reject?Promise.reject(Error('unreadable')):Promise.resolve(payload)}]});
  el.dispatchEvent(new w.Event('change'));await wait();
}
(async()=>{
  let view=open('records.html');let {w,q,click,toast}=view;
  assert.match(q('#count').textContent,/共 2 筆/);
  const c={...old,id:'c',name:'測試丙',parts:[{l:'看字唸',v:null,m:10,need:8}],g:{read:null},missR:[]};
  const backup=JSON.stringify({app:'bhcs-phonics-passlog',v:1,records:[c]});
  w.failRead=true;await importFile(view,backup);
  assert.equal(w.raw(),initial);assert.match(toast(),/讀不到現有/);assert(q('#empty').classList.contains('hide'));
  w.failRead=false;w.failWrite=true;await importFile(view,backup);
  assert.equal(w.raw(),initial);assert.match(toast(),/沒有存成功/);
  click('[data-del="a"]');assert.equal(w.raw(),initial);assert.match(toast(),/沒有存成功/);
  click('#xClear');assert.equal(w.raw(),initial);assert.match(toast(),/沒有存成功/);
  w.failWrite=false;
  for(const bad of [{parts:'bad'},{parts:[null]},{missR:'bad'},{d:99},{g:{read:['bad',1]}}]){
    await importFile(view,JSON.stringify([c,{...c,id:'bad',...bad}]));
    assert.equal(w.raw(),initial);assert.match(toast(),/沒有匯入任何/);
  }
  await importFile(view,JSON.stringify({app:'bhcs-phonics-passlog',v:2,records:[c]}));
  assert.equal(w.raw(),initial);assert.match(toast(),/沒有匯入任何/);
  await importFile(view,backup,true);assert.match(toast(),/讀取失敗/);
  await importFile(view,backup);assert.match(toast(),/新增 1 筆/);
  await importFile(view,JSON.stringify([{...c,t:2}]));assert.match(toast(),/更新 1 筆/);
  assert.deepEqual(JSON.parse(w.raw()).map(r=>r.id),['a','b','c']);
  w.confirm=()=>{w.localStorage.setItem(key,JSON.stringify([old]));return true};
  click('#xClear');assert.match(toast(),/已在別處更新/);assert.deepEqual(JSON.parse(w.raw()),[old]);
  w.confirm=()=>true;click('#xClear');assert.match(toast(),/已全部清除/);
  w.close();
  view=open('records.html','','{invalid');({w,q,click,toast}=view);
  assert.match(q('#count').textContent,/格式異常/);await importFile(view,backup);
  assert.equal(w.raw(),'{invalid');assert.match(toast(),/保留原始資料/);w.close();
  view=open('records.html','',null);({w,q,toast}=view);
  assert(!q('#empty').classList.contains('hide'));await importFile(view,backup);
  assert.equal(JSON.parse(w.raw()).length,1);w.close();
  for(const [file,num] of [['lessons-01-16.html',8],['lessons-17-40.html',24]]){
    ({w,q,click,toast}=open(file,'#n='+num));await wait();
    click('#acts [data-a^="test"]');q('#tName').value='新測試';
    click('#tParts [data-p="sum"]');w.failRead=true;click('#tSave');
    assert.equal(w.raw(),initial);assert.match(toast(),/讀不到現有/);
    w.failRead=false;w.failWrite=true;click('#tSave');
    assert.equal(w.raw(),initial);assert.match(toast(),/沒有存成功/);
    w.failWrite=false;click('#tSave');assert.match(toast(),/已存：新測試/);
    const rows=JSON.parse(w.raw());assert.equal(rows.length,3);assert.equal(rows[2].n,num);
    click('#tSave');assert.equal(JSON.parse(w.raw()).length,3);w.close();
  }
  console.log('PASS: record protection, legacy import, and both teacher lesson ranges');
})().catch(e=>{console.error(e);process.exit(1)});
