import re as _re
SEP=_re.compile(r'\|(?![A-Za-z])|(?<![A-Za-z])\|')  # 分隔「怎麼教」各點；V|CV、ba|nan|a 這種字母中間的 | 不切
import re, json, sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,HERE)
from align import best, ipa, prons, CMU, base, st
P2=json.load(open(os.path.join(HERE,'p2dump.json')))
EXTRA={'saturday':'S AE1 T ER0 D EY2','pinecone':'P AY1 N K OW2 N','yesterday':'Y EH1 S T ER0 D EY2','holiday':'HH AA1 L AH0 D EY2'}
NAMES={'kate','mike','jane','dave','pete','rose','luke','june','jake','mom','dad','kim','ted','pam','ken','jen','jack'}

def parse(fn):
    LS=[];L=None;fam=None
    for raw in open(fn,encoding='utf8'):
        line=raw.rstrip('\n').strip()
        if not line: continue
        if line.startswith('# '):
            n,t=line[2:].split('|',1);L={'n':int(n),'t':t.strip(),'fam':[],'sets':[],'ladders':[],'sorts':[],'sortx':[],'syll':False,'trans':[],'sents':[],'transS':[],'review':[],'sight':[],'snd':[],'goal':'','how':[],'err':[]};LS.append(L);fam=None;continue
        if line.startswith('## '):
            fam=[line[3:].strip(),[]];L['fam'].append(fam);continue
        if line.startswith('@'):
            k,_,v=line[1:].partition(' ');v=v.strip();fam=None
            if k=='snd':L['snd']+=v.split()
            elif k=='contrast':L['sets']+=[g.split() for g in v.split('|') if g.strip()]
            elif k=='ladder':L['ladders'].append(v.split())
            elif k=='sort':L['sorts']+=v.split()
            elif k=='sortx':
                sid,rest=v.split(' ',1);parts=rest.split('|');cats=[]
                for p in parts[1:]:
                    nm,ws=p.split('：',1);cats.append([nm,ws.split()])
                L['sortx'].append({'id':sid,'title':parts[0],'cats':cats})
            elif k=='syll':L['syll']=True
            elif k=='trans':L['trans']+=v.split()
            elif k=='sent':L['sents'].append(v)
            elif k=='transS':L['transS']+=v.split('|')
            elif k=='review':L['review']+=[int(x) for x in v.split()]
            elif k=='sight':L['sight']+=v.split()
            elif k=='goal':L['goal']=v
            elif k=='how':L['how']=SEP.split(v)
            elif k=='err':L['err']=SEP.split(v)
            else: print('未知指令',k)
            continue
        if fam is None: print('字不在家族裡',L['n'],line);continue
        p=line.split(' ')
        fam[1].append([p[0],p[1] if len(p)>1 else '',p[2] if len(p)>2 else ''])
    for L in LS: L['fam']=[f for f in L['fam'] if f[1]]
    return LS

LS=parse(os.path.join(HERE,'c3.txt'))+parse(os.path.join(HERE,'c4.txt'))+parse(os.path.join(HERE,'c5.txt'))
for L in LS: L['b']=3 if L['n']<=24 else 4 if L['n']<=32 else 5
BYN={L['n']:L for L in LS}
W={}   # word(with |) -> [zh,pic,lesson]
for L in LS:
    for f in L['fam']:
        for w,zh,pic in f[1]:
            if w in W: print('重複',w,L['n'],W[w][2])
            W[w]=[zh,pic,L['n']]
KEY={w.replace('|','').lower():w for w in W}
SIGHTN={}
for s in P2['SIGHT']: SIGHTN[s.lower()]=16
for L in LS:
    for s in L['sight']: SIGHTN[s]=L['n']
errs=[]
SEG={}
import itertools
VOWB=('AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW')
def autosplit(w,n):
    """沒有 | 的多音節字：試所有切法"""
    k=w.lower()
    if k in KEY: w=KEY[k]
    if '|' in w: return best(w,n,EXTRA)
    r,ph=best(w,n,EXTRA)
    if r: return r,ph
    for ph in prons(w,EXTRA):
        nv=sum(1 for p in ph if base(p) in VOWB)
        if nv<2: continue
        for cuts in itertools.combinations(range(1,len(w)),nv-1):
            ww=''.join(c+('|' if i+1 in cuts else '') for i,c in enumerate(w))
            from align import align
            r=align(ww,ph,n)
            if r: return r,ph
    return None,None
