#!/usr/bin/env python3
"""把 src/ 組成可直接開的網站（index.html、兩個教學頁、js/、shared/）。

用法：
  python3 tools/build.py            # 組網站
  python3 tools/build.py --data     # 先重新產生第 3～5 段字表（src/p35/data3.js），再組網站
                                    # （需要 pip install cmudict）
  python3 tools/build.py --inline   # 另外輸出單檔版到 build/（測試用，不放進 git）
  python3 tools/build.py --audio 資料夾   # 從 Phonicademy 音檔包的 phonemes 資料夾重新放入聲音

聲音只嵌在兩個教學頁的 js 裡，不另存成音檔或獨立檔案（Phonicademy 授權不允許單獨散布）。
沒給 --audio 時，沿用現有 js/lessons-*.js 裡已嵌好的聲音。
"""
import json, os, subprocess, sys, html

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'src')
rd = lambda *p: open(os.path.join(SRC, *p), encoding='utf8').read()

def wr(rel, text):
    p = os.path.join(R, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf8').write(text)

if '--data' in sys.argv:
    subprocess.run([sys.executable, os.path.join(SRC, 'p35', 'emit.py')], check=True)

# ---------- shared/pictures.js ----------
ns = {}
exec(rd('shared', 'pictures_words.py'), ns)
exec(rd('shared', 'pictures_svg.py'), ns)
wr('shared/pictures.js',
   '/* 共用圖卡：XPIC 是「字 → emoji 或 svg:名稱」，只補原本沒有圖的字；XSVG 是自繪圖。\n'
   '   要加圖，改 src/shared/pictures_words.py 或 pictures_svg.py，再跑 tools/build.py。 */\n'
   'const XPIC=' + json.dumps(ns['XPIC'], ensure_ascii=False) + ';\n'
   'const XSVG=' + json.dumps(ns['XSVG'], ensure_ascii=False) + ';\n')

# ---------- shared/beats.js（每個字的拍子切法，由 tools/beats.mjs 產生） ----------
wr('shared/sky.js', '/* 對應 Skyline American School Phonics 的課次（依解答本的課目和字表）。 */\nconst SKY=' + rd('shared', 'skyline.json').strip() + ';\n')
SKY = json.loads(rd('shared', 'skyline.json'))
wr('shared/beats.js', '/* 聽音拍節的切法（照字典：短母音的閉音節不借子音）。由 tools/beats.mjs 產生。 */\nconst BEATS=' + rd('shared', 'beats.json').strip() + ';\n')

# ---------- shared/lessons.js（40 堂清單） ----------
node = r"""
const fs=require('fs');
const a=new Function(fs.readFileSync(process.argv[1],'utf8')+';return LS')();
const b=new Function(fs.readFileSync(process.argv[2],'utf8')+';return LS3')();
console.log(JSON.stringify([...a,...b].map(x=>({n:x.n,b:x.b,t:x.t}))));
"""
ALL40 = json.loads(subprocess.run(['node', '-e', node, os.path.join(SRC, 'p12', 'data.js'), os.path.join(SRC, 'p35', 'data3.js')],
                                  capture_output=True, text=True, check=True).stdout)
assert [x['n'] for x in ALL40] == list(range(1, 41)), '堂次不連續'
wr('shared/lessons.js', '/* 40 堂清單（由 tools/build.py 產生） */\nconst ALL40=' + json.dumps(ALL40, ensure_ascii=False) + ';\n')

# ---------- Student letter cards: generated from the existing curriculum, no audio extraction ----------
letters_node = r"""
const fs=require('fs');
const r=new Function(fs.readFileSync(process.argv[1],'utf8')+';return {LET, LS:LS.slice(0,8).map(({n,t,letters})=>({n,t,letters}))}')();
r.pictures=new Function(fs.readFileSync(process.argv[2],'utf8').split('const picHTML=')[0]+';return SVG')();
console.log(JSON.stringify(r));
"""
letter_cards = json.loads(subprocess.run(['node','-e',letters_node,os.path.join(SRC,'p12','data.js'),os.path.join(SRC,'p12','app1.js')],capture_output=True,text=True,check=True).stdout)
wr('pilot/letter-cards.mjs', '// Generated from src/p12/data.js by tools/build.py. No audio data.\nexport const letters = '+json.dumps(letter_cards['LET'],ensure_ascii=False,separators=(',',':'))+';\nexport const firstLessons = '+json.dumps(letter_cards['LS'],ensure_ascii=False,separators=(',',':'))+';\nexport const letterPictures = '+json.dumps(letter_cards['pictures'],ensure_ascii=False,separators=(',',':'))+';\n')

# ---------- Student long-vowel cards: keep the formal curriculum intact ----------
long_cards = json.loads(subprocess.run(['node', os.path.join(R, 'tools', 'long-vowel-cards.cjs'), os.path.join(SRC, 'p35', 'data3.js')],capture_output=True,text=True,check=True).stdout)
wr('pilot/long-vowel-cards.mjs', '// Generated from src/p35/data3.js by tools/build.py. No audio data.\nexport const curriculum = '+json.dumps(long_cards['curriculum'],ensure_ascii=False,separators=(',',':'))+';\nexport const words = '+json.dumps(long_cards['words'],ensure_ascii=False,separators=(',',':'))+';\n')

# ---------- Student advanced consonant and vowel cards ----------
advanced_cards = json.loads(subprocess.run(['node', os.path.join(R, 'tools', 'advanced-cards.cjs'), os.path.join(SRC, 'p35', 'data3.js')],capture_output=True,text=True,check=True).stdout)
wr('pilot/advanced-cards.mjs', '// Generated from src/p35/data3.js by tools/build.py. No audio data.\nexport const curriculum = '+json.dumps(advanced_cards['curriculum'],ensure_ascii=False,separators=(',',':'))+';\nexport const words = '+json.dumps(advanced_cards['words'],ensure_ascii=False,separators=(',',':'))+';\n')

# ---------- Last student batch: reserved assessment words are never emitted ----------
final_cards = json.loads(subprocess.run(['node', os.path.join(R, 'tools', 'final-cards.cjs'), os.path.join(SRC, 'p35', 'data3.js'), os.path.join(SRC, 'shared', 'beats.json')],capture_output=True,text=True,check=True).stdout)
wr('pilot/final-cards.mjs', '// Generated from formal curriculum; excludes the reserved assessment bank.\nexport const curriculum = '+json.dumps(final_cards['curriculum'],ensure_ascii=False,separators=(',',':'))+';\nexport const words = '+json.dumps(final_cards['words'],ensure_ascii=False,separators=(',',':'))+';\n')

# ---------- shared/style.css ----------
wr('shared/style.css', rd('shared', 'style.css'))
wr('shared/pass-records.js', rd('shared', 'pass-records.js'))

# ---------- 預設聲音（只嵌在教學頁裡） ----------
import re
SFX_KEYS = {
    'lessons-01-16': 'a b c d e f g h i j l m n o p qu r s t u v w x y z'.split(),
    'lessons-17-40': ('a ai ar aw b c ch d e ee f g h i igh j k l m n ng nk o oa oi oo oo-book or ow p qu r s sh t th '
                      'th-voiced u u-e ur v w x y z').split(),
}
SFX_RE = re.compile(r'/\*SFX-BEGIN\*/\nconst SFXD=(\{.*?\});\n', re.S)

def load_sfx(out):
    """沿用 js/ 裡已嵌好的聲音；--audio 只補還沒有的聲音（已有的不換掉）"""
    keys = SFX_KEYS[out]
    old = os.path.join(R, 'js', out + '.js')
    m = SFX_RE.search(open(old, encoding='utf8').read()) if os.path.exists(old) else None
    d = json.loads(m.group(1)) if m else {}
    missing = [k for k in keys if k not in d]
    if missing:
        if '--audio' not in sys.argv:
            sys.exit(f'js/{out}.js 少了聲音 {missing}，請用 --audio 指定 Phonicademy 音檔包的 phonemes 資料夾')
        import base64
        a = sys.argv[sys.argv.index('--audio') + 1]
        for k in missing:
            d[k] = 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(a, k + '.mp3'), 'rb').read()).decode()
    return {k: d[k] for k in keys}

