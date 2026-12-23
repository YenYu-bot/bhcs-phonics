import {curriculum,words} from './advanced-cards.mjs?v=1';
export {curriculum,words};
const w=x=>{if(!words[x])throw new Error('Missing curriculum word '+x);return words[x]};
export const sentenceWords=s=>s.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[];
const audioWord=x=>({read:'I can read to Mom.',row:'Mike can row the boat.',use:'Use the tube.'}[x]||x);
const homophones=(a,b)=>a!==b&&((w(a).ipa&&w(a).ipa===w(b).ipa)||w(a).homo.includes(b)||w(b).homo.includes(a));
export {homophones,audioWord};
const transferMeanings={brim:'帽緣',clad:'穿著的',plod:'沉重地走',grub:'幼蟲',snub:'冷落',spat:'小爭執',swig:'大口喝',damp:'潮濕的',shun:'避開',chum:'好友',thud:'砰的一聲',whim:'一時興起',clang:'金屬碰撞聲',fling:'猛扔',sling:'吊帶',plunk:'沉重地放下',rind:'果皮',smudge:'污漬',grudge:'怨恨',cradle:'搖籃',tart:'酸的；水果塔',dorm:'宿舍',swirl:'旋轉',churn:'攪拌',gloom:'陰暗；憂鬱',brook:'小溪',pout:'噘嘴',growl:'低吼',limit:'限制',chisel:'鑿子',relish:'享受',tenor:'男高音'};
function listen(answer,choices,explanation='',transfer=false){
 if(!choices.includes(answer)||new Set(choices).size!==choices.length)throw Error('Invalid choices: '+answer);
 for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++)if(homophones(choices[i],choices[j]))throw Error('Ambiguous audio options: '+choices[i]+'/'+choices[j]);
 return {kind:'choice',answer,choices,audio:audioWord(answer),audioOnly:true,instruction:transfer?'聽新字，選出正確拼法':audioWord(answer)!==answer?'聽例句，找出其中的單字':'聽完整單字，選出你聽到的字',explanation:explanation||(transfer?answer+'：'+(transferMeanings[answer]||w(answer).meaning)+'。再用規則自己唸。':answer+'：'+w(answer).meaning)};
}
function concept(context,answer,choices,instruction,explanation,audio=null){
 return {kind:'choice',context,answer,choices,instruction,explanation,...(audio?{audio:audioWord(audio)}:{})};
}
function chunk(answer,prefix,suffix,choices,correct,explanation){
 if(prefix+correct+suffix!==answer||!choices.includes(correct))throw Error('Invalid chunk '+answer);
 return {kind:'chunk',answer,prefix,suffix,choices,correct,audio:audioWord(answer),cue:w(answer).meaning,instruction:'聽字和意思，裝上正確拼字塊',explanation};
}
function spell(answer,explanation=''){
 const meaning=w(answer).meaning;if(!meaning)throw Error('Spelling needs a meaning cue '+answer);
 return {kind:'build',answer,audio:audioWord(answer),cue:meaning,instruction:'聽字＋看意思，用字母拼出來',explanation:explanation||answer+'：'+meaning};
}
function split(word,answer,instruction,explanation){
 if(answer.replace('|','')!==word||answer.split('|').length!==2)throw Error('Invalid spelling split '+word);
 return {kind:'split',word,answer,correctCut:answer.indexOf('|'),audio:audioWord(word),cue:w(word).meaning,instruction,explanation};
}
const p=(a,b,c,d)=>[a,b,c,d];
const blendL=['bl','cl','fl','gl','pl','sl','b','c','l'],blendR=['br','cr','dr','fr','gr','pr','tr','r'];
const endings=['nd','nt','mp','st','ft','lt','sk','n','m','t'],digraph=['sh','ch','th','wh','tch','s','c','t','w'];
const rimes=['ang','ing','ung','ank','ink','unk'];
const grammar={
25:{focus:'l、r 開頭連綴：兩個子音都出聲，中間不加母音。',tip:'bl、cl、fl、gl、pl、sl 和 br、cr、dr、fr、gr、pr、tr 是子音連綴，兩個音連起來，不加「ㄜ」。',
 listen:[listen('clip',p('lip','clip','slip','flip')),listen('trip',p('rip','trip','drip','trap')),listen('grass',p('glass','grass','glad','grab')),listen('fry',p('fly','fry','free','flee'))],
 rules:[concept('black','2 個子音',['1 個子音','2 個子音'],'bl 有幾個子音？','bl 是 /b/ 和 /l/，兩個音都出聲。','black'),concept('clap → cap','l',['c','l','a','p'],'少了哪個字母？','clap 開頭的 /l/ 消失，就變成 cap。'),concept('frog','r',['l','r'],'fr 的第二個子音是哪個字母？','fr 由 /f/ 和 /r/ 組成。','frog'),concept('glass：把 l 換成 r','grass',p('grass','glad','grab','glass'),'換好後是哪個字？','glass 和 grass 的 l/r 發音不同。')],
 chunks:[chunk('black','','ack',blendL,'bl','black 的 bl 要連著唸。'),chunk('clap','','ap',blendL,'cl','clap 的 cl 有兩個子音。'),chunk('frog','','og',blendR,'fr','frog 的 fr 是 /f/ 和 /r/。'),chunk('train','','ain',blendR,'tr','train 的 tr 是兩個子音。')],spell:['plate','crab','drum','slide']},
26:{focus:'s 開頭連綴和字尾連綴：不能漏掉任何一個子音。',tip:'s 與下一個子音連起來；字尾 nd、nt、mp、st、ft、lt、sk 等兩個音都要保留，不加母音。',
 listen:[listen('stop',p('top','stop','spot','step')),listen('snap',p('nap','snap','snack','snail')),listen('tent',p('ten','tent','test','nest')),listen('hand',p('had','hand','land','band'))],
 rules:[concept('stop','st',['st','sp','sk','sn'],'開頭是哪組連綴？','stop 開頭 s 和 t 連著唸。','stop'),concept('snail','sn',['sm','sw','sn','sk'],'開頭是哪組連綴？','snail 開頭 s 和 n 連著唸。','snail'),concept('hand → had','n',['h','a','n','d'],'漏掉哪個字母？','hand 字尾 /n/ 和 /d/ 都要保留。'),concept('jump','2 個子音',['1 個子音','2 個子音'],'mp 有幾個子音？','jump 的 /m/ 和 /p/ 是兩個音。','jump')],
 chunks:[chunk('hand','ha','',endings,'nd','hand 字尾是 nd。'),chunk('tent','te','',endings,'nt','tent 字尾是 nt。'),chunk('jump','ju','',endings,'mp','jump 字尾是 mp。'),chunk('desk','de','',endings,'sk','desk 字尾是 sk。')],spell:['gift','belt','nest','smile']},
27:{focus:'sh、ch、th、wh、tch 是字母組合：注意一個音與兩種 th。',tip:'sh、ch、th、wh 在本課常合成一個子音；tch 三個字母也是一個 /tʃ/ 音。th 有不震動 /θ/ 和震動 /ð/。wh 在多數美式口音唸 /w/。',
 listen:[listen('ship',p('ship','chip','sip','shop')),listen('catch',p('cash','catch','match','patch')),listen('thin',p('thin','tin','chin','then')),listen('whale',p('whale','wheel','white','while'))],
 rules:[concept('ship：sh','1 個音',['1 個音','2 個音'],'sh 代表幾個音？','sh 代表 /ʃ/，不能把 s 和 h 分開唸。','ship'),concept('catch：tch','1 個音',['1 個音','2 個音','3 個音'],'tch 代表幾個音？','三個字母 tch 合起來是 /tʃ/ 一個音。','catch'),concept('thin：th','不震動（/θ/）',['不震動（/θ/）','震動（/ð/）'],'th 用哪種音？','thin 的 th 吹氣，聲帶不震動。','thin'),concept('this：th','震動（/ð/）',['不震動（/θ/）','震動（/ð/）'],'th 用哪種音？','this 的 th 吹氣時聲帶震動。','this')],
 chunks:[chunk('ship','','ip',digraph,'sh','ship 用 sh，chip 用 ch。'),chunk('thin','','in',digraph,'th','thin 的 th 是 /θ/。'),chunk('whale','','ale',digraph,'wh','whale 是鯨魚；跟 wail 同音，不同意思。'),chunk('catch','ca','',digraph,'tch','catch 的短 a 後面用 tch 表示 /tʃ/。')],spell:['chop','match','this','wheel']},
28:{focus:'ng 鼻音 /ŋ/ 一個音；nk 鼻音加 /k/ 兩個音。',tip:'-ang/-ing/-ung 和 -ank/-ink/-unk 可以整塊記。ng 不另外唸 /g/；nk 要保留尾端 /k/。',
 listen:[listen('sing',p('sing','sink','sin','wing')),listen('wink',p('wing','wink','win','pink')),listen('think',p('thing','think','sink','sing')),listen('bank',p('bang','bank','sang','sank'))],
 rules:[concept('king：ng','/ŋ/（1 個音）',['/ŋ/（1 個音）','/ŋk/（2 個音）'],'ng 發哪一組音？','king 的 ng 是一個鼻音 /ŋ/，沒有額外 /g/。','king'),concept('pink：nk','/ŋk/（2 個音）',['/ŋ/（1 個音）','/ŋk/（2 個音）'],'nk 發哪一組音？','pink 的 nk 是 /ŋ/ 接 /k/，保留 k。','pink'),concept('sing → sink','多了 /k/',['多了 /k/','多了 /g/','少了 /s/'],'尾音有什麼變化？','sing 的尾音 /ŋ/，sink 是 /ŋk/。'),concept('spring：spr','3 個子音',['1 個子音','2 個子音','3 個子音'],'開頭有幾個子音？','spr 由 /s/、/p/、/r/ 組成。','spring')],
 chunks:[chunk('sing','s','',rimes,'ing','sing 以 ing 結尾，沒有 k。'),chunk('think','th','',rimes,'ink','think 尾音是 /ŋk/。'),chunk('bang','b','',rimes,'ang','bang 是 ang。'),chunk('hung','h','',rimes,'ung','hung 是 ung。')],spell:['king','bank','pink','lung']},
29:{focus:'特殊字尾整塊、-dge/-ge 拼法，以及子音＋le 分塊。',tip:'-all、-ild/-ind、-old/-ost 整塊練；短母音後常見 dge，長母音或子音後常用 ge；子音＋le 結尾從前一個子音切。',
 listen:[listen('ball',p('ball','bell','bill','tall')),listen('child',p('child','wild','mild','kind')),listen('most',p('most','post','host','cold')),listen('edge',p('edge','egg','badge','bridge'))],
 rules:[concept('kind','長 i',['長 i','短 i'],'ind 的 i 發哪個音？','kind 的 ind 中，i 發長音 /aɪ/。','kind'),concept('cold','長 o',['長 o','短 o'],'old 的 o 發哪個音？','cold 的 old 中，o 發長音 /oʊ/。','cold'),concept('ba__：徽章','dge',['dge','ge'],'短母音後常用哪種拼法？','badge 短 a 後，用 dge 拼 /dʒ/。'),concept('ca__：籠子','ge',['dge','ge'],'長母音後常用哪種拼法？','cage 的長 a 後用 ge 拼 /dʒ/。')],
 chunks:[split('table','ta|ble','聽字，選出子音＋le 的拼讀分塊','table → ta｜ble，從 b 前面切。'),split('apple','ap|ple','聽字，選出子音＋le 的拼讀分塊','apple → ap｜ple，兩個 p 分在兩邊。'),split('candle','can|dle','聽字，選出子音＋le 的拼讀分塊','candle → can｜dle，從 d 前面切。'),split('little','lit|tle','聽字，選出子音＋le 的拼讀分塊','little → lit｜tle，從第二個 t 前切。')],spell:['ball','find','cold','bridge']},
30:{focus:'ar、or 及 er/ir/ur 的 r 控制音；不重讀的 er 可弱讀。',tip:'美式 ar /ɑr/、or /ɔr/；重讀 er、ir、ur 常發同一個 /ɝ/，用意思記拼法。sister 的字尾 er 常弱讀 /ɚ/。',
 listen:[listen('cart',p('cat','cart','card','car')),listen('burn',p('barn','born','burn','bark')),listen('fur',p('fur','far','for','fern')),listen('shirt',p('shark','short','shirt','ship'))],
 rules:[concept('car：ar','像 star（/ɑr/）',['像 star（/ɑr/）','像 fork（/ɔr/）','像 bird（/ɝ/）'],'r 控制母音發哪種音？','car 的 ar 是 /ɑr/。','car'),concept('fork：or','像 corn（/ɔr/）',['像 star（/ɑr/）','像 corn（/ɔr/）','像 bird（/ɝ/）'],'r 控制母音發哪種音？','fork 的 or 是 /ɔr/。','fork'),concept('bird：ir','像 turn（/ɝ/）',['像 star（/ɑr/）','像 corn（/ɔr/）','像 turn（/ɝ/）'],'r 控制母音發哪種音？','bird 的 ir、turn 的 ur 常發相同的 /ɝ/。','bird'),concept('sister：字尾 er','弱讀 /ɚ/',['重讀 /ɝ/','弱讀 /ɚ/'],'字尾不重讀的 er 怎麼唸？','sister 重音在前面，字尾 er 輕短 /ɚ/。','sister')],
 chunks:[chunk('card','c','d',['ar','or','er','ir','ur'],'ar','card 的 ar 是 /ɑr/。'),chunk('her','h','',['ar','or','er','ir','ur'],'er','her：她的，er 發 /ɝ/。'),chunk('bird','b','d',['ar','or','er','ir','ur'],'ir','bird：鳥，ir 發 /ɝ/。'),chunk('nurse','n','se',['ar','or','er','ir','ur'],'ur','nurse：護士，ur 發 /ɝ/。')],spell:['farm','storm','shirt','turn']},
31:{focus:'oo 的兩種音、ou/ow、oi/oy、au/aw；位置是線索，不是絕對規則。',tip:'moon 的 oo 發 /uː/，book 的 oo 發 /ʊ/；本堂 cow 的 ow 是 /aʊ/，low 是 /oʊ/；oi/oy 發 /ɔɪ/，au/aw 在本教材常用 /ɔ/（口音有差異）。',
 listen:[listen('book',p('book','cook','cool','moon')),listen('cow',p('cow','low','now','town')),listen('toy',p('toy','tie','boy','bay')),listen('saw',p('saw','so','see','paw'))],
 rules:[concept('moon：oo','像 food（/uː/）',['像 food（/uː/）','像 foot（/ʊ/）'],'oo 發哪一種音？','moon 和 food 的 oo 發 /uː/。','moon'),concept('book：oo','像 foot（/ʊ/）',['像 food（/uː/）','像 foot（/ʊ/）'],'oo 發哪一種音？','book 和 foot 的 oo 發 /ʊ/。','book'),concept('cow：ow','像 out（/aʊ/）',['像 out（/aʊ/）','像 low（/oʊ/）'],'ow 發哪一種音？','cow 和 out 都發 /aʊ/，low 則發 /oʊ/。','cow'),concept('toy：oy','像 coin（/ɔɪ/）',['像 coin（/ɔɪ/）','像 tie（/aɪ/）'],'oy 發哪一種音？','toy 和 coin 的母音都是 /ɔɪ/。','toy')],
 chunks:[chunk('cloud','cl','d',['oo','ou','ow','oi','oy','au','aw'],'ou','cloud 的 ou 發 /aʊ/。'),chunk('boy','b','',['oo','ou','ow','oi','oy','au','aw'],'oy','boy 的 oy 常在字尾。'),chunk('sauce','s','ce',['oo','ou','ow','oi','oy','au','aw'],'au','sauce 的 au 在字中。'),chunk('draw','dr','',['oo','ou','ow','oi','oy','au','aw'],'aw','draw 的 aw 在字尾。')],spell:['moon','book','cow','coin']},
32:{focus:'先試開音節，需短音時翻回 VC|V；聽懂弱讀並複習高頻字。',tip:'拼讀規則分塊和口語拍音節是兩件事。第一個母音需要短音時可試 VC|V（cam｜el）；不重讀的母音常弱讀 /ə/。',
 listen:[listen('camel',p('camel','came','cabin','cab')),listen('robin',p('robin','robe','robot','river')),listen('seven',p('seven','even','lemon','salad')),listen('cabin',p('cabin','cab','camel','came'))],
 rules:[concept('camel：第一個 a','短 a',['短 a','長 a'],'第一個母音是哪種音？','camel 的第一個 a 發短音 /æ/。','camel'),concept('tiger：第一個 i','長 i',['短 i','長 i'],'第一個母音是哪種音？','tiger 的第一個音節是開音節，i 發長音 /aɪ/。','tiger'),concept('lemon：第二個 o','輕短 /ə/',['完整長 o','輕短 /ə/'],'不重讀的母音像哪種音？','lemon 的重音在前，第二音節 o 弱讀 /ə/。','lemon'),concept('seven：第二個 e','輕短 /ə/',['完整長 e','輕短 /ə/'],'不重讀的母音像哪種音？','seven 第二音節很輕，e 常弱讀 /ə/。','seven')],
 chunks:[split('camel','cam|el','選短母音的拼讀分塊（不是拍音節）','先試 ca｜mel，若需要短 a 就翻回 cam｜el。'),split('lemon','lem|on','選短母音的拼讀分塊（不是拍音節）','le｜mon 若唸成長 e，翻回 lem｜on 得到短 e。'),split('planet','plan|et','選短母音的拼讀分塊（不是拍音節）','先試 pla｜net；需要短 a 時翻回 plan｜et。'),split('cabin','cab|in','選短母音的拼讀分塊（不是拍音節）','cab｜in 有子音 b 關住第一個 a，提示短音。')],spell:['could','friend','people','again']}
};
const glyphs=['♪','◇','＋','✎','◆'];
function station(name,i,items){if(items.length!==4)throw Error(name);return {name,glyph:glyphs[i],items}}
const lessons={};
for(let n=25;n<=32;n++){
 const g=grammar[n],l=curriculum[n],ts=l.trans.filter(x=>!l.fam.flatMap(f=>f[1]).includes(x)&&!l.sets.flat().includes(x)&&!l.sight.includes(x)).slice(0,4);
 lessons[n]={title:l.t,focus:g.focus,tip:g.tip,stations:[station('聽音辨字',0,g.listen),station('找規則',1,g.rules),station(n===29||n===32?'分塊工坊':'拼字工坊',2,g.chunks),station('聽音拼字',3,g.spell.map(x=>spell(x))),station('新字挑戰',4,ts.map(x=>listen(x,ts,'',true)))]};
}
export {lessons};
export const studySentences=Object.fromEntries(Object.entries(curriculum).map(([n,l])=>[n,l.sents]));
const translations={
25:['螃蟹在黑色岩石上。','我會打鼓。','青蛙是綠色的。','火車很慢。','上飛機。','葡萄在盤子上。','試試溜滑梯！','我很高興。','爸爸有一輛紅色卡車。','樹是綠色的。','拍手、拍手、拍手！','Kate 有一件黑洋裝。','寶寶會哭。','爸爸會開卡車。'],
26:['停車！','蛇會游泳。','我可以在床上跳。','蝸牛很慢。','我們在帳篷露營。','幫幫我！','鳥巢在樹上。','問媽媽。','燈在桌上。','雪會融化。','我喜歡甜牛奶。','植物在沙子裡。','他有禮物。','快把它拼出來。'],
27:['魚在盤子裡。','我可以接住它。','綿羊是白色的。','她有一個貝殼。','切桃子。','小雞在長凳上。','什麼時候吃午餐？','我喜歡數學。','這是我的船。','那是一隻鯨魚！','是哪一個？','洗澡。','把棍子拿來！','她為什麼難過？'],
28:['國王會唱歌。','我喜歡粉紅色。','喝牛奶。','鴨子有翅膀。','臭鼬在樹幹裡！','謝謝你！','我覺得很好玩。','船沉了。','把外套掛起來。','把墨水拿來。','鈴響了。','盪鞦韆。','對寶寶眨眼。'],
29:['踢球。','牆很高。','找到舊金子。','天氣很冷。','對小孩友善。','拿著蠟燭。','蘋果在桌上。','拼圖在桌子的邊緣。','橋很舊。','我喜歡軟糖。','打電話給媽媽。','泡泡很小。','不要跌倒！','法官很親切。'],
30:['車在公園裡。','鯊魚有尖牙。','我用叉子吃玉米。','鳥在蕨類上。','女孩穿粉紅色襯衫。','護士能幫忙。','到教堂向左轉。','烏龜很慢。','她的錢包是紫色的。','穀倉裡很暗。','我是第一名！','暴風雨很短暫。','我的姊妹喜歡藝術。','攪拌奶油。'],
31:['看月亮！','廚師有一本好書。','牛在城鎮裡。','棕色母牛，你現在怎麼樣？','男孩有一個玩具。','我找到一枚硬幣。','貓頭鷹很大聲。','畫一朵雲。','貓有爪子。','現在是中午。','坐下。','把玉米煮熟。','打開書。','指向房子。','我喜歡動物園。','寶寶會打哈欠。','讓我數硬幣。'],
32:['駱駝可以去河邊。','七個孩子吃了沙拉。','彗星在天空中。','我拿到獎牌了！','知更鳥在四輪車上。','你能吃完檸檬嗎？','看那顆行星。','小木屋在河邊。','你能幫我嗎？','我的朋友很聰明。','你想喝點水嗎？','有些人喜歡魔法。','我喜歡它，因為它有趣。','沙子又跑進我的眼睛了。']
};
const unique=xs=>[...new Set(xs)];
export function studyGroups(n){
 const l=curriculum[n],sentenceGroup={name:'句子練讀',sentence:true,items:studySentences[n].map((word,i)=>({word,meaning:translations[n][i],family:'句子練讀'}))};
 const group=(name,list)=>({name,items:unique(list).map(word=>({word,meaning:w(word).meaning,family:name}))});
 const gs=l.fam.map(([name,ws])=>group(name,ws)),taught=new Set(l.fam.flatMap(f=>f[1])),contrast=unique(l.sets.flat()).filter(x=>!taught.has(x));
 if(n===29)for(const v of ['cage','huge'])if(!taught.has(v)&&!contrast.includes(v))contrast.push(v);
 if(n===31)for(const v of ['low','row'])if(!taught.has(v)&&!contrast.includes(v))contrast.push(v);
 if(n===32)for(const v of ['tiger','robot','hotel','baby'])if(!taught.has(v)&&!contrast.includes(v))contrast.push(v);
 if(contrast.length)gs.push(group('對照練習',contrast));
 if(n===32)return [group('高頻字',l.sight),...gs,sentenceGroup,...l.review.filter(k=>k!==32).map(k=>group('第 '+k+' 堂複習',curriculum[k].fam.flatMap(f=>f[1])))];
 return [...gs,sentenceGroup];
}