def check(w,n,where,chunks=True,cluster=True):
    r,ph=autosplit(w,n) if not chunks else best(w,n,EXTRA)
    if not r:
        errs.append(f'{where}: {w} 在第 {n} 堂解碼不了；CMU={prons(w,EXTRA)}');return None
    units=[x for x in r if x[2]!='b']
    if chunks and '|' in w:
        nv=sum(1 for p in ph if base(p) in ('AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'))
        if nv!=w.count('|')+1: errs.append(f'{where}: {w} 音節數 {w.count("|")+1} 和母音數 {nv} 不同')
    if cluster and n<25:
        seq=[];
        for x in r:
            if x[2]=='b': seq.append('|');continue
            if x[2]=='x': continue
            seq.append(x)
        for a,b,i in zip(seq,seq[1:],range(len(seq))):
            if a!='|' and b!='|' and a[2]=='c' and b[2]=='c':
                last = i+1==len(seq)-1 and b[0]=='s'
                if not last: errs.append(f'{where}: {w} 第 3 段有子音組合 {a[0]}{b[0]}');break
    return r
for w,(zh,pic,n) in W.items():
    r=check(w,n,f'L{n}')
    if r: SEG[w]=r
    if not zh: errs.append(f'L{n}: {w} 沒有中文')
# 已知字：本頁 + 第 1～2 段
def known_before(word,n):
    k=word.lower()
    if k in KEY and W[KEY[k]][2]<=n: return KEY[k]
    if k in P2['ZH']: return k
    return None
def gloss(w):
    k=w.lower().replace('|','')
    if k in KEY: return W[KEY[k]][0]
    return P2['ZH'].get(k)
for L in LS:
    n=L['n']
    for s in L['sets']:
        for w in s:
            if not gloss(w): errs.append(f'L{n} 對比: {w} 沒有中文')
            elif not known_before(w,n): 
                if not check(w,n,f'L{n} 對比'): pass
    for lad in L['ladders']:
        for w in lad:
            if not gloss(w): errs.append(f'L{n} 換字: {w} 沒有中文')
            check(w,n,f'L{n} 換字')
    for sx in L['sortx']:
        for nm,ws in sx['cats']:
            for w in ws:
                if not gloss(w): errs.append(f'L{n} 分類: {w} 沒有中文')
                check(w,n,f'L{n} 分類',chunks=False)
    for w in L['trans']:
        if w.replace('|','').lower() in KEY: errs.append(f'L{n} 遷移: {w} 已經教過')
        r=check(w,n,f'L{n} 遷移')
        if r: SEG[w]=r
    for s in L['sents']+L['transS']:
        for t in re.findall(r"[A-Za-z']+",s):
            k=t.lower()
            if k in NAMES or k=='i': continue
            if k in SIGHTN:
                if SIGHTN[k]>n: errs.append(f'L{n} 句子「{s}」: 高頻字 {t} 第 {SIGHTN[k]} 堂才教')
                continue
            if not CMU.get(k): errs.append(f'L{n} 句子「{s}」: {t} 字典沒有');continue
            check(t,n,f'L{n} 句子「{s}」',chunks=False)

# ===== 補充中文（對比、換字、分類用到但不在字表的字） =====
XZH={'cram':'塞滿','pray':'祈禱','lump':'腫塊','ray':'光線','dim':'昏暗的','hid':'躲（過去式）','rid':'擺脫','fin':'鰭','rod':'竿子','mope':'悶悶不樂','bet':'打賭','wed':'結婚','pep':'活力','peep':'偷看','lit':'點亮（過去式）','fit':'合身','sob':'啜泣','rip':'撕破','cab':'計程車','flee':'逃走','mass':'一大堆','deck':'甲板','snap':'啪一聲折斷','sin':'罪','tan':'曬黑','mill':'磨坊','far':'遠的','books':'書（複數）','toys':'玩具（複數）',
 'cats':'貓（複數）','cups':'杯子（複數）','hens':'母雞（複數）','pigs':'豬（複數）'}