def sfx_block(out):
    return ('/* Phonics sounds: Phonicademy (phonicademy.com) — Phonicademy Audio License 2.1。\n'
            '   這些聲音只內建在本網頁使用，屬於 Phonicademy，不在本專案的分享範圍內，不可另外取出、下載或散布，也不可用來訓練 AI。 */\n'
            '/*SFX-BEGIN*/\nconst SFXD=' + json.dumps(load_sfx(out), separators=(',', ':')) + ';\n/*SFX-END*/\n'
            "const SFXALIAS={q:'qu',k:'c'};\nconst sfxOf=c=>SFXD[c]||SFXD[SFXALIAS[c]]||null;\n")

# ---------- 兩個教學頁 ----------
APPLY = ('/* 共用圖卡 */\nfor(const w in XPIC)if(ZH[w]&&!PIC[w])PIC[w]=XPIC[w];\n')
SVGAPPLY = 'Object.assign(SVG,XSVG);\n'

import hashlib
def ver(rel):
    '''檔案內容的短雜湊，加在網址後面：網站更新後，瀏覽器不會拿舊的 js、css 配新的網頁'''
    return hashlib.md5(open(os.path.join(R, rel), 'rb').read()).hexdigest()[:8]

def head(title, desc):
    return f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Noto+Sans+TC:wght@400;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="shared/style.css?v={ver('shared/style.css')}">
