import {curriculum,words} from './long-vowel-cards.mjs?v=1';
export {curriculum,words};
const w=x=>{if(!words[x])throw new Error('Missing curriculum word '+x);return words[x]};
export const sentenceWords=s=>s.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[];
const audioWord=x=>({read:'I can read to Mom.',row:'Mike can row the boat.',use:'Use the tube.'}[x]||x);
const homophones=(a,b)=>a!==b&&((w(a).ipa&&w(a).ipa===w(b).ipa)||w(a).homo.includes(b)||w(b).homo.includes(a));
export {homophones,audioWord};
const transferMeanings={jade:'玉石',daze:'使茫然',haze:'薄霧',wipe:'擦拭',cope:'應付',tote:'手提',lode:'礦脈',yoke:'牛軛',lice:'蝨子（複數）',vice:'惡習',mace:'權杖',sage:'鼠尾草',vain:'徒勞的',wail:'哀號',raid:'突襲',bail:'保釋',reek:'發臭',wean:'使斷奶',peat:'泥炭',teal:'藍綠色',roam:'漫遊',foal:'小馬',loam:'壤土',hoax:'騙局',halo:'光環',silo:'筒倉',polo:'馬球',tofu:'豆腐'};
function listen(answer,choices,explanation='',transfer=false){
 if(!choices.includes(answer)||new Set(choices).size!==choices.length)throw Error('Invalid choices: '+answer);
 for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++)if(homophones(choices[i],choices[j]))throw Error('Ambiguous audio options: '+choices[i]+'/'+choices[j]);
 return {kind:'choice',answer,choices,audio:audioWord(answer),audioOnly:true,instruction:transfer?'聽新字，選出正確拼法':audioWord(answer)!==answer?'聽例句，找出其中的單字':'聽完整單字，選出你聽到的字',explanation:explanation||(transfer?answer+'：'+(transferMeanings[answer]||w(answer).meaning)+'。試著自己唸。':answer+(w(answer).meaning?'：'+w(answer).meaning:'，試著用本堂規則自己唸。'))};
}
function concept(word,answer,choices,instruction,explanation){
 return {kind:'choice',word,context:word,answer,choices,instruction,explanation};
}
function chunk(answer,prefix,suffix,choices,correct,explanation){
 if(prefix+correct+suffix!==answer||!choices.includes(correct))throw Error('Invalid chunk '+answer);
 return {kind:'chunk',answer,prefix,suffix,choices,correct,audio:audioWord(answer),cue:w(answer).meaning,instruction:'聽字和意思，裝上正確拼字塊',explanation};
}
function spell(answer,explanation=''){
 const meaning=w(answer).meaning;if(!meaning)throw Error('Spelling needs a meaning cue '+answer);
 return {kind:'build',answer,audio:audioWord(answer),cue:meaning,instruction:'聽字＋看意思，用字母拼出來',explanation:explanation||answer+'：'+meaning};
}
function sentence(text){
 return {kind:'sentence',answer:text,audio:text,instruction:'聽整句，排列詞卡',explanation:'再跟著唸一次：'+text};
}
function fill(text,answer,choices,explanation){
 if(!sentenceWords(text).includes(answer)||choices.some(x=>x!==answer&&sentenceWords(text).includes(x)))throw Error('Invalid sentence blank '+text);
 for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++)if(homophones(choices[i],choices[j]))throw Error('Ambiguous transfer words');
 return {kind:'choice',answer,choices,audio:text,context:text.replace(new RegExp('\\b'+answer+'\\b','i'),'____'),instruction:'聽新句，選出缺少的字',explanation};
}
const eOps=['','e'],aiOps=['ai','ay','a','e'],eeOps=['ee','ea','e','a'],mixedOps=['oa','ow','ie','igh','o','i'];
const p=(a,b,c,d)=>[a,b,c,d];
const grammar={
 17:{focus:'比較短母音和字尾 e 的長母音；e 自己不發音。',tip:'a_e、i_e：字尾 e 不發音；前面的 a、i 通常唸字母名。',listen:[listen('cape',p('cap','cape','kit','kite')),listen('kite',p('kit','kite','hat','hate')),listen('pin',p('pin','pine','mad','made')),listen('ride',p('rid','ride','dim','dime'))],
 rules:[concept('cap','短 a',['短 a','長 a'],'a 發哪個音？','cap 的 a 是短母音 /æ/。'),concept('cape','長 a',['短 a','長 a'],'a 發哪個音？','cape 的 e 不發音，a 發 /eɪ/。'),concept('bit','短 i',['短 i','長 i'],'i 發哪個音？','bit 的 i 發 /ɪ/。'),concept('bite','長 i',['短 i','長 i'],'i 發哪個音？','bite 的 e 不發音，i 發 /aɪ/。')],
 chunks:[chunk('cape','cap','',eOps,'e','cap 加 e 變成 cape，母音也改變。'),chunk('kite','kit','',eOps,'e','kit 加 e 變成 kite。'),chunk('rid','rid','',eOps,'','rid 不加 e，i 是短音。'),chunk('hate','hat','',eOps,'e','hat 加 e 變成 hate。')],spell:['cake','bike','name','five']},
 18:{focus:'長 o、長 u 的兩種常見音，認識罕見的 e_e。',tip:'字尾 e 不發音；u_e 在美式英語常有 /juː/ 或 /uː/。e_e 較少見。',listen:[listen('hope',p('hop','hope','cut','cute')),listen('cute',p('cut','cute','tub','tube')),listen('tube',p('tub','tube','rod','rode')),listen('note',p('not','note','cub','cube'))],
 rules:[concept('hop','短 o',['短 o','長 o'],'o 發哪個音？','hop 是短 o。'),concept('hope','長 o',['短 o','長 o'],'o 發哪個音？','hope 的 o 發 /oʊ/。'),concept('cute','像 mule（/juː/）',['像 mule（/juː/）','像 tube（/uː/）'],'美式英語中 u 的音？','cute 的 u 含 /j/，發 /juː/。'),concept('rule','像 tube（/uː/）',['像 mule（/juː/）','像 tube（/uː/）'],'美式英語中 u 的音？','rule 的 u 發 /uː/，沒有 /j/。')],
 chunks:[chunk('hope','hop','',eOps,'e','hop 加 e 變成 hope。'),chunk('cute','cut','',eOps,'e','cut 加 e 變成 cute。'),chunk('tube','tub','',eOps,'e','tub 加 e 變成 tube。'),chunk('not','not','',eOps,'','not 不加 e。')],spell:['home','eve','cube','rule']},
 19:{focus:'c、g 在 e、i、y 前常變軟，但 g 有例外。',tip:'c 在 e、i、y 前常唸 /s/；g 常唸 /dʒ/，但 get、give、girl 仍是 /g/。',listen:[listen('face',p('face','race','cage','cake')),listen('cage',p('cage','cake','cane','page')),listen('rice',p('race','rice','rage','ice')),listen('gem',p('gem','gel','get','gate'))],
 rules:[concept('cake','像 cat（/k/）',['像 cat（/k/）','像 sun（/s/）'],'c 發哪個音？','cake 的 c 發硬音 /k/。'),concept('ice','像 sun（/s/）',['像 cat（/k/）','像 sun（/s/）'],'c 發哪個音？','c 後接 e，ice 的 c 發軟音 /s/。'),concept('gem','像 jam（/dʒ/）',['像 goat（/g/）','像 jam（/dʒ/）'],'g 發哪個音？','gem 的 g 發軟音 /dʒ/。'),concept('get','像 goat（/g/）',['像 goat（/g/）','像 jam（/dʒ/）'],'g 發哪個音？','get 是例外，g 仍發 /g/。')],
 chunks:[chunk('face','fa','e',['c','g','k','s'],'c','face 的 c 發 /s/。'),chunk('cage','ca','e',['c','g','k','j'],'g','cage 的 g 發 /dʒ/。'),chunk('gem','','em',['c','g','k','j'],'g','gem 的 g 發 /dʒ/。'),chunk('cell','','ell',['c','g','k','s'],'c','cell 的 c 發 /s/；l 已在字尾。')],spell:['rice','page','nice','huge']},
 20:{focus:'ai、ay 同為 /eɪ/，常見位置不一樣，也有同音異拼。',tip:'ai 常在字中，ay 常在字尾。相同聲音可能有不同拼法，要連意思一起記。',listen:[listen('rain',p('ran','rain','pain','pan')),listen('pain',p('pan','pain','mail','tail')),listen('day',p('day','say','pay','way')),listen('hay',p('hay','bay','ray','jay'))],
 rules:[concept('雨：r__n','ai',['ai','ay'],'哪個拼法常在字中？','rain 的 ai 在字中發 /eɪ/。'),concept('一天：d__','ay',['ai','ay'],'哪個拼法常在字尾？','day 的 ay 在字尾發 /eɪ/。'),concept('等待：w__t','ai',['ai','ay'],'哪個拼法常在字中？','wait 的 ai 在字中。'),concept('說：s__','ay',['ai','ay'],'哪個拼法常在字尾？','say 的 ay 在字尾。')],
 chunks:[chunk('rain','r','n',aiOps,'ai','rain：雨，ai 在字中。'),chunk('day','d','',aiOps,'ay','day：一天，ay 在字尾。'),chunk('tail','t','l',aiOps,'ai','tail 是尾巴，tale 是故事，同音不同字。'),chunk('pay','p','',aiOps,'ay','pay：付錢。')],spell:['maid','mail','sail','pail']},
 21:{focus:'ee 和 ea 都常發長 e，同音異拼必須看意思。',tip:'ee、ea 在本堂多發 /iː/；不是所有 ea 都發這個音。同音詞要用語意區分。',listen:[listen('feed',p('fed','feed','bet','beat')),listen('seat',p('set','seat','ten','teen')),listen('weak',p('weak','neat','net','mean')),listen('read',p('read','seed','need','weed'),'read 在 I can read to Mom. 裡是現在式，發長 e。')],
 rules:[concept('fed','短 e',['短 e','長 e'],'母音是哪一種？','fed 發短 e /ɛ/。'),concept('feed','長 e',['短 e','長 e'],'母音是哪一種？','feed 的 ee 發長 e /iː/。'),concept('bet','短 e',['短 e','長 e'],'母音是哪一種？','bet 發短 e。'),concept('beat','長 e',['短 e','長 e'],'母音是哪一種？','beat 的 ea 發長 e。')],
 chunks:[chunk('sea','s','',eeOps,'ea','sea 是海，see 是看見。'),chunk('meet','m','t',eeOps,'ee','meet 是遇見，meat 是肉。'),chunk('weak','w','k',eeOps,'ea','weak 是虛弱的，week 是一週。'),chunk('heal','h','l',eeOps,'ea','heal 是治好，heel 是腳跟。')],spell:['see','meat','week','heel']},
 22:{focus:'oa、ow 發長 o；ie、igh 發長 i，igh 的 gh 不出聲。',tip:'本堂的 ow 是 /oʊ/（low）；其他字如 cow 的 ow 之後會學。igh 整塊發 /aɪ/。',listen:[listen('coat',p('cot','coat','got','goat')),listen('light',p('lit','light','fit','fight')),listen('pie',p('pie','tie','night','light')),listen('row',p('row','mow','bowl','tow'),'row 在 Mike can row the boat. 裡是划船，發長 o。')],
 rules:[concept('boat','長 o',['長 o','長 i'],'母音是哪一種？','boat 的 oa 發 /oʊ/。'),concept('low','長 o',['長 o','長 i'],'母音是哪一種？','low 的 ow 發 /oʊ/。'),concept('pie','長 i',['長 o','長 i'],'母音是哪一種？','pie 的 ie 發 /aɪ/。'),concept('night','長 i',['長 o','長 i'],'母音是哪一種？','night 的 igh 整塊發 /aɪ/，gh 不發音。')],
 chunks:[chunk('boat','b','t',mixedOps,'oa','boat：船，oa 發長 o。'),chunk('low','l','',mixedOps,'ow','low：低的，ow 發長 o。'),chunk('pie','p','',mixedOps,'ie','pie：派，ie 發長 i。'),chunk('night','n','t',mixedOps,'igh','night：晚上，igh 發長 i。')],spell:['road','rode','light','tie']},
 23:{focus:'開音節的母音通常唸字母名；y 也能當母音。',tip:'開音節以母音結尾，常唸長音。my 的 y 是 /aɪ/，happy 的字尾 y 是 /i/。',listen:[listen('go',p('go','got','he','hen')),listen('he',p('he','hen','me','met')),listen('my',p('my','by','baby','happy')),listen('happy',p('happy','puppy','sunny','funny'))],
 rules:[concept('go','長 o',['長 o','短 o'],'o 發哪個音？','go 是開音節，o 發長音。'),concept('got','短 o',['長 o','短 o'],'o 發哪個音？','got 是閉音節，o 發短音。'),concept('my','像 high（/aɪ/）',['像 high（/aɪ/）','像 see（/i/）'],'字尾 y 發哪個音？','my 的 y 發 /aɪ/。'),concept('happy','像 see（/i/）',['像 high（/aɪ/）','像 see（/i/）'],'字尾 y 發哪個音？','happy 的字尾 y 發 /i/。')],
 chunks:[chunk('baby','ba','',['by','py','ny','dy'],'by','ba + by：這是拼讀分塊，不用把字拆成孤立音。'),chunk('tiny','ti','',['by','py','ny','dy'],'ny','ti + ny：字尾 y 發 /i/。'),chunk('robot','ro','',['bot','lot','by','ny'],'bot','ro + bot：第一個 o 是長母音。'),chunk('pilot','pi','',['bot','lot','by','ny'],'lot','pi + lot：第一個 i 是長母音。')],spell:['pony','sunny','hotel','baby']}
};
const glyphs=['♪','◇','＋','✎','◆'];
function station(name,i,items){if(items.length!==4)throw Error(name);return {name,glyph:glyphs[i],items}}
const lessons={};
for(let n=17;n<=23;n++){
 const g=grammar[n],ts=curriculum[n].trans.filter(x=>!curriculum[n].fam.flatMap(f=>f[1]).includes(x)&&!curriculum[n].sets.flat().includes(x)).slice(0,4);
 lessons[n]={title:curriculum[n].t,focus:g.focus,tip:g.tip,stations:[station('聽音辨字',0,g.listen),station('找規則',1,g.rules),station('拼字工坊',2,g.chunks),station('聽音拼字',3,g.spell.map(x=>spell(x))),station('新字挑戰',4,ts.map(x=>listen(x,ts,'',true)))]};
}
const s24=curriculum[24].sents;
lessons[24]={title:curriculum[24].t,focus:'整字認識 10 個高頻字，再綜合練習第 17～23 堂。',tip:'one、two、come、some 等字不完全照常見拼讀規則，整字練習。',stations:[
 station('高頻聽辨',0,[listen('one',p('one','two','come','some')),listen('where',p('what','where','who','do')),listen('they',p('there','they','who','do')),listen('come',p('one','two','come','some'))]),
 station('理解字義',1,[concept('one','一',['一','二','一些','來'],'這個高頻字的意思？','one 是一。'),concept('two','二',['一','二','一些','來'],'這個高頻字的意思？','two 是二。'),concept('who','誰',['誰','哪裡','什麼','他們'],'這個高頻字的意思？','who 是誰。'),concept('where','哪裡',['誰','哪裡','什麼','他們'],'這個高頻字的意思？','where 是哪裡。')]),
 station('拼字工坊',2,[chunk('what','wh','t',['a','e','i','o'],'a','what：什麼。'),chunk('there','th','re',['e','a','i','o'],'e','there：那裡。'),chunk('some','s','me',['o','u','a','e'],'o','some：一些，o 唸 /ʌ/。'),chunk('they','th','y',['e','a','i','o'],'e','they：他們。')]),
 station('句子排列',3,[s24[0],s24[1],s24[2],s24[5]].map(sentence)),
 station('新句挑戰',4,[fill(curriculum[24].transS[0],'roam',['roam','foam','soap','boat'],'roam：漫遊。The goat can roam on the road.'),fill(curriculum[24].transS[1],'foal',['foal','coat','goal','coal'],'foal：小馬。We fed the foal some oats.'),fill(curriculum[24].transS[2],'code',['code','cone','note','bone'],'code：密碼。They made a code on the tile.'),fill(curriculum[24].transS[6],'moat',['moat','boat','goat','coat'],'moat：護城河。Come to peek at the moat.')])
 ]};