SIGHTZH={'one':'一','two':'二','come':'來','some':'一些','what':'什麼','where':'哪裡','there':'那裡','they':'他們','who':'誰','do':'做',
 'could':'可以（過去式）','would':'會；願意','should':'應該','friend':'朋友','people':'人們','eye':'眼睛','because':'因為','again':'再一次','water':'水','your':'你的',
 'answer':'回答；答案','often':'常常','busy':'忙碌的','women':'女人（複數）','build':'建造','once':'一次','eight':'八','laugh':'笑','enough':'足夠的','different':'不同的'}
UNL=['cus|tom','ham|ster','lan|tern','mus|tard','pen|cil','nut|meg','tem|ple','can|dy','cam|pus','win|dow','pil|low','yel|low','gar|den','mar|ket','mon|ster','num|ber','ten|der','trum|pet']
for w in UNL:
    r=check(w,40,'期末新字')
    if r: SEG[w]=r
    if w.replace('|','') in KEY: errs.append('期末新字教過了 '+w)
def clean(w): return w.replace('|','')
ZH={};PIC={};SPLIT={};LESSON={}
for w,(zh,pic,n) in W.items():
    c=clean(w);ZH[c]=zh;LESSON[c]=n
    if pic: PIC[c]=pic
    if '|' in w: SPLIT[c]=w
exec(open(os.path.join(HERE,'..','shared','pictures_words.py')).read())
for k,v in XZH.items(): ZH.setdefault(k,v)
for k,v in SIGHTZH.items(): ZH.setdefault(k,v)
for L in LS:
    for s in L['sets']+L['ladders']:
        for w in s:
            if w not in ZH and w in P2['ZH']: ZH[w]=P2['ZH'][w]
            if w not in PIC and w in P2['PIC']: PIC[w]=P2['PIC'][w]
    for sx in L['sortx']:
        for nm,ws in sx['cats']:
            for w in ws:
                if w not in ZH and w in P2['ZH']: ZH[w]=P2['ZH'][w]
for s in P2['SIGHT']: ZH.setdefault(s,P2['ZH'].get(s,''))
for k,v in XPIC.items():
    if k in ZH and k not in PIC: PIC[k]=v
# 需要 SEG 的字：字表、對比、換字、分類、遷移
def ensure(w,n):
    c=clean(w)
    if c in SEGC: return
    k=KEY.get(c.lower(),w)
    r,ph=autosplit(k,max(n,LESSON.get(c,0)))
    if not r: r,ph=autosplit(k,40)
    if r: SEGC[c]=r
    else: errs.append('沒有拼法分析 '+w)
SEGC={clean(w):r for w,r in SEG.items()}
for L in LS:
    for s in L['sets']+L['ladders']:
        for w in s: ensure(w,L['n'])
    for sx in L['sortx']:
        for nm,ws in sx['cats']:
            for w in ws: ensure(w,L['n'])
# ===== 換字檢查 =====
def units(c):
    return [x[0]+('_e' if '_e' in x[3] else '') for x in SEGC[c] if x[2]!='b' and x[3]!='e_']
def ladder_ok(a,b):
    A,B=units(a),units(b)
    if len(A)==len(B): return sum(1 for x,y in zip(A,B) if x!=y)==1
    if abs(len(A)-len(B))==1:
        S_,Lg=(A,B) if len(A)<len(B) else (B,A)
        return any(Lg[:i]+Lg[i+1:]==S_ for i in range(len(Lg)))
    return False
for L in LS:
    for lad in L['ladders']:
        for a,b in zip(lad,lad[1:]):
            if a in SEGC and b in SEGC and not ladder_ok(a,b): errs.append(f'L{L["n"]} 換字 {a}→{b} 不只換一個')
# ===== 同音字 =====
allw=set(ZH.keys())
pr={}
for w in allw:
    for p in prons(w,EXTRA)[:1]: pr.setdefault(' '.join(re.sub(r'\d','',x) for x in p),set()).add(w.lower())
HOMO={}
for k,ws in pr.items():
    if len(ws)>1:
        for w in ws: HOMO[w]=sorted(ws-{w})
