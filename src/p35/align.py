# 對齊器：把字的拼法和 CMU 美式發音對起來，並檢查每個拼法單位是否已教
import cmudict, re
CMU = cmudict.dict()
VOW = {'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}
CONS_L = set('bcdfghjklmnpqrstvwxyz')
VL = set('aeiou')
def base(p): return re.sub(r'\d','',p)
def st(p):
    m=re.search(r'\d',p); return int(m.group()) if m else None

# 單位表：(拼法, [音素序列], 開始堂, 種類, key)
# 音素寫法：'AE' 任何重音；'AH0' 指定重音
U = []
def u(g, phs, n, kind, key=None):
    for ph in phs: U.append((g, ph.split(), n, kind, key or g))
for c,p in [('b','B'),('d','D'),('f','F'),('h','HH'),('j','JH'),('k','K'),('l','L'),('m','M'),('n','N'),('p','P'),('r','R'),('t','T'),('v','V'),('w','W'),('z','Z')]:
    u(c,[p],1,'c')
u('c',['K'],1,'c'); u('g',['G'],1,'c'); u('s',['S'],1,'c'); u('s',['Z'],1,'c','s')
u('x',['K S'],1,'c'); u('y',['Y'],1,'c'); u('qu',['K W'],1,'c')
for g in ['ck','ll','ss','ff','zz']: u(g,[{'ck':'K','ll':'L','ss':'S','ff':'F','zz':'Z'}[g]],15,'c')
u('gg',['G'],9,'c'); u('dd',['D'],9,'c')
u('a',['AE'],9,'v'); u('e',['EH'],9,'v'); u('i',['IH'],9,'v'); u('o',['AA'],9,'v'); u('u',['AH1','AH2'],9,'v')
# 軟 c、g（第 19 堂），條件：後面是 e i y
u('c',['S'],19,'c','cs'); u('g',['JH'],19,'c','gj')
# 母音組合
u('ai',['EY'],20,'vl'); u('ay',['EY'],20,'vl'); u('ee',['IY'],21,'vl'); u('ea',['IY'],21,'vl')
u('oa',['OW'],22,'vl'); u('ow',['OW'],22,'vl'); u('ie',['AY'],22,'vl'); u('igh',['AY'],22,'vl')
# 二合字母
u('sh',['SH'],27,'c'); u('ch',['CH'],27,'c'); u('tch',['CH'],27,'c'); u('th',['TH'],27,'c'); u('th',['DH'],27,'c','th2')
u('wh',['W','HH W'],27,'c')
u('ng',['NG'],28,'c'); u('nk',['NG K'],28,'c'); u('n',['NG'],28,'c','n.ng')
u('all',['AO L','AA L'],29,'w'); u('ild',['AY L D'],29,'w'); u('ind',['AY N D'],29,'w'); u('old',['OW L D'],29,'w'); u('ost',['OW S T'],29,'w')
u('dge',['JH'],29,'c'); u('le',['AH0 L','L'],29,'w')
u('ar',['AA R'],30,'r'); u('or',['AO R'],30,'r'); u('ore',['AO R'],30,'r'); u('er',['ER'],30,'r'); u('ir',['ER'],30,'r'); u('ur',['ER'],30,'r')
u('ar',['ER0'],32,'r','ar.ə'); u('or',['ER0'],32,'r','or.ə')
u('oo',['UW'],31,'vl'); u('oo',['UH'],31,'vl','oo2'); u('ou',['AW'],31,'vl'); u('ow',['AW'],31,'vl','ow2')
u('oi',['OY'],31,'vl'); u('oy',['OY'],31,'vl'); u('au',['AO','AA'],31,'vl'); u('aw',['AO','AA'],31,'vl')
u('ed',['T'],34,'sfx','ed.t'); u('ed',['D'],34,'sfx','ed.d'); u('ed',['IH0 D','AH0 D'],34,'sfx','ed.id'); u('es',['IH0 Z','AH0 Z'],34,'sfx','es')
U.sort(key=lambda x:-len(x[0]))

LONG = {'a':['EY'],'e':['IY'],'i':['AY'],'o':['OW'],'u':['Y UW','UW']}
SPLITN = {'a':17,'i':17,'o':18,'u':18,'e':18}

def phmatch(pat, phones, j):
    if j+len(pat)>len(phones): return False
    for k,p in enumerate(pat):
        q=phones[j+k]
        if re.search(r'\d',p):
            if q!=p: return False
        elif base(q)!=p: return False
    return True

def align(word, phones, n):
    """回傳 [(拼法, [音素], 種類, key)]，'|' 為 ('|',[],'b','|')；失敗回 None"""
    L = word.lower()
    res=[]
    def nxt(i):  # 下一個不是 | 的字母
        while i<len(L) and L[i]=='|': i+=1
        return L[i] if i<len(L) else ''
    def chunkend(i): return i>=len(L) or L[i]=='|'
    def rec(i,j,silent,out):
        if i==len(L): return out if j==len(phones) else None
        ch=L[i]
        if ch=='|': return rec(i+1,j,silent,out+[('|',[],'b','|')])
        if i in silent:
            return rec(i+1,j,silent,out+[(ch,[],'x','e_')])
        cands=[]
        # 字尾 e 規則 V + C + e（字尾、| 前、或 s/d 結尾前）
        if ch in SPLITN and n>=SPLITN[ch] and i+2<len(L) and L[i+1] in CONS_L and L[i+1]!='x' and L[i+1]!='w' and L[i+1]!='y' and L[i+2]=='e':
            k=i+3
            ok = k==len(L) or L[k]=='|' or (L[k] in 'sd' and k+1==len(L))
            if ok:
                for ph in LONG[ch]:
                    cands.append((ch,ph.split(),'vl',ch+'_e'+(':ju' if ph=='Y UW' else ':u' if (ch=='u' and ph=='UW') else ''),{i+2}))
        # 開音節（音節或字的最後一個字母）
        if ch in VL and n>=23 and chunkend(i+1):
            for ph in LONG[ch]:
                cands.append((ch,ph.split(),'vl',ch+'.'+(':ju' if ph=='Y UW' else ':u' if (ch=='u' and ph=='UW') else ''),set()))
        if ch=='y' and n>=23 and chunkend(i+1) and i>0:
            cands.append(('y',['AY'],'vl','y.ai',set())); cands.append(('y',['IY'],'vl','y.i',set()))
        # 雙子音跨 |：第二個不發音
        if ch in CONS_L and i>=2 and L[i-1]=='|' and L[i-2]==ch and n>=23:
            cands.append((ch,[],'x','dbl',set()))
        # 不發音的字尾 e（第 19 堂起）：前面是子音，再前面不是單一短母音字母
        if ch=='e' and n>=19 and (i+1==len(L) or L[i+1]=='|' or (L[i+1]=='s' and i+2==len(L))) and out:
            prev=[o for o in out if o[2]!='b']
            if len(prev)>=2 and prev[-1][2]=='c' and not (prev[-2][2]=='v' and len(prev[-2][0])==1):
                cands.append(('e',[],'x','e.silent',set()))
        for g,phs,un,kind,key in U:
            if un>n or not L.startswith(g,i): continue
            if key in ('cs','gj') and nxt(i+1) not in ('e','i','y'): continue
            if key=='n.ng' and nxt(i+1) not in ('k','g'): continue
            if key=='ie' and not chunkend(i+2): continue
            if key in ('ed.t','ed.d','ed.id','es') and i+len(g)!=len(L): continue
            if key=='le' and i+2!=len(L): continue
            if key=='ore' and i+3!=len(L): continue
            if g in ('all','ild','ind','old','ost') and not (chunkend(i+len(g)) or L[i+len(g):] in ('ed','s','er')): continue
            if kind=='v' and g in VL and key in VL and phs and phs[0] in ('AH1','AH2'): pass
            cands.append((g,phs,kind,key,set()))
        # 弱讀：不重讀的母音 → ə／ɪ（第 23 堂起）
        if ch in VL and n>=23:
            cands.append((ch,['AH0'],'v','ə',set())); cands.append((ch,['IH0'],'v','ə',set()))
            if ch=='e' or ch=='i': cands.append((ch,['IY0'],'v','ə',set()))
        for g,ph,kind,key,sil in cands:
            if ph and not phmatch(ph,phones,j): continue
            # 弱讀只用在 0 重音
            if key in ('ə','ar.ə','or.ə') and ph and st(phones[j])!=0: continue
            r=rec(i+len(g),j+len(ph),silent|sil,out+[(g,phones[j:j+len(ph)],kind,key)])
            if r: return r
        return None
    return rec(0,0,frozenset(),[])

def prons(word, extra=None):
    w=word.lower().replace('|','')
    if extra and w in extra: return [extra[w].split()]
    return CMU.get(w,[])

def best(word, n, extra=None):
    for ph in prons(word, extra):
        r=align(word,ph,n)
        if r: return r,ph
    return None,None

IPA={'AA':'ɑ','AE':'æ','AO':'ɔ','AW':'aʊ','AY':'aɪ','B':'b','CH':'tʃ','D':'d','DH':'ð','EH':'ɛ','EY':'eɪ','F':'f','G':'g','HH':'h','IH':'ɪ','IY':'i','JH':'dʒ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','OW':'oʊ','OY':'ɔɪ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','UH':'ʊ','UW':'u','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
def ipa(phs):
    o=''
    for p in phs:
        b=base(p); s=st(p)
        if b=='AH': o+='ə' if s==0 else 'ʌ'
        elif b=='ER': o+='ɚ' if s==0 else 'ɝ'
        else: o+=IPA[b]
    return o
