/* ========== 資料 ========== */
/* 第 1 段圖卡字：字母 → [英文, 圖, 中文]。圖以 emoji 為主，沒有合適 emoji 的用 svg: 開頭的自繪圖 */
const B1W={
a:[['apple','🍎','蘋果'],['ant','🐜','螞蟻'],['alligator','🐊','短吻鱷'],['ax','🪓','斧頭']],
b:[['bag','👜','包包'],['bus','🚌','公車'],['bed','🛏️','床'],['banana','🍌','香蕉'],['bear','🐻','熊']],
c:[['cat','🐱','貓'],['cup','☕','杯子'],['car','🚗','汽車'],['cake','🎂','蛋糕'],['cow','🐄','乳牛']],
d:[['dad','👨‍👧','爸爸'],['duck','🦆','鴨子'],['dog','🐶','狗'],['door','🚪','門'],['drum','🥁','鼓']],
e:[['egg','🥚','蛋'],['elbow','💪','手肘'],['elephant','🐘','大象'],['elf','🧝','精靈'],['envelope','✉️','信封']],
f:[['fish','🐟','魚'],['fan','svg:fan','扇子'],['frog','🐸','青蛙'],['fire','🔥','火'],['foot','🦶','腳']],
g:[['goat','🐐','山羊'],['gum','svg:gum','口香糖'],['gift','🎁','禮物'],['girl','👧','女孩'],['guitar','🎸','吉他']],
h:[['hat','🎩','帽子'],['hen','🐔','母雞'],['horse','🐴','馬'],['house','🏠','房子'],['hand','✋','手']],
i:[['insect','🐞','昆蟲'],['igloo','svg:igloo','冰屋'],['inch','📏','英寸'],['ill','🤒','身體不舒服']],
j:[['jam','svg:jam','果醬'],['jet','✈️','噴射機'],['juice','🧃','果汁'],['jeans','👖','牛仔褲'],['jacket','🧥','夾克']],
k:[['kite','🪁','風箏'],['king','🤴','國王'],['key','🔑','鑰匙'],['kangaroo','🦘','袋鼠'],['koala','🐨','無尾熊']],
l:[['lion','🦁','獅子'],['leg','🦵','腿'],['leaf','🍃','葉子'],['lemon','🍋','檸檬'],['lock','🔒','鎖']],
m:[['moon','🌙','月亮'],['map','🗺️','地圖'],['milk','🥛','牛奶'],['monkey','🐒','猴子'],['mouse','🐭','老鼠']],
n:[['nose','👃','鼻子'],['net','🥅','網子'],['nut','🥜','堅果'],['nine','9️⃣','九']],
o:[['octopus','🐙','章魚'],['ox','🐂','公牛'],['otter','🦦','水獺']],
p:[['pig','🐷','豬'],['pen','🖊️','筆'],['pizza','🍕','披薩'],['panda','🐼','貓熊'],['pear','🍐','西洋梨']],
q:[['queen','👸','女王'],['quilt','svg:quilt','拼布被'],['question','❓','問題'],['quiet','🤫','安靜的']],
r:[['rabbit','🐰','兔子'],['red','🔴','紅色'],['robot','🤖','機器人'],['rocket','🚀','火箭'],['ring','💍','戒指']],
s:[['sun','☀️','太陽'],['six','6️⃣','六'],['sock','🧦','襪子'],['snake','🐍','蛇'],['star','⭐','星星']],
t:[['tiger','🐯','老虎'],['ten','🔟','十'],['tent','⛺','帳篷'],['tomato','🍅','番茄'],['tree','🌳','樹']],
u:[['umbrella','☂️','雨傘'],['up','⬆️','上面'],['uncle','🧔','叔叔']],
v:[['van','🚐','廂型車'],['vest','🦺','背心'],['violin','🎻','小提琴'],['volcano','🌋','火山']],
w:[['web','🕸️','蜘蛛網'],['wig','svg:wig','假髮'],['watch','⌚','手錶'],['wolf','🐺','狼'],['wave','🌊','海浪']],
x:[['fox','🦊','狐狸'],['box','📦','盒子'],['taxi','🚕','計程車']],
y:[['yo-yo','🪀','溜溜球'],['yellow','🟡','黃色'],['yarn','🧶','毛線']],
z:[['zebra','🦓','斑馬'],['zip','svg:zip','拉鍊'],['zero','0️⃣','零'],['zombie','🧟','殭屍']]
};
const NAMES={a:'eɪ',b:'bi',c:'si',d:'di',e:'i',f:'ɛf',g:'dʒi',h:'eɪtʃ',i:'aɪ',j:'dʒeɪ',k:'keɪ',l:'ɛl',m:'ɛm',n:'ɛn',o:'o',p:'pi',q:'kju',r:'ɑr',s:'ɛs',t:'ti',u:'ju',v:'vi',w:'ˈdʌbəlju',x:'ɛks',y:'waɪ',z:'zi'};
const SND={a:'æ',b:'b',c:'k',d:'d',e:'ɛ',f:'f',g:'g',h:'h',i:'ɪ',j:'dʒ',k:'k',l:'l',m:'m',n:'n',o:'ɑ',p:'p',q:'kw',r:'r',s:'s',t:'t',u:'ʌ',v:'v',w:'w',x:'ks',y:'j',z:'z'};
const LET='abcdefghijklmnopqrstuvwxyz'.split('').map(l=>({l,U:l.toUpperCase(),name:NAMES[l],snd:SND[l],vow:'aeiou'.includes(l),words:B1W[l],kw:B1W[l][0][0],pic:B1W[l][0][1]}));
const LMAP=Object.fromEntries(LET.map(x=>[x.l,x]));
const CONF=[['b','d','bed 這個字：b 在左、d 在右，像床頭和床尾'],['p','q','q 後面幾乎都跟著 u，一起唸 /kw/'],['m','n','m 有兩座山，n 只有一座'],['g','j','g 唸 /g/（goat），j 唸 /dʒ/（juice）']];