# ===== 音節 =====
TEAM={'ai','ay','ee','ea','oa','ow','ie','igh','oo','oo2','ou','ow2','oi','oy','au','aw'}
def syl(c):
    r=SEGC.get(c)
    if not r or not any(x[2]=='b' for x in r): return None
    chunks=[[]]
    for x in r:
        if x[2]=='b': chunks.append([])
        else: chunks[-1].append(x)
    parts=[''.join(x[0] for x in ch) for ch in chunks]
    stress=0;types=[]
    for i,ch in enumerate(chunks):
        if any(st(p)==1 for x in ch for p in x[1]): stress=i
        keys=[x[3] for x in ch];kinds=[x[2] for x in ch]
        if 'r' in kinds: t='r 控制'
        elif 'le' in keys: t='子音 + le'
        elif any(k.endswith('_e') or '_e:' in k for k in keys): t='字尾 e'
        elif any(k in TEAM for k in keys): t='母音組合'
        elif any(k in ('all','ild','ind','old','ost') for k in keys): t='字尾整塊'
        elif any(k.startswith(('a.','e.','i.','o.','u.','y.')) for k in keys): t='開音節'
        elif 'ə' in keys: t='弱讀'
        elif any(k in ('ed.t','ed.d','ed.id','es') for k in keys): t='字尾'
        else: t='閉音節'
        types.append(t)
    return {'p':parts,'s':stress,'t':types}
SYL={c:syl(c) for c in SEGC if syl(c)}
# ===== 選拼法（同一個音的不同拼法） =====
GROUPS=[('EY',[('split','a'),('team','ai'),('team','ay')]),('IY',[('team','ee'),('team','ea'),('split','e')]),('AY',[('split','i'),('team','igh'),('team','ie')]),
 ('OW',[('split','o'),('team','oa'),('team','ow')]),('ER',[('team','er'),('team','ir'),('team','ur')]),('AW',[('team','ou'),('team','ow')]),('OY',[('team','oi'),('team','oy')]),
 ('AO',[('team','au'),('team','aw')]),('CH',[('team','ch'),('team','tch')]),('UW',[('team','oo'),('split','u')])]
GKEY={'a_e':('EY','split','a'),'ai':('EY','team','ai'),'ay':('EY','team','ay'),'ee':('IY','team','ee'),'ea':('IY','team','ea'),'e_e':('IY','split','e'),
 'i_e':('AY','split','i'),'igh':('AY','team','igh'),'ie':('AY','team','ie'),'o_e':('OW','split','o'),'oa':('OW','team','oa'),'ow':('OW','team','ow'),
 'er':('ER','team','er'),'ir':('ER','team','ir'),'ur':('ER','team','ur'),'ou':('AW','team','ou'),'ow2':('AW','team','ow'),'oi':('OY','team','oi'),'oy':('OY','team','oy'),
 'au':('AO','team','au'),'aw':('AO','team','aw'),'ch':('CH','team','ch'),'tch':('CH','team','tch'),'oo':('UW','team','oo'),'u_e:u':('UW','split','u')}
PAT={}
for c,r in SEGC.items():
    if c not in LESSON or LESSON[c]<17: continue
    toks=[list(x) for x in r if x[2]!='b']
    for i,x in enumerate(toks):
        if x[3] not in GKEY: continue
        g,kind,gr=GKEY[x[3]]
        alts=[]
        for k2,g2 in dict(GROUPS)[g]:
            if (k2,g2)==(kind,gr): continue
            t=[y[:] for y in toks]
            if kind=='split':  # 拿掉後面不發音的 e
                j=next((m for m in range(i+1,len(t)) if t[m][3]=='e_'),None)
                if j is None: continue
                del t[j]
            if k2=='team': t[i][0]=g2
            else:
                if i+1>=len(t) or t[i+1][2]!='c' or len(t[i+1][0])!=1 or i+2!=len(t): continue
                t[i][0]=g2;t.append(['e',[],'x','e_'])
            s=''.join(y[0] for y in t)
            if s!=c and s not in alts: alts.append(s)
        if alts: PAT[c]=[x[3],alts];break

errs=[e for e in errs if not (e.endswith('沒有中文') and e.split(': ')[1].split(' ')[0] in ZH)]
print('\n'.join(errs));print(len(errs),'個問題',len(W),'個字',len(SEGC),'個拼法分析',len(HOMO),'個同音字',len(PAT),'個選拼法')
