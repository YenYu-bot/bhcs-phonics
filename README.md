# 百宏自然拼讀 40 堂互動教學

百宏文教機構自編的英文自然拼讀課程，給老師上課投影使用。共 5 段、40 堂，每堂 90 分鐘。

| 頁面 | 內容 |
|---|---|
| `index.html` | 首頁：40 堂清單，點一堂直接打開 |
| `lessons-01-16.html` | 第 1～2 段：字母大小寫與字母音、短母音與 CVC |
| `lessons-17-40.html` | 第 3～5 段：長母音、子音組合、字尾、拆音節、總複習與長字聽寫 |

網址可以直接指到某一堂，例如 `lessons-17-40.html#n=24`。

## 資料夾

- `shared/`：兩段共用的檔案
  - `pictures.js`：補充圖卡（emoji 與自繪圖）
  - `lessons.js`：40 堂清單
  - `style.css`：版面
- `js/`：兩段各自的程式，預設聲音也嵌在裡面（由 `tools/build.py` 組出來，不要直接改）
- `src/`：原始檔
  - `src/p12/`：第 1～16 堂的字表與程式
  - `src/p35/`：第 17～40 堂的課程內容（`c3.txt`～`c5.txt`）、字表產生器與程式
  - `src/shared/`：共用的老師工具、圖卡設定、版面，以及
    - `audio.js`：測試聲音、播放失敗時鎖住選項、老師朗讀
    - `route.js`：每堂的上課主線和 90 分鐘流程
    - `quest.js`：每堂三層字（必教、額外練習、新字遷移）、拼讀任務、複製字表給 VocabMaster
    - `test.js`：過關測驗（結果分開記會拼讀、會拼寫、知道中文）
    - `beats.json`：每個多音節字的拍子切法
- `tools/build.py`：把 `src/` 組成網站
- `tests/`：自動測試（點過每個按鈕、檢查答案、圖卡）

## 修改後重新產生

```bash
python3 tools/build.py            # 組網站
python3 tools/build.py --data     # 改了 c3～c5.txt 時用：先重新產生字表（需要 pip install cmudict）
python3 tools/build.py --inline   # 另外輸出單檔版到 build/，測試用
python3 tools/build.py --audio 音檔包/phonemes   # 補進還沒有的聲音（已嵌好的不會換掉）
node tools/beats.mjs ../vocabmaster   # 加了多音節字時：重新產生拍子切法（src/shared/beats.json）
cd tests && npm install && cd .. && python3 tools/build.py --inline && sh tests/run-all.sh   # 跑全部測試
```

加圖卡：改 `src/shared/pictures_words.py`（字 → emoji）或 `src/shared/pictures_svg.py`（自繪圖），再跑 `tools/build.py`。

## 聲音授權

Phonics sounds: Phonicademy (phonicademy.com)

預設的字母音、母音組合聲音來自 Phonicademy 44 Sounds Audio Pack，依 Phonicademy Audio License 2.1 使用。

- 這些聲音屬於 Phonicademy，**不在本專案的分享範圍內**。它們只嵌在兩個教學頁的程式裡，給百宏的教學網頁使用。
- 不可把聲音另外取出、下載、做成音檔包或拿去別處使用，也不可用來訓練或測試 AI。
- 不可說這些聲音是某位真人（老師、配音員）錄的。
- 頁尾的 Phonicademy 標示必須保留。

本專案不放獨立的音檔或聲音檔案。

老師在頁面上錄的聲音只存在那台電腦的瀏覽器裡，會優先於預設聲音播放。

## 老師端過關紀錄

- 過關測驗的「結果」可以按「存進過關紀錄」，資料只存在這台電腦的瀏覽器（localStorage 的 `bhp-passlog`），學生端不存進度。
- `records.html`（由 `src/shared/records.html`、`records.js` 產生）列出每位學生最新一次和全部紀錄，可匯出 Excel 表（CSV）、匯出／匯入備份檔（JSON）換電腦用。
- `src/shared/skyline.json`：每堂對應 Skyline American School Phonics 的課次，首頁和每堂標題下會顯示。

## 第 9 堂學生試玩版

先進單字練習站：必教 8 字、闖關補充 6 字、延伸 20 字（正式短 a 的 34 字）；可隨時回字卡，字卡不計分。最後救援保留未列入字卡的遷移字。五站積分上限仍為 20，試用不寫 Firebase。

第 9～13 堂在首頁選「學生練習」即進新版（上課投影仍走原版）。短 e、i、o、u 採同一五站流程，但詞庫、口型與母音對比各有專屬練習。保留各堂原始字表及原本教師功能；每堂試用積分單獨保存，不登入、不寫入 Firebase。

第 14～16 堂學生新版：五站各四題，課前字卡與句子可免費重練。第 14 堂加入短母音、單複數與 /s/、/z/；第 15 堂區分字母和音素、練習字尾雙寫及 c/k/ck；第 16 堂訓練高頻字與整句聽懂／排列。新字與新句不預教，試用積分各堂獨立、最高 20 分，不寫入 Firebase。原教師課程與正式過關測驗不變。

第 1～8 堂學生新版：完整沿用原本圖卡，先學大小寫、字母名稱與字母音，再做大小寫配對、聽名稱、聽字母音、聽字找位置及圖卡救援。第 7 堂複習混淆字母，第 8 堂可複習全部 26 字母；五站 20 題只是自主練習，原教師正式過關標準不變。字母音由原教學頁內嵌播放器播放，未另外提取、散布或複製音檔；名稱與整字使用英文語音，音訊沒有播完不計分。試用積分各堂最多 20 分，不寫 Firebase。

第 17～24 堂學生新版：完整保留原字表與句子練讀（第 21 堂 scored read 例句加 can 以確定現在式；原教師句子不變）。第 17、18 堂裝拆字尾 e，第 19 堂軟 c/g 與例外，第 20～22 堂母音組合與同音詞意思，第 23 堂開音節及 y，第 24 堂十個高頻字、整句排列與跨堂複習。五站包含選擇、實際拼字塊／整字拼寫和未預教新字；同音詞不在純聽音單選互相競爭，拼寫附意思。第 24 堂沿用原 14 句練讀，另做未預教新句；正式教師標準與紀錄維持原樣。每堂試用積分上限 20 分，本機保存，不寫 Firebase。