/* 第 2 段字義：英文 中文 [圖] 用 | 分開 */
const Z2=`cat 貓 🐱|hat 帽子 🎩|mat 墊子|bat 蝙蝠、球棒 🦇|sat 坐（過去式）|rat 大老鼠 🐀|fat 胖的|pat 輕拍|man 男人 👨|fan 扇子 svg:fan|pan 平底鍋 🍳|can 罐子；能夠 🥫|ran 跑（過去式）|van 廂型車 🚐|map 地圖 🗺️|cap 鴨舌帽 🧢|tap 輕敲；水龍頭|nap 小睡 😴|gap 縫隙|lap 膝上（坐著時的大腿）|dad 爸爸 👨‍👧|pad 墊子；便條本|sad 難過的 😢|bad 壞的|had 有（過去式）|mad 生氣的 😠|bag 包包 👜|tag 標籤；鬼抓人 🏷️|wag 搖（尾巴）|rag 抹布|ham 火腿 🍖|jam 果醬 svg:jam|ram 公羊 🐏|yam 番薯 🍠|`+
`pet 寵物 🐕|net 網子 🥅|jet 噴射機 ✈️|set 一組；放好|get 得到|let 讓|met 遇見（過去式）|wet 濕的 💦|vet 獸醫|pen 筆 🖊️|ten 十 🔟|hen 母雞 🐔|men 男人們|bed 床 🛏️|red 紅色 🔴|fed 餵（過去式）|led 帶領（過去式）|leg 腿 🦵|peg 掛勾；曬衣夾|web 蜘蛛網 🕸️|yes 是的 ✅|`+
`sit 坐 🪑|hit 打|kit 一套工具|bit 一點點|pit 坑洞|pin 大頭針 📌|win 贏 🏆|tin 錫罐|bin 垃圾桶 🗑️|pig 豬 🐷|big 大的|wig 假髮 svg:wig|dig 挖|zip 拉鍊 svg:zip|lip 嘴唇 👄|tip 尖端；小費|hip 臀部|dip 沾一下|sip 小口喝|kid 小孩 🧒|lid 蓋子|did 做（過去式）|six 六 6️⃣|mix 混合|fix 修理 🔧|in 在…裡面|`+
`hot 熱的 🥵|pot 鍋子 🍲|dot 點 ⚫|got 得到（過去式）|not 不|lot 很多|mop 拖把|top 頂端；陀螺|hop 單腳跳|pop 砰的一聲 🎈|box 盒子 📦|fox 狐狸 🦊|ox 公牛 🐂|job 工作|rob 搶劫|on 在…上面|`+
`nut 堅果 🥜|cut 切 ✂️|hut 小屋 🛖|but 但是|sun 太陽 ☀️|run 跑 🏃|fun 好玩|bun 小圓麵包 🍞|bug 蟲 🐛|hug 擁抱 🤗|mug 馬克杯|tug 用力拉|rug 小地毯|tub 浴缸 🛁|cub 幼獸|rub 摩擦|gum 口香糖 svg:gum|hum 哼歌|cup 杯子 ☕|up 上面 ⬆️|pup 小狗|mud 泥巴|bud 花苞 🌱|bus 公車 🚌|us 我們|`+
`cot 小床；行軍床|cats 貓（很多隻）|hats 帽子（很多頂）|cups 杯子（很多個）|maps 地圖（很多張）|pots 鍋子（很多個）|nuts 堅果（很多顆）|pigs 豬（很多隻）|bugs 蟲（很多隻）|pens 筆（很多枝）|beds 床（很多張）|kids 小孩（很多個）|bags 包包（很多個）|hens 母雞（很多隻）|`+
`bell 鈴鐺 🔔|tell 告訴|hill 小山 ⛰️|fill 裝滿|doll 洋娃娃|yell 大叫 📢|fell 跌倒（過去式）|bill 帳單 🧾|well 很好地；井|will 將會|kiss 親吻 💋|miss 想念；錯過|mess 一團亂|hiss 嘶嘶聲|pass 傳；通過|less 比較少|puff 噴；一陣（煙）|cuff 袖口|duck 鴨子 🦆|sock 襪子 🧦|back 背；後面|neck 脖子|kick 踢|sick 生病的 🤢|rock 石頭 🪨|luck 運氣 🍀|pick 挑選|lock 鎖 🔒|sack 布袋|rack 架子|tack 圖釘|tick 打勾 ✔️|`+
`the 這個、那個（特定的）|a 一個|I 我|you 你、你們|is 是（他、她、它）|was 是（過去式）|of …的|to 到、向|said 說（過去式）|are 是（你、你們、他們）`;
const ZH={},PIC={};
Z2.split('|').forEach(s=>{const p=s.trim().split(' ');ZH[p[0]]=p[1];if(p[2])PIC[p[0]]=p[2]});
Object.values(B1W).flat().forEach(([w,pic,zh])=>{if(!ZH[w])ZH[w]=zh;if(!PIC[w])PIC[w]=pic});
const PLZ=['pigs','bugs','pens','beds','kids','bags','hens'];/* 字尾 s 唸 /z/ */
const SIGHT=['the','a','I','you','is','was','of','to','said','are'];
const POOL_TEST=['tan','sag','jab','wax','hem','keg','bib','rim','lit','cob','mob','rot','pun','dug','sub','pack','deck','lick','dock','sell','mill','mass','fuss','buff','nab','dab','zap','wed','fib','tot','lob','nub','yum','dud','nick','hull','muff'];

