import {curriculum,words} from './final-cards.mjs?v=1';
export {curriculum,words};
const w=x=>{if(!words[x])throw Error('Missing curriculum word '+x);return words[x]};
export const sentenceWords=s=>s.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[];
export const audioWord=x=>({read:'I can read to Mom.',row:'Mike can row the boat.',use:'Use the tube.'}[x]||x);
export const homophones=(a,b)=>a!==b&&((w(a).ipa&&w(a).ipa===w(b).ipa)||w(a).homo.includes(b)||w(b).homo.includes(a));
const unique=xs=>[...new Set(xs)];
export const beatCount=x=>w(x).beats?w(x).beats.split('-').length:w(x).split?w(x).split.split('|').length:1;
const transferMeanings={hammock:'吊床',pennant:'三角旗',common:'常見的',tunnel:'隧道',sudden:'突然的',hunted:'打獵（過去式）',shifted:'移動（過去式）',mashed:'搗碎（過去式）',spilled:'灑出（過去式）',jogging:'慢跑',bandit:'強盜',casket:'小盒；棺木',hobnob:'親密交往',goblet:'高腳杯',sunrise:'日出',pinecone:'松果',hailstorm:'冰雹風暴',roadside:'路旁',mainland:'大陸；本土',internet:'網際網路',hospital:'醫院',capital:'首都；大寫字母',pelican:'鵜鶘',underline:'畫底線',dismiss:'解散；不予考慮',expect:'期待',insist:'堅持',admit:'承認',modest:'謙虛的',public:'公共的',uphill:'上坡'};
function listen(answer,choices,explanation='',transfer=false){
 if(!choices.includes(answer)||new Set(choices).size!==choices.length)throw Error('Invalid choices '+answer);
 for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++)if(homophones(choices[i],choices[j]))throw Error('Ambiguous audio choices '+choices[i]+'/'+choices[j]);
 const meaning=transfer?transferMeanings[answer]:w(answer).meaning;
 if(!meaning&&!explanation)throw Error('Missing meaning '+answer);
 return {kind:'choice',answer,choices,audio:audioWord(answer),audioOnly:true,instruction:transfer?'聽新字，選出正確拼法':audioWord(answer)!==answer?'聽例句，找出其中的單字':'聽完整單字，選出你聽到的字',explanation:explanation||answer+'：'+meaning+(transfer?'。試著自己再唸一次。':'。')};
}
function concept(context,answer,choices,instruction,explanation,audio=null){
 return {kind:'choice',context,answer,choices,instruction,explanation,...(audio?{audio:audioWord(audio)}:{})};
}
function chunk(answer,prefix,suffix,choices,correct,explanation,context=''){
 if(prefix+correct+suffix!==answer||!choices.includes(correct))throw Error('Invalid chunk '+answer);
 return {kind:'chunk',answer,prefix,suffix,choices,correct,audio:audioWord(answer),cue:w(answer).meaning,context,instruction:'聽字和意思，裝上正確拼字塊',explanation};
}
function dictation(answer,transfer=false){
 const meaning=transfer?transferMeanings[answer]:w(answer).meaning;
 if(!meaning)throw Error('Dictation needs a meaning cue '+answer);
 return {kind:'dictation',answer,audio:audioWord(answer),cue:meaning,instruction:transfer?'新字聽寫：聽字，試著拼出來':'聽音＋看意思，寫完整單字',explanation:answer+'：'+meaning+(w(answer).split?'。拼讀分塊 '+w(answer).split.replaceAll('|',' · '):'')+'。'};
}
function split(word,answer,instruction,explanation){
 if(answer.replaceAll('|','').toLowerCase()!==word.toLowerCase()||answer.split('|').length<2)throw Error('Invalid spelling split '+word);
 let k=0;const correctCuts=answer.split('|').slice(0,-1).map(x=>k+=x.length);
 return {kind:'split',word,answer,correctCuts,audio:audioWord(word),cue:w(word).meaning,instruction,explanation};
}
function fill(text,answer,choices,explanation){
 if(!sentenceWords(text).includes(answer)||choices.some(x=>x!==answer&&sentenceWords(text).includes(x)))throw Error('Invalid sentence '+text);
 for(let i=0;i<choices.length;i++)for(let j=i+1;j<choices.length;j++)if(homophones(choices[i],choices[j]))throw Error('Ambiguous sentence choices');
 return {kind:'choice',answer,choices,audio:text,context:text.replace(new RegExp('\\b'+answer+'\\b','i'),'____'),instruction:'聽整句，選出缺少的字',explanation};
}
const p=(a,b,c,d)=>[a,b,c,d];
const beats=['1 拍','2 拍','3 拍'],stress=['第 1 拍','第 2 拍','第 3 拍'];
const s38=curriculum[38].sents;
const grammar={
33:{focus:'VC|CV：拼讀時從中間子音切開，雙寫子音通常只唸一次。',tip:'中間兩個子音常從中間分塊。雙寫子音只唸一次；弱讀音節不必硬唸短母音，複合字也要看原字。',
 listen:[listen('kitten',p('kitten','mitten','muffin','button')),listen('sunset',p('sunset','upset','sunburn','sunshine')),listen('ribbon',p('ribbon','robin','puppet','zipper')),listen('laptop',p('laptop','hilltop','tablet','bathtub'))],
 rules:[concept('kitten：tt','1 個 /t/ 音',['1 個 /t/ 音','2 個 /t/ 音'],'雙寫 tt 要唸幾次？','兩個 t 通常只唸成一個子音，不在中間停一下。','kitten'),concept('muffin：ff','1 個 /f/ 音',['1 個 /f/ 音','2 個 /f/ 音'],'雙寫 ff 要唸幾次？','muffin 的兩個 f 唸成一個 /f/。','muffin'),concept('sunset：n、s','不同子音',['相同子音','不同子音'],'中間是同一個還是不同的子音？','sun + set，中間 n 和 s 不同。','sunset'),concept('button：第二塊','輕輕帶過',['每一塊都重讀','輕輕帶過'],'不重讀的音節怎麼唸？','button 重音在第一拍，第二拍較輕短。','button')],
 chunks:[split('kitten','kit|ten','點切點：VC|CV 拼讀分塊','kit｜ten，兩個 t 分在兩塊，但只唸一次。'),split('muffin','muf|fin','點切點：VC|CV 拼讀分塊','muf｜fin，兩個 f 分在兩塊，但只唸一次。'),split('sunset','sun|set','點切點：找出兩個字塊','sun｜set，是 sun 和 set。'),split('laptop','lap|top','點切點：找出兩個字塊','lap｜top，是 lap 和 top。')],spell:['dinner','tablet','answer','women']},
34:{focus:'字尾 -s/-es、-ed、-ing：先找原字，再聽字尾與拼法。',tip:'-s/-es 和 -ed 的發音取決於前一音；-ing 常直接接、去不發音 e，或短母音＋單子音時雙寫。不是只照聲音拼字尾。',
 listen:[listen('jumped',p('jump','jumped','jumping','played')),listen('hopping',p('hop','hope','hopping','hoping')),listen('playing',p('play','played','playing','landed')),listen('buses',p('bus','buses','boxes','dishes'))],
 rules:[concept('jumped：-ed','/t/ 不多一拍',['/t/ 不多一拍','/d/ 不多一拍','/ɪd/ 多一拍'],'-ed 字尾怎麼唸？','jump 的尾音 /p/ 不震動，jumped 的 -ed 發 /t/。','jumped'),concept('played：-ed','/d/ 不多一拍',['/t/ 不多一拍','/d/ 不多一拍','/ɪd/ 多一拍'],'-ed 字尾怎麼唸？','play 的尾音有聲，played 的 -ed 發 /d/。','played'),concept('landed：-ed','/ɪd/ 多一拍',['/t/ 不多一拍','/d/ 不多一拍','/ɪd/ 多一拍'],'-ed 字尾怎麼唸？','land 尾音 /d/，-ed 多一拍，常唸 /ɪd/ 或 /əd/。','landed'),concept('buses：-es','/ɪz/ 多一拍',['/s/ 不多一拍','/z/ 不多一拍','/ɪz/ 多一拍'],'-es 字尾怎麼唸？','bus 加 es，多一拍 /ɪz/（有時弱讀）。','buses')],
 chunks:[chunk('buses','bus','',['s','es','ed','ing'],'es','bus → buses，s 音後常加 es。','原字 bus → 複數'),chunk('played','play','',['s','es','ed','ing'],'ed','play → played，直接加 ed。','原字 play → 過去式'),chunk('hopping','ho','ing',['p','pp','pe'],'pp','hop → hopping，短母音＋單子音 p，雙寫 p。','原字 hop → 加 -ing'),chunk('hoping','ho','ing',['p','pp','pe'],'p','hope → hoping，去掉不發音 e，再加 ing。','原字 hope → 加 -ing')],spell:['kicked','smiled','needed','swimming']},
35:{focus:'雙音節長字：短母音、閉音節與不拆 ck/tch 等拼法。',tip:'先聽拍節，再做拼讀分塊；ck、tch、sh、th 合讀一個音，拼讀時不拆開。弱讀的音節不用硬唸完整短母音。',
 listen:[listen('rabbit',p('rabbit','ribbon','robot','rocket')),listen('chicken',p('chicken','kitchen','ticket','pocket')),listen('pumpkin',p('pumpkin','napkin','blanket','basket')),listen('dentist',p('dentist','contest','absent','insect'))],
 rules:[concept('chicken：ck','ck 不拆開',['ck 不拆開','把 c 和 k 拆開'],'拼讀時如何處理 ck？','ck 兩字母表示 /k/ 一個音，chick｜en。','chicken'),concept('kitchen：tch','tch 不拆開',['tch 不拆開','把 t 和 ch 拆開'],'拼讀時如何處理 tch？','tch 三字母表示 /tʃ/ 一個音，kitch｜en。','kitchen'),concept('hundred：dr','dr 留在一起',['dr 留在一起','把 d 和 r 拆開'],'常見連綴該怎麼分？','hun｜dred，dr 留在下一塊一起讀。'),concept('problem','prob｜lem',['prob｜lem','pro｜blem'],'依本課拼讀分塊，哪一種保留前塊短 o？','prob｜lem 可提示前一母音是短 o；這不是唯一口語拍節寫法。')],
 chunks:[split('rabbit','rab|bit','點切點：雙子音拼讀分塊','rab｜bit，兩個 b 分開拼，但發音不重複。'),split('chicken','chick|en','點切點：保留 ck 整塊','chick｜en，不拆開 ck。'),split('kitchen','kitch|en','點切點：保留 tch 整塊','kitch｜en，不拆開 tch。'),split('pumpkin','pump|kin','點切點：長字拼讀分塊','pump｜kin，保留 p，不能拼成 pumkin。')],spell:['basket','sandwich','helmet','traffic']},
36:{focus:'複合字與不同母音規則混合：兩塊分讀再合起來。',tip:'先找已知字或拼讀塊：cup + cake、rain + bow。字尾 e 和母音組合不能任意拆開。',
 listen:[listen('rainbow',p('rainbow','raincoat','mailbox','snowman')),listen('cupcake',p('cupcake','pancake','baseball','football')),listen('inside',p('inside','outside','bedtime','daytime')),listen('mistake',p('mistake','escape','reptile','invite'))],
 rules:[concept('baseball：base','長 a',['短 a','長 a'],'第一塊的 a 發哪個音？','base 的字尾 e 不唸，a 發長音。','baseball'),concept('raincoat：rain、coat','ai 和 oa 都保留',['ai 和 oa 都保留','把 ai 拆開','把 oa 拆開'],'如何保留母音組合？','rain｜coat，ai 與 oa 各是一組。'),concept('bedtime：time','長 i',['短 i','長 i'],'第二塊的 i 發哪個音？','time 的字尾 e 不發音，i 發 /aɪ/。','bedtime'),concept('inside：side','長 i',['短 i','長 i'],'第二塊的 i 發哪個音？','inside 中的 side 發長 i。','inside')],
 chunks:[split('cupcake','cup|cake','點切點：找出複合字的兩塊','cup｜cake，是 cup 和 cake。'),split('rainbow','rain|bow','點切點：找出複合字的兩塊','rain｜bow，ai 與 ow 保留。'),split('raincoat','rain|coat','點切點：母音組合不拆開','rain｜coat，兩組母音留在各自拼讀塊。'),split('mistake','mis|take','點切點：閉音節加字尾 e','mis｜take，take 保留字尾 e。')],spell:['pancake','mailbox','snowman','football']},
37:{focus:'耳朵聽幾拍、找主要重音；再用拼字分塊讀三音節長字。',tip:'拍數是聽到的母音聲音，不是數母音字母；拼字分塊是另一件事。重音突出、其他音節輕帶，一些字連讀拍數會變。',
 listen:[listen('banana',p('banana','potato','tomato','cucumber')),listen('computer',p('dinosaur','animal','computer','remember')),listen('fantastic',p('fantastic','important','understand','yesterday')),listen('umbrella',p('pineapple','ladybug','butterfly','umbrella'))],
 rules:[concept('rain','1 拍',beats,'聽音拍節：這個字有幾拍？','rain 的 ai 是一個母音聲音，所以一拍。','rain'),concept('banana','3 拍',beats,'聽音拍節：這個字有幾拍？','三個母音聲音，ba-na-na 共三拍。','banana'),concept('fantastic','第 2 拍',stress,'聽完整字，主要重音在哪一拍？','fan-TAS-tic，主要重音在第二拍。','fantastic'),concept('dinosaur','第 1 拍',stress,'聽完整字，主要重音在哪一拍？','DI-no-saur，主要重音在第一拍。','dinosaur')],
 chunks:[split('banana','ba|nan|a','點兩個切點：拼讀分塊（不是拍音節）','拼字分塊 ba｜nan｜a；口語節拍示意 ba-na-na。'),split('fantastic','fan|tas|tic','點兩個切點：拼讀分塊（不是拍音節）','fan｜tas｜tic，主要重音在 tas。'),split('computer','com|pu|ter','點兩個切點：拼讀分塊（不是拍音節）','com｜pu｜ter，主要重音在第二拍。'),split('dinosaur','di|no|saur','點兩個切點：拼讀分塊（不是拍音節）','di｜no｜saur，aur 不任意拆開。')],spell:['tomato','potato','remember','umbrella']},
38:{focus:'單音節字總複習：長母音、子音組合、r 控制、其他母音。',tip:'先聽整字，想這個聲音可能有哪些拼法；同音詞必須用意思區分，不只靠音。',
 listen:[listen('cape',p('cap','cape','cake','cage')),listen('ship',p('ship','chip','sip','shop')),listen('sink',p('sing','sink','sin','wing')),listen('bird',p('bird','burn','barn','born'))],
 rules:[concept('catch：tch','1 個音',['1 個音','2 個音','3 個音'],'tch 表示幾個音？','tch 三個字母合起來表示一個 /tʃ/ 音。','catch'),concept('cube','像 mule（/juː/）',['像 mule（/juː/）','像 tube（/uː/）'],'u_e 在本字發哪個音？','cube 的 u 含 /j/ 音，發 /juː/。','cube'),concept('book','像 foot（/ʊ/）',['像 food（/uː/）','像 foot（/ʊ/）'],'oo 發哪一個音？','book 的 oo 發 /ʊ/。','book'),concept('kind：ind','長 i',['短 i','長 i'],'ind 的 i 發哪個音？','kind 中的 i 唸長 i。','kind')],
 chunks:[chunk('cape','cap','',['','e'],'e','cap 加 e 變成 cape。'),chunk('sea','s','',['ea','ee','e'],'ea','sea 是海，see 是看見。'),chunk('bird','b','d',['er','ir','ur','ar'],'ir','bird 的 ir 發 /ɝ/。'),chunk('night','n','t',['igh','ie','i','ai'],'igh','night 的 igh 整塊發長 i。')],spell:['road','rode','clap','moon']},
39:{focus:'長字聽寫四步：聽整字、數拍、做拼讀分塊、完整寫下。',tip:'聽音拍節與拼字分塊要分開。聽寫注意弱讀、雙子音與字尾，不把聽到的音直接當成拼法。',
 listen:[listen('rabbit',p('rabbit','ribbon','robot','rocket')),listen('pumpkin',p('pumpkin','napkin','blanket','basket')),listen('raincoat',p('raincoat','rainbow','mailbox','snowman')),listen('computer',p('computer','cucumber','animal','remember'))],
 rules:[concept('rabbit','2 拍',beats,'聽音拍節：共有幾拍？','rab-bit 兩拍。','rabbit'),concept('banana','3 拍',beats,'聽音拍節：共有幾拍？','ba-na-na 三拍。','banana'),concept('pumpkin','2 拍',beats,'聽音拍節：共有幾拍？','pump-kin 兩拍。','pumpkin'),concept('computer','3 拍',beats,'聽音拍節：共有幾拍？','com-pu-ter 三拍。','computer')],
 chunks:[split('rabbit','rab|bit','點切點：拼讀分塊','rab｜bit，雙 b 分塊不重複唸。'),split('raincoat','rain|coat','點切點：拼讀分塊','rain｜coat，不能拆開 ai 或 oa。'),split('remember','re|mem|ber','點兩個切點：拼讀分塊','re｜mem｜ber，主要重音在第二拍。'),split('fantastic','fan|tas|tic','點兩個切點：拼讀分塊','fan｜tas｜tic，主要重音在第二拍。')],spell:['basket','pumpkin','swimming','computer']},
40:{focus:'期末自主暖身與綜合練習，不是老師的正式期末過關。',tip:'複習已教的拼讀規則和詞義。正式的未教字題庫不進入這份學生練習。',
 listen:[listen('ship',p('ship','chip','sip','shop')),listen('bird',p('bird','burn','barn','born')),listen('rainbow',p('rainbow','raincoat','football','baseball')),listen('banana',p('banana','computer','fantastic','tomato'))],
 rules:[concept('catch：tch','1 個音',['1 個音','2 個音','3 個音'],'tch 表示幾個音？','tch 三個字母、一個 /tʃ/ 音。','catch'),concept('kind','長 i',['短 i','長 i'],'ind 的 i 發哪個音？','kind 的 i 發 /aɪ/。','kind'),concept('jumped：-ed','/t/ 不多一拍',['/t/ 不多一拍','/d/ 不多一拍','/ɪd/ 多一拍'],'字尾 -ed 怎麼唸？','jumped 的 -ed 發 /t/，不多一拍。','jumped'),concept('rain','1 拍',beats,'聽音拍節：共有幾拍？','rain 的 ai 是一個母音聲音，不是兩拍。','rain')],
 chunks:[split('chicken','chick|en','點切點：拼讀分塊','chick｜en，ck 不拆開。'),split('raincoat','rain|coat','點切點：拼讀分塊','rain｜coat，保留母音組合。'),split('banana','ba|nan|a','點兩個切點：拼讀分塊（非拍音節）','拼字分塊 ba｜nan｜a，口語節拍 ba-na-na。'),split('fantastic','fan|tas|tic','點兩個切點：拼讀分塊','fan｜tas｜tic，主要重音在第二拍。')],spell:['pumpkin','basket','swimming','remember']}
};
const glyphs=['♪','◇','＋','✎','◆'];
function station(name,i,items){if(items.length!==4)throw Error(name);return {name,glyph:glyphs[i],items}}
const lessons={};
for(let n=33;n<=40;n++){
 const g=grammar[n],l=curriculum[n];let last;
 if(n===38)last=[fill(s38[0],'snake',p('snake','snail','sheep','shark'),'The snake is on the cake. 蛇在蛋糕上。'),fill(s38[1],'queen',p('queen','king','girl','nurse'),'The queen has a green dress. 女王有一件綠洋裝。'),fill(s38[2],'goat',p('goat','cow','coat','toad'),'The goat is on the boat. 山羊在船上。'),fill(s38[7],'coin',p('coin','corn','cone','chain'),'I found a coin in the sand. 我在沙子裡找到一枚硬幣。')];
 else if(n===39)last=['dismiss','expect','insist','admit'].map(x=>dictation(x,true)); // subject/suspect have role-dependent stress; no isolated stress scoring.
 else if(n===40)last=[fill('The rabbit hid in the basket.','rabbit',p('rabbit','kitten','puppet','dinosaur'),'兔子藏在籃子裡。'),fill('The kitten is under the table.','kitten',p('kitten','rabbit','puppet','dinosaur'),'小貓在桌子下面。'),fill('We played baseball on Saturday.','baseball',p('baseball','football','tennis','basket'),'我們星期六打棒球。'),fill('The computer is on the desk.','computer',p('computer','laptop','tablet','ribbon'),'電腦在桌上。')];
 else {const ts=(n===35?['bandit','casket','hobnob','goblet']:l.trans.slice(0,4));last=ts.map(x=>listen(x,ts,'',true));}
 lessons[n]={title:l.t,focus:g.focus,tip:g.tip,stations:[station('聽音辨字',0,g.listen),station(n===37||n===39?'聽音拍節':'找規則',1,g.rules),station(n===34||n===38?'拼字工坊':'分塊工坊',2,g.chunks),station('完整聽寫',3,g.spell.map(x=>dictation(x))),station(n===38||n===40?'句子挑戰':n===39?'新字聽寫':'新字挑戰',4,last)]};
}
export {lessons};
const translations={
33:['小貓在最下面的階梯。','會發生什麼事？','金魚在浴缸裡！','我喜歡日落。','我們晚餐吃了瑪芬。','蜘蛛網在山頂。','我的筆電在桌上。','對布偶笑一笑！','我曾有八隻金魚。','那些女人很忙。','我會建造堡壘。','你能回答我嗎？','我常常曬傷。','這是不同的緞帶。','這樣夠嗎？'],
34:['我跳了起來並踢球。','我們在沙子裡玩。','她微笑並揮手。','媽媽打電話給我。','我洗了盤子。','孩子們為箱子上色。','他需要幫忙。','下雨了，所以我們等了一會兒。','我正在跳！','她正在做蛋糕。','狐狸藏在箱子裡。','我打開了箱子。','我們正在游泳池游泳。','飛機降落了。'],
35:['兔子吃了南瓜。','三明治在籃子裡。','我們在草地上野餐。','雞在廚房。','拿毯子來。','牙醫很親切。','孩子們打網球。','昆蟲在我的安全帽上。','我得到一百分！','交通很糟。','把仙人掌放在水桶裡。','我的票在口袋裡。','火箭很快。','這不是問題。'],
36:['我看見彩虹！','雪人有一頂帽子。','我們週末打棒球。','該睡覺了。','拿茶壺來。','我喜歡花生。','拿你的雨衣來。','信箱在外面。','這是個錯誤。','解釋給我聽。','我們可以逃出去！','夏天是我最喜歡的季節。','我邀請你來派對。','到裡面來！'],
37:['我吃了一根香蕉和一根小黃瓜。','我記得那隻恐龍。','太棒了！','昨天是星期六。','蝴蝶在鳳梨上。','我的家人在休假。','拿雨傘來。','我懂了。','火山很熱。','瓢蟲是昆蟲。','我喜歡馬鈴薯沙拉。','這個動物很大。','電腦很重要。','十二月很冷。'],
38:['蛇在蛋糕上。','女王有一件綠洋裝。','山羊在船上。','國王春天會唱歌。','鯊魚有尖牙。','牛在棕色穀倉裡。','鳥在蕨類上。','我在沙子裡找到一枚硬幣。','這孩子很友善。','把球丟給男孩。','綿羊吃了綠草。','夜晚很黑。'],
39:['兔子在籃子裡。','我記得日落。','小貓跳到毯子上。','我們星期六去野餐。','拿雨傘來。下雨了。','恐龍太棒了。','牙醫很忙。','我的家人打了棒球。']
};
const group=(name,list)=>({name,items:unique(list).map(word=>({word,meaning:w(word).meaning,family:name}))});
const revision=(k,filter=()=>true)=>group('第 '+k+' 堂複習',curriculum[k].fam.flatMap(f=>f[1]).filter(filter));
export function studyGroups(n){
 const l=curriculum[n],sentenceGroup={name:'句子練讀',sentence:true,items:l.sents.map((word,i)=>({word,meaning:translations[n]?.[i]||'試著跟著唸。',family:'句子練讀'}))};
 if(n===38)return [group('綜合單音節暖身',['cake','rain','ship','sink','bird','book','road','rode','kind','night','clap','moon']),...l.review.map(k=>revision(k,x=>beatCount(x)===1)).filter(g=>g.items.length),sentenceGroup];
 if(n===39)return [group('長字暖身',['rabbit','pumpkin','raincoat','computer','banana','remember','basket','swimming']),...l.review.map(k=>revision(k,x=>beatCount(x)>1)).filter(g=>g.items.length),sentenceGroup];
 if(n===40)return [group('期末綜合暖身（已教字）',['ship','bird','rainbow','banana','catch','kind','jumped','rain','chicken','raincoat','fantastic','pumpkin','basket','swimming','remember','computer','kitten','baseball']),...Object.keys(curriculum).map(Number).filter(k=>k<38&&curriculum[k].fam.length).map(k=>revision(k))];
 const gs=l.fam.map(([name,ws])=>group(name,ws)),taught=new Set(l.fam.flatMap(f=>f[1])),contrast=unique(l.sets.flat()).filter(x=>!taught.has(x));
 if(n===34)gs.unshift(group('複數 -s 對照',['cats','cups','hens','pigs','books','toys']));
 if(n===37)contrast.push('rain','cake');
 if(l.sight.length)gs.unshift(group('高頻字',l.sight));
 if(contrast.length)gs.push(group('對照練習',contrast));
 return [...gs,sentenceGroup];
}