'''

PAGES = [
    dict(out='lessons-01-16', title='百宏自然拼讀 第 1～16 堂', desc='第 1～2 段：字母大小寫與字母音、短母音與 CVC。',
         body=rd('p12', 'body.html'),
         js=[('p12', 'data.js'), 'APPLY', ('p12', 'app1.js'), ('shared', 'audio.js'), ('shared', 'route.js'), ('shared', 'quest.js'), 'SVG', ('p12', 'app2.js'), ('p12', 'app3.js'), ('shared', 'test.js'), ('p12', 'app4.js'), ('p12', 'app5.js'),
             ('shared', 'tools.js'), ('p12', 'boot.js')]),
    dict(out='lessons-17-40', title='百宏自然拼讀 第 17～40 堂', desc='第 3～5 段：長母音、子音組合、字尾、拆音節與總複習。',
         body=rd('p35', 'body.html'),
         js=[('p35', 'data3.js'), 'APPLY', ('p35', 'js', 'app1.js'), ('shared', 'audio.js'), ('shared', 'route.js'), ('shared', 'quest.js'), 'SVG', ('shared', 'test.js')] + [('p35', 'js', f'app{i}.js') for i in range(2, 7)] +
            [('shared', 'tools.js'), ('p35', 'boot.js')]),
]
SCRIPTS = ['shared/pictures.js', 'shared/beats.js', 'shared/sky.js', 'shared/lessons.js', 'shared/pass-records.js']
for P in PAGES:
    body = P['body']
    assert body.startswith('</style>\n</head>\n'), P['out']
    body = body[len('</style>\n</head>\n'):]
    body_js = ''.join(APPLY if f == 'APPLY' else SVGAPPLY if f == 'SVG' else rd(*f) for f in P['js'])
    if P['out'] == 'lessons-01-16':
        body_js = rd('p12', 'student-sound.js') + '\nif(!studentSoundMode){\n' + body_js + '\n}\n'
    js = '{\n' + sfx_block(P['out']) + body_js + '\n}\n'
    wr('js/' + P['out'] + '.js', js)
    tags = ''.join(f'<script src="{s}?v={ver(s)}"></script>\n' for s in SCRIPTS + ['js/' + P['out'] + '.js'])
    page = head(P['title'], P['desc']) + '</head>\n' + body + rd('shared', 'floats.html') + tags + '</body>\n</html>\n'
    wr(P['out'] + '.html', page)
    if '--inline' in sys.argv:
        t = page
        for s in SCRIPTS + ['js/' + P['out'] + '.js']:
            t = t.replace(f'<script src="{s}?v={ver(s)}"></script>', '<script>\n' + open(os.path.join(R, s), encoding='utf8').read() + '</script>')
        t = t.replace(f'<link rel="stylesheet" href="shared/style.css?v={ver("shared/style.css")}">', '<style>' + rd('shared', 'style.css') + '</style>')
        wr('build/' + P['out'] + '.html', t)

# ---------- 過關標準（和各段過關頁一致，tests/new-pass.js 會核對） ----------
PASS = [
    (1, 8, '第 1 段過關', [('大小寫配對', 26, 24), ('看字母說音', 26, 22), ('聽字找開頭字母', 10, 8), ('默寫 a～z', 26, 24)]),
    (2, 16, '第 2 段過關', [('看字唸', 10, 8), ('聽寫', 10, 7), ('新字遷移', 5, 3), ('看英文說中文', 20, 16)]),
    (3, 24, '第 3 段過關', [('看字唸', 10, 8), ('聽寫', 10, 7), ('新字遷移', 5, 3), ('看英文說中文', 20, 16)]),
    (4, 32, '第 4 段過關', [('看字唸', 10, 8), ('聽寫', 10, 7), ('新字遷移', 5, 3), ('看英文說中文', 20, 16), ('拆音節', 5, 4)]),
    (5, 40, '期末過關', [('看字唸並說中文', 50, 45), ('長字聽寫', 30, 24), ('拆音節', 10, 8)]),
]
pass_rows = ''.join(f'<tr><th scope="row">{html.escape(t_)}<small>第 {n} 堂</small></th><td>{"；".join(f"{html.escape(l)} {m} 題對 {k} 題" for l, m, k in parts)}</td></tr>' for b, n, t_, parts in PASS)
PASS_HTML = f'''<section class="bk" id="pass"><h2>過關標準<small>每段最後一堂考</small></h2>
<table class="passt"><tbody>{pass_rows}</tbody></table>
<p class="muted">每一項都達到才算過關。沒過的學生只重練沒過的項目再考，不卡全班進度。過關結果會分開列「會拼讀」「會拼寫」「知道中文意思」，期末的「看字唸並說中文」唸和中文分開按，兩個都對才算一題。</p></section>
'''

MODE_HTML = '''<style>.lc .new-practice{font-size:12px;color:#27614e;font-weight:800;background:#e2f0e5;padding:2px 6px;border-radius:8px;align-self:flex-start}.lc .new-practice[hidden]{display:none}</style>
<section class="bk modes" aria-label="使用方式"><h2>先選怎麼用</h2>
<div class="modepick"><button data-mode="class" aria-pressed="false"><b>上課投影</b><span>老師用：照「上課主線」一步一步帶，聽力題由電腦播或老師唸，有計時、計分、過關測驗。</span></button>
<button data-mode="self" aria-pressed="false"><b>學生練習</b><span>學生自己用：40 堂均可先學單字、再進行新版闖關。聲音播不出來不算答錯。</span></button></div>
<p class="muted">選好之後點下面的課。之後在每一頁右上角也可以切換。這個選擇只存在這台裝置的瀏覽器。</p></section>
<script>(function(){var k='bhp-mode',m='class';try{m=JSON.parse(localStorage.getItem(k))||'class'}catch(e){}
function set(v){m=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}document.querySelectorAll('[data-mode]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.mode===v));b.classList.toggle('on',b.dataset.mode===v)});document.querySelectorAll('[data-student-href]').forEach(function(a){a.setAttribute('href',v==='self'?a.dataset.studentHref:a.dataset.teacherHref);a.querySelector('.new-practice').hidden=v!=='self'})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-mode]');if(b)set(b.dataset.mode)});set(m);document.addEventListener('DOMContentLoaded',function(){set(m)})})();</script>
'''

# ---------- 首頁 ----------
BLK = {1: '字母大小寫與常見發音', 2: '短母音、CVC', 3: '長母音、字尾 e、母音組合', 4: '子音組合、字尾整塊、音節', 5: '總複習、長字聽寫'}
cards = ''
for b in range(1, 6):
    pg = 'lessons-01-16.html' if b <= 2 else 'lessons-17-40.html'
    items = ''
    for x in ALL40:
        if x['b'] != b:
            continue
        n = x['n']
        original = f'{pg}#n={n}'
        student = ('pilot/lesson9.html' if n == 9 else f'pilot/short-vowels.html?n={n}') if 9 <= n <= 13 else (f'pilot/review.html?n={n}' if 14 <= n <= 16 else (f'pilot/letters.html?n={n}' if 1 <= n <= 8 else (f'pilot/long-vowels.html?n={n}' if 17 <= n <= 24 else (f'pilot/advanced.html?n={n}' if 25 <= n <= 32 else (f'pilot/final-review.html?n={n}' if 33 <= n <= 40 else None)))))
        attrs = f' data-teacher-href="{original}" data-student-href="{student}"' if student else ''
        badge = '<small class="new-practice" hidden>新版練習</small>' if student else ''
        items += f'<a class="lc{" test" if n % 8 == 0 else ""}" href="{original}"{attrs}><b>{n}</b><span>{html.escape(x["t"])}</span><small class="asp" title="{html.escape(SKY[str(n)][1])}">ASP {html.escape(SKY[str(n)][0])}</small>{badge}</a>'
    cards += f'<section class="bk"><h2>第 {b} 段<small>第 {(b-1)*8+1}～{b*8} 堂 · {BLK[b]}</small></h2><div class="grid">{items}</div></section>\n'
home = head('百宏自然拼讀 40 堂互動教學', '百宏自然拼讀 40 堂課的上課投影網頁。') + '''<style>
.home-top{max-width:1240px;margin:auto;padding:22px 16px 8px}
.home-top h1{margin:0 0 4px}
.bk{max-width:1240px;margin:18px auto;padding:0 16px}
.bk h2{margin:0 0 10px;font-size:24px}.bk h2 small{font-size:15px;font-weight:700;opacity:.7;margin-inline-start:10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.lc{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:16px;background:var(--card,#fff);color:inherit;text-decoration:none;border:2px solid rgba(0,0,0,.08);box-shadow:0 2px 0 rgba(0,0,0,.06)}
.lc b{font-size:28px;line-height:1}.lc span{font-size:15px;line-height:1.3}
.lc:hover,.lc:focus-visible{border-color:currentColor}
.lc.test{background:#fff4cc;color:#16224f}
.lc .asp{font-size:12px;line-height:1.3;color:var(--soft,#5b6588)}.lc.test .asp{color:#5b6588}
.modepick{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
.modepick button{display:flex;flex-direction:column;gap:6px;text-align:start;padding:16px 18px;border:3px solid var(--line);border-radius:18px;background:var(--panel);font-weight:400}
.modepick button b{font-size:24px}
.modepick button.on{border-color:var(--con);background:var(--bg);color:var(--ink);box-shadow:0 0 0 3px var(--con) inset}
.passt{border-collapse:collapse;width:100%;background:var(--panel);border-radius:14px;overflow:hidden}
.passt th,.passt td{padding:10px 14px;text-align:start;border-bottom:1px solid var(--line);vertical-align:top}
.passt th small{display:block;font-weight:400;color:var(--soft)}
</style>
</head>
<body>
<header><div class="home-top"><h1>百宏自然拼讀 · 40 堂互動教學</h1><p class="muted">上課投影用，<b>每堂 90 分鐘</b>，共 40 堂。點一堂課就會打開那一堂；每堂的 90 分鐘流程在頁面「教師提示」。黃色是過關測驗（第 8、16、24、32、40 堂），標準見下方<a href="#pass">過關標準</a>。每堂下面的「ASP」是對應 American School Phonics 的課次（A、B 是 Book A、Book B，U 是 Unit，L 是 Lesson），寫「書上沒有」的是百宏自編。老師存的過關結果在<a href="records.html">過關紀錄</a>頁。</p></div></header>
''' + MODE_HTML + cards + PASS_HTML + '''<div class="bk"><p class="muted">單字與句子用電腦英文語音（美式）。單獨的聲音用內建預設音檔，老師可以在頁面上錄自己的聲音取代（錄音只存在這台電腦的瀏覽器）。</p>
<footer class="muted credit">Phonics sounds: Phonicademy (phonicademy.com)</footer></div>
</body>
</html>
'''
wr('index.html', home)
# Shared student-practice shell. Keep the approved lesson-9 link as the canonical short-a entry.
wr('pilot/short-vowels.html', open(os.path.join(R, 'pilot/lesson9.html'), encoding='utf8').read().replace('<title>短 a · 拼讀探險｜百宏文教</title>', '<title>短母音 · 拼讀探險｜百宏文教</title>'))

# ---------- 老師端過關紀錄頁 ----------
import re as _re
REC_CSS = '''<style>
.bk h2 small{font-size:14px;font-weight:400;color:var(--soft);margin-left:10px}
.tscroll{overflow-x:auto}
table.rect{border-collapse:collapse;width:100%;font-size:15px}
table.rect th,table.rect td{border-bottom:1px solid var(--line);padding:8px 10px;text-align:start;vertical-align:top}
table.rect thead th{font-size:14px;color:var(--soft);white-space:nowrap}
table.rect td small,table.rect td>span+small{display:block;font-size:12px;color:var(--soft)}
table.rect td.need{max-width:22em;font-size:14px}
button.lnk{background:none;padding:0;min-height:0;text-decoration:underline;color:inherit}
button.del{min-height:32px;padding:4px 10px;font-size:14px}
a.btnlike{color:inherit;text-decoration:none}
select{min-height:40px;padding:4px 8px;border-radius:10px}
</style>'''
pass_tag = f'<script src="shared/pass-records.js?v={ver("shared/pass-records.js")}"></script>\n'
rec = (head('過關紀錄 · 百宏自然拼讀', '老師端的過關紀錄：只存在這台電腦，可匯出、匯入。') + _re.search(r'<style>[\s\S]*?</style>', home).group(0) + REC_CSS
       + '\n</head>\n<body>\n' + rd('shared', 'records.html') + pass_tag + '<script>\n' + rd('shared', 'records.js') + '</script>\n</body>\n</html>\n')
wr('records.html', rec)
if '--inline' in sys.argv:
    wr('build/records.html', rec.replace(pass_tag, '<script>\n' + rd('shared', 'pass-records.js') + '</script>\n'))
print('ok', len(ALL40), '堂')