const FLOW1=[['快閃複習','5 分','快閃（範圍選「已學全部」）'],['新字母','10 分','字母卡：大小寫、字母名、字母音'],['圖卡與中文意思','15 分','圖卡'],['易混與找字母','10 分','聽音找字母'],['遊戲','15 分','連連看、聽音找圖'],['書寫練習','15 分','寫字板：先描再自己寫'],['聽音找字','10 分','聽音找字母（聽字母名）、聽音拼寫（聽字母音點字母）'],['作業','10 分','描寫本堂字母，回家說圖卡字給家人聽']];
const FLOW2=[['快閃複習','5 分','快閃（範圍選「已學全部」）'],['新規則','10 分','拼讀板'],['圖卡與中文意思','15 分','圖卡'],['換一個字母','10 分','換一個字母'],['遊戲','15 分','連連看、聽音找圖、聽音選字'],['書寫練習','15 分','寫字板'],['聽音拼寫與聽寫','10 分','聽音拼寫，再用紙筆聽寫'],['新字遷移與作業','10 分','新字遷移，回家用 VocabMaster 複習']];

const A1=['letters','cards','write','match','hearL','spell','hearP','flash'];
const A2=['cards','blend','ladder','write','match','listen','spell','hearP','flash','sents','dict','transfer'];
const LS=[
{n:1,b:1,t:'A B C D',letters:'abcd',acts:A1,
 goal:'認得 A B C D 的大小寫，說出字母名和字母音，認識 18 個圖卡字和中文。',
 how:['先分清字母名和字母音：A 的名字是 /eɪ/，在 apple 裡發 /æ/。拼讀用的是字母音。','字母卡的「播放字母音」有內建預設音，老師也可以錄自己的聲音取代；電腦語音只唸字母名和單字。','寫字板先描大寫再描小寫，注意 b、d 的方向。'],
 err:['子音後面多加「ㄜ」：/b/ 唸成「ㄅㄜ」。要短而乾淨。','c 這一段只教 /k/，c 唸 /s/（如 city）留到第 19 堂。']},
{n:2,b:1,t:'E F G H',letters:'efgh',acts:A1,
 goal:'認得 E F G H 的大小寫和字母音，認識 20 個圖卡字和中文。',
 how:['/ɛ/ 嘴巴比 /æ/ 小一點；egg、elbow 開頭都是 /ɛ/。','g 這一段只教 /g/（goat、gift），g 唸 /dʒ/ 留到第 19 堂。','/f/ 上排牙齒輕咬下唇吹氣；/h/ 只有氣。'],
 err:['/f/ 唸成「ㄈㄨ」。','girl、gift 的 g 唸成 /dʒ/。']},
{n:3,b:1,t:'I J K L',letters:'ijkl',acts:A1,
 goal:'認得 I J K L 的大小寫和字母音，認識 19 個圖卡字和中文。',
 how:['/ɪ/ 短短的，不要拉長成「一」。','j 是 /dʒ/，像「居」的開頭，不是 /j/。','k 和 c 都唸 /k/，怎麼選字母在第 15 堂教。'],
 err:['j 唸成「耶」。','l 在字尾（ill）舌尖要頂上排牙齦。']},
{n:4,b:1,t:'M N O P',letters:'mnop',acts:A1,
 goal:'認得 M N O P 的大小寫和字母音，認識 17 個圖卡字和中文。',
 how:['/ɑ/ 嘴巴張大，像看醫生說「啊」。','/m/、/n/ 都從鼻子出聲：/m/ 閉嘴，/n/ 舌尖頂上牙齦。','/p/ 是氣音，手放嘴前感覺有一口氣。'],
 err:['m 和 n 寫錯山數。','octopus 唸成「歐」開頭。']},
{n:5,b:1,t:'Q R S T',letters:'qrst',acts:A1,
 goal:'認得 Q R S T 的大小寫和字母音，認識 19 個圖卡字和中文。',
 how:['q 後面幾乎都跟著 u，qu 一起唸 /kw/。','/r/ 嘴唇圓、舌頭往後捲，不碰上顎。','/s/ 是蛇的聲音，不要加「ㄙㄨ」。'],
 err:['q 單獨唸成 /k/。','/r/ 唸成「ㄖ」或「ㄌ」。']},
{n:6,b:1,t:'U V W X',letters:'uvwx',acts:A1,
 goal:'認得 U V W X 的大小寫和字母音，知道 x 在字尾唸 /ks/。',
 how:['/ʌ/ 嘴巴放鬆、短短的，接近「ㄜ」。','/v/ 和 /f/ 嘴型一樣，/v/ 喉嚨會震動。','x 很少在字首，fox、box、taxi 的 x 唸 /ks/，所以聽音找字母不出 x。'],
 err:['/v/ 唸成 /b/ 或 /w/。','w 的字母名唸太快聽不清楚：double-u。']},
{n:7,b:1,t:'Y Z 與大小寫、易混字母',letters:'yz',acts:['letters','cards','confuse','write','match','hearL','spell','hearP','flash'],
 goal:'認得 Y Z；26 個字母大小寫配對正確；分清 b／d、p／q、m／n、g／j。',
 how:['連連看選「大寫 ↔ 小寫」、範圍選「已學全部」做全部 26 個字母。','易混字母兩兩並排，請學生用手指在空中寫一次再說音。','/j/ 是 yes 的開頭，不是 j 的 /dʒ/。'],
 err:['b 和 d、p 和 q 寫反。','y 開頭唸成「歪」（那是字母名）。']},
{n:8,b:1,t:'複習與第 1 段過關',letters:'abcdefghijklmnopqrstuvwxyz',acts:['test1','match','hearL','spell','hearP','flash','write'],
 goal:'大小寫配對 26 對 24、看字母說音 26 對 22、聽字找開頭字母 10 對 8、默寫 a～z 對 24，四項都過才進第 2 段。',
 how:['大小寫配對、看字母說音一對一做，老師按對或錯。','默寫 a～z 全班一起寫在紙上，老師改完填答對個數。','結果按「複製結果」貼進紀錄表或教室日誌。'],
 err:['沒過的學生只重練沒過的項目，不卡全班進度。']},

{n:9,b:2,t:'短 a',acts:A2,
 fam:[['-at',['cat','hat','mat','bat','sat','rat','fat','pat']],['-an',['man','fan','pan','can','ran','van']],['-ap',['map','cap','tap','nap','gap','lap']],['-ad',['dad','pad','sad','bad','had','mad']],['-ag',['bag','tag','wag','rag']],['-am',['ham','jam','ram','yam']]],
 trans:['cab','lad','sap','nag','dam','tab'],
 ladders:[['cat','hat','had','dad','mad','man','fan','fat','sat','rat','ran','can','cap','map','nap','tap','tag','bag','wag']],
 sents:['The cat is sad.','A fat cat had a nap.','A rat had a map.','The rat sat.','Dad can pat the cat.','The man had a fan.','Sam had a ham.','A cat can nap.','The cat had a hat.','Dad ran to the van.'],
 goal:'讀出並拼出短 a /æ/ 的三字母字（子音＋母音＋子音），知道 34 個字的中文。',
 how:['母音夾在兩個子音中間，通常唸短音。','/æ/：嘴巴張大、嘴角往兩邊拉。','拼讀板：老師指著每一格帶唸字母音，再按「連起來唸」。'],
 err:['/æ/ 唸成「ㄝ」。','唸成兩段「c…at」不連起來。']},
{n:10,b:2,t:'短 e',acts:A2,
 fam:[['-et',['pet','net','jet','set','get','let','met','wet','vet']],['-en',['pen','ten','hen','men']],['-ed',['bed','red','fed','led']],['-eg',['leg','peg']],['其他',['web','yes']]],
 trans:['den','pep','bet','beg','yet'],
 ladders:[['cat','bat','bad','bed','red','led','leg','peg','pet','pen','pan','man','map','cap','tap','tag','bag','wag'],['sat','set','get','jet','net','pet','pen','ten','hen','men'],['fan','fat','hat','ham','jam','ram','rat','rag','tag','tap','nap','map','mat','met','let','led','fed','bed','bad','bat','pat','pet','wet']],
 sents:['Dad had a red bag.','The hen is red.','Dad can pet the cat.','The man had a red hat.','Dad can get a pen.','Pam can pat the hen.','Ted had a red bed.','Meg can get the net.','The jet is wet.','Ten men sat.'],
 goal:'讀出並拼出短 e /ɛ/ 的字，a、e 混在一起也分得清。',
 how:['/ɛ/ 嘴巴比 /æ/ 小一點，嘴角不用拉那麼開。','換一個字母這一堂會 a、e 交替，例如 bad → bed。','聽音選字專門練 pan／pen、bad／bed、man／men。'],
 err:['/æ/ 和 /ɛ/ 分不清（bad／bed），請學生看老師嘴型。','yes 唸成「耶斯」。']},
{n:11,b:2,t:'短 i',acts:A2,
 fam:[['-it',['sit','hit','kit','bit','pit']],['-in',['pin','win','tin','bin','in']],['-ig',['pig','big','wig','dig']],['-ip',['zip','lip','tip','hip','dip','sip']],['-id',['kid','lid','did']],['-ix',['six','mix','fix']]],
 trans:['fin','hid','rip','fit','fig','nip','rib','jig'],
 ladders:[['sit','hit','kit','kid','lid','lip','hip','dip','sip','zip','tip','tin','pin','win','wig','big','pig','dig'],['pig','peg','pet','pit','pin','pen','ten','tin','tip','tap','map','mat','sat','sit','set','net','pet','pat']],
 sents:['The pig is big.','The kid can sit.','A pig can dig.','Tim hit the bin.','The lid is big.','Dad can fix the bin.','The kid had a big wig.','Sit in the van.','Kim can win.','The pen is in the bag.'],
 goal:'讀出並拼出短 i /ɪ/ 的字，知道 x 在字尾唸 /ks/。',
 how:['/ɪ/ 短短的，嘴巴微開，不要拉長成「一」。','six、mix、fix 的 x 是兩個音 /ks/。','第二串換字會 a、e、i 交替。'],
 err:['sit 唸成 seat（短 i 拉長）。','pin／pen 分不清。']},
{n:12,b:2,t:'短 o',acts:A2,
 fam:[['-ot',['hot','pot','dot','got','not','lot']],['-op',['mop','top','hop','pop']],['-ox',['box','fox','ox']],['-ob',['job','rob']],['常用小字',['on']]],
 trans:['cop','jot','sob','nod','pod'],
 ladders:[['sit','hit','hot','pot','pit','pin','tin','tip','top','mop','hop','hip','zip','lip','lid','kid'],['mix','six','sit','kit','kid','lid','lip','dip','hip','hit','hot','got','dot','pot','pit','pin','bin','win','tin']],
 sents:['A fox is in a box.','Tim can hop.','The pot is hot.','The lid is on the pot.','The kid hit the box.','A fox got a big hat.','Kim sat on the big bin.','Mom got a mop.','Dad got the job.','The cat is on top of the box.'],
 goal:'讀出並拼出短 o /ɑ/ 的字，i 和 o 混在一起也唸得對。',
 how:['/ɑ/ 嘴巴張大，像看醫生時說「啊」。','美式英語的 dog、log、fog、off、boss 唸 /ɔ/，不放進短 o 字表，學生問到時說明即可。','換一個字母這一堂 i、o 交替：hit → hot。'],
 err:['/ɑ/ 唸成「歐」。','hot／hut 分不清（第 13、14 堂會再練）。']},
{n:13,b:2,t:'短 u',acts:A2,
 fam:[['-ut',['nut','cut','hut','but']],['-un',['sun','run','fun','bun']],['-ug',['bug','hug','mug','tug','rug']],['-ub',['tub','cub','rub']],['-um',['gum','hum']],['-up',['cup','up','pup']],['-ud',['mud','bud']],['-us',['bus','us']]],
 trans:['hub','sum','jug','lug','rut','jut'],
 ladders:[['sun','fun','fan','fat','hat','hut','nut','cut','cub','tub','tug','mug','mud','bud','bus']],
 sents:['The bug is on the mug.','A cub can run in the sun.','Gus had a big cup.','Ted sat in the tub.','The bus is red.','The sun is up.','A bug can hug a cub.','Gum is fun.','Mom can cut the nut.','The pig is in the mud.'],
 goal:'讀出並拼出短 u /ʌ/ 的字。',
 how:['/ʌ/ 嘴巴放鬆、短短的，接近「ㄜ」。','up、us 只有兩個字母，母音在前面也唸短音。','句子裡的 the、a、is、to 是高頻字，第 16 堂會整理。'],
 err:['/ʌ/ 和 /ɑ/ 混淆（cup／cop、hut／hot）。','bus 的 u 唸成「烏」。']},
{n:14,b:2,t:'五個短母音對比、字尾加 -s',acts:['cards','blend','ladder','write','match','listen','spell','hearP','flash','sents','dict','transfer'],
 fam:[['對比',['cot']],['加 -s 唸 /s/',['cats','hats','cups','maps','pots','nuts']],['加 -s 唸 /z/',['pigs','bugs','pens','beds','kids','bags','hens']]],
 sets:[['hat','hit','hot','hut'],['bag','big','bug'],['pan','pen','pin'],['cap','cup'],['bed','bud','bad'],['sit','sat','set'],['cut','cat','cot'],['mud','mad']],
 trans:['fad','wit','gut','yap','vat'],
 ladders:[['hat','hit','hot','hut','nut','cut','cup','cub','tub','tug','hug','bug','big','bag','bad','bed','bud']],
 sents:['The cats sat.','Six pigs dig.','The bugs are on the cups.','Ten hens ran.','I can get six cups.','The kids had hats.','The pens are in the bag.','Mom had ten pots.','The maps are in the box.','The nuts are in the cup.'],
 goal:'五個短母音混在一起唸得對；會讀、會寫加 -s 的複數字。',
 how:['聽音選字這一堂出對比組：hat／hit／hot／hut、bag／big／bug，請學生指著母音唸。','加 -s：前面是 /t/、/p/、/k/ 這類氣音，s 唸 /s/（cats）；其他唸 /z/（pigs）。','拼讀板的複數字，最後一格的音標會顯示 /s/ 或 /z/。'],
 err:['只看第一個字母就猜字。','複數忘了加 s，或 pigs 唸成 /pɪgs/。']},
{n:15,b:2,t:'-ll、-ss、-ff、-ck 與 c、k、ck',acts:['cards','blend','ladder','kspell','write','match','listen','spell','hearP','flash','sents','dict','transfer'],
 fam:[['-ll',['bell','tell','hill','fill','doll','yell','fell','bill','well','will']],['-ss',['kiss','miss','mess','hiss','pass','less']],['-ff',['puff','cuff']],['-ck',['duck','sock','back','neck','kick','sick','rock','luck','pick','lock','sack','rack','tack','tick']]],
 trans:['huff','tuck','dull','pill','peck','mock'],
 ladders:[['back','sack','sick','sock','rock','rack','tack','tick','kick','kiss','miss','mess'],['bell','bill','hill','fill','fell','tell','yell']],
 kitems:[['cat','c'],['kid','k'],['back','ck'],['cup','c'],['kit','k'],['neck','ck'],['cot','c'],['sick','ck'],['kin','k'],['luck','ck'],['cut','c'],['cod','c'],['can','c'],['cub','c'],['cap','c'],['kiss','k'],['rock','ck'],['duck','ck'],['sock','ck'],['pick','ck']],
 sents:['The duck is in the mud.','A doll is on the hill.','Jack can kick.','Ted can tell Mom.','Kim can kick the rock.','Ted fell on the rock.','The sock is in the sack.','Pass the cup to Dad.','The cat can hiss.','Mom can yell, "Get the bus!"'],
 goal:'讀出 -ll、-ss、-ff、-ck 結尾的字；聽到 /k/ 會選 c、k 或 ck。',
 how:['短母音後面的 f、l、s 常常雙寫：puff、bell、kiss。兩個字母只發一個音。','短母音後面的 /k/ 寫 ck：duck、back。','開頭的 /k/：a、o、u 前面寫 c（cat、cot、cup），e、i 前面寫 k（keg、kid）。'],
 err:['聽寫寫成 duk、bel、kis。','把 ck 唸成兩個 /k/。','all、ball 的 a 不是短 a，這一段不教；off、boss 美式唸 /ɔ/，不放字表。']},
{n:16,b:2,t:'高頻字、句子與第 2 段過關',acts:['sight','sents','match','listen','spell','flash','dict','transfer','test2'],
 sents:['The cat was on the bed.','You are in a big box.','I said, "The sun is hot."','The top of the box is red.','I can run to the bus.','Are you in the hut?','I was sick in bed.','You said, "Hop to the mat!"','The bug was in the cup.','The bell is on top of the hill.','Are you sad?','Mom said, "Get on the bus!"','The duck was in the mud.','You can sit on the bed.'],
 transS:['Pam had a red cap.','Ken can hug the pup.','The fox sat on a box.','Jen was in the mud.','You are a big kid.','Jen can rub the pup.','Kim will sit on the rug.','Ted got a fig.','The yam is hot.'],
 goal:'整字認出 10 個高頻字；過關：看字唸 10 對 8、聽寫 10 對 7、新字遷移 5 對 3、看英文說中文 20 對 16。',
 how:['高頻字整字記，不拆音：said、was、of、are 都不照規則唸。','讀句子三步：先讀字、再指著字讀、最後整句順順讀。','過關結果按「複製結果」貼進紀錄表。'],
 err:['said 唸成 /seɪd/（正確是 /sɛd/）。','of 唸成 /ɔf/，正確是 /əv/。','沒過的項目重練後再考，不卡全班進度。']}
];
/* 字母卡口型提示（自編，美式發音） */
const MOUTH={
a:'嘴巴張大，嘴角往兩邊拉，舌頭平放在下面；比注音「ㄝ」張得更開。喉嚨會震動。',
b:'雙唇閉緊，輕輕彈開。喉嚨要震動，聲音短，不要拖成「ㄅㄜ」。',
c:'舌頭後段頂住上顎後方，擋住氣再放開。喉嚨不震動，聲音短。',
d:'舌尖頂住上排牙齒後面的牙齦，再放開。喉嚨要震動，聲音短。',
e:'嘴巴半開，嘴角稍微往兩邊，像注音「ㄝ」。喉嚨會震動。',
f:'上排牙齒輕碰下唇，從縫裡吹氣。喉嚨不震動。',
g:'舌頭後段頂住上顎後方，再放開。喉嚨要震動，聲音短。',
h:'嘴巴微開，輕輕哈一口氣，像冬天哈氣暖手。比注音「ㄏ」更輕，喉嚨不震動。',
i:'嘴巴微開、嘴角放鬆，舌頭在前面偏高，聲音短短的。喉嚨會震動。',
j:'嘴唇稍微往前嘟，舌頭前段貼住上排牙齦後方，再放開。喉嚨要震動。',
k:'和 c 一樣：舌頭後段頂住上顎後方，擋住氣再放開。喉嚨不震動，聲音短。',
l:'舌尖頂住上排牙齒後面的牙齦，聲音從舌頭兩邊出來。喉嚨會震動。',
m:'雙唇閉起來，聲音從鼻子出來，摸鼻子會感覺震動。',
n:'嘴巴微開，舌尖頂住上排牙齒後面，聲音從鼻子出來。',
o:'嘴巴張大，嘴唇不要嘟，下巴往下，像看醫生時說「啊」。喉嚨會震動。',
p:'雙唇閉緊，噴一口氣彈開，手放嘴前感覺得到氣。喉嚨不震動。',
q:'q 和 u 一起唸：先做 /k/，嘴唇同時嘟圓，馬上接 /w/。',
r:'嘴唇稍微嘟圓，舌尖往上翹但不碰到上面。喉嚨會震動。',
s:'上下牙齒輕輕靠攏，嘴角往兩邊，吹出蛇的「嘶」聲。喉嚨不震動。',
t:'舌尖頂住上排牙齒後面的牙齦，噴氣彈開。喉嚨不震動，聲音短。',
u:'嘴巴自然半開、嘴唇放鬆，發短短的「ㄜ」，下巴比唸 o 時高一點。喉嚨會震動。',
v:'嘴型和 f 一樣，上排牙齒輕碰下唇，但喉嚨要震動，下唇會麻麻的。',
w:'嘴唇先嘟圓往前，再很快張開滑到下一個音。喉嚨會震動。',
x:'先發 /k/，馬上接 /s/，兩個音連在一起。喉嚨不震動。',
y:'嘴角往兩邊拉，舌頭中間抬高靠近上顎，再滑到下一個音。喉嚨會震動。',
z:'嘴型和 s 一樣，但喉嚨要震動，像蜜蜂「zzz」。'};