export {lessons};
export const studySentences=Object.fromEntries(Object.entries(curriculum).map(([n,l])=>[n,l.sents.map(s=>s==='I read to Mom.'?'I can read to Mom.':s)]));
const translations={
17:['我喜歡這個蛋糕。','Kate 會烘烤蛋糕。','Mike 把風箏藏起來了。','這輛自行車是我的。','Jane 可以騎車到湖邊。','該起床了。','五個男人來到大門。','洞穴很寬。','Dave 給 Kate 一角硬幣。','Mike 比賽遲到了。','湖邊有一棵松樹。','Kate 做了一件斗篷。','Mike 能在湖裡潛水。','同一個風箏在線上。'],
18:['Rose 在家。','我希望骨頭很大。','這隻騾子很可愛。','Luke 騎了騾子。','Pete 給 Rose 一張便條。','繩子在洞裡。','使用這根管子。','這個笑話很好玩。','戳人很沒禮貌。','鼴鼠挖了一個洞。','我喜歡這段曲調。','Dave 九點醒來。','Mike 做了一個圓錐。','這個規則很好。'],
19:['老鼠們在籠子裡。','米飯很好吃。','Mike 能贏得比賽。','Kate 有一顆巨大的寶石。','骰子在墊子上。','老鼠吃了米飯。','Jane 能在冰上騎行。','洞穴裡有寶石。','Kate 有一張好看的臉。','這一頁濕了。','湖面上有冰。','使用凝膠。'],
20:['貓有一條大尾巴。','我可以航行嗎？','我可以等。','Kate 把信給了那個男人。','乾草在廂型車裡。','爸爸付了帳單。','我敲了釘子。','松鴉在大門上。','Mike 將在海灣航行。','今天是個好日子。','在主要大門等候。','Rose 很痛。','雨落在乾草上。','把話告訴 Kate。'],
21:['我看見一隻蜜蜂。','吃牛肉。','女王很整齊。','我需要座位。','海很深。','我可以讀書給媽媽聽。','Pete 可以吃一餐。','餵海豹。','蜜蜂在葉子上。','我喜歡茶。','把種子放在袋子裡。','這隊會贏。','吉普車在泥巴裡。','葉子在座位上。'],
22:['山羊在船上。','拿肥皂。','媽媽有一件紅外套。','現在是晚上。','燈亮著。','風箏飛得很高。','我喜歡派。','爸爸有一條領帶。','道路很寬。','Mike 可以划船。','把碗裝滿。','它是對的。','蟾蜍坐在路上。','浸泡外套。'],
23:['我很快樂。','我的寶寶很小。','他有一隻小狗。','我們去飯店。','小馬很懶。','對寶寶好一點。','嗨，媽媽！','機器人很有趣。','天氣晴朗嗎？','不，不是。','小兔子在鬱金香旁邊。','打開果凍。','我喜歡音樂。','我的小貓傻傻的。'],
24:['誰在大門口？','我的風箏在哪裡？','你喜歡什麼？','他們來到我家。','來看蜜蜂。','船上有一隻山羊。','一些老鼠吃了米飯。','我看到兩個風箏。','水桶裡有什麼？','他們在哪裡等？','誰做了蛋糕？','你喜歡茶嗎？','他們騎自行車。','有些種子在碗裡。']
};
const unique=xs=>[...new Set(xs)];
export function studyGroups(n){
 const l=curriculum[n],sentenceGroup={name:'句子練讀',sentence:true,items:studySentences[n].map((word,i)=>({word,meaning:translations[n][i],family:'句子練讀'}))};
 const group=(name,list)=>({name,items:unique(list).map(word=>({word,meaning:w(word).meaning,family:name}))});
 if(n===24)return [group('高頻字',l.sight),sentenceGroup,...l.review.map(k=>group('第 '+k+' 堂複習',curriculum[k].fam.flatMap(f=>f[1])))];
 const gs=l.fam.map(([name,ws])=>group(name,ws)),taught=new Set(l.fam.flatMap(f=>f[1])),contrast=unique(l.sets.flat()).filter(x=>!taught.has(x));
 if(n===19)for(const v of ['cat','cake','get','give','girl'])if(!taught.has(v)&&!contrast.includes(v))contrast.push(v);
 if(contrast.length)gs.push(group('對照練習',contrast));
 return [...gs,sentenceGroup];
}
