# 計程車跳表模擬器 | SecTools.tw

[開啟跳表](https://taxi.sectools.tw/) · [免定位車資試算](https://taxi.sectools.tw/#estimate) · [各縣市車資比較](https://taxi.sectools.tw/fares.html) · [計程車博物館](https://taxi.sectools.tw/museum.html)

上車前可直接輸入公里數、延滯分鐘和人數，比較日夜費率、整元分攤與多等五分鐘的差額。乘車時可選 GPS 即時估算，也能選免定位試跑，在家體驗跳表、收費和路線蓋章。

[各縣市車資比較](https://taxi.sectools.tw/fares.html)會依同一組里程、等候時間、時段和預算，同時計算 全台 22 縣市。點選上方縣市目錄可前往獨立試算頁，從比較結果點地區名稱可回到跳表並選用該費率。網址只帶地區代號，不帶里程、等候時間和預算。首頁可以選擇在行程中顯示預算餘額、下一次續程與延滯的估算距離和秒數。按「空車」取消預算提醒。

## 隱私設計

- 載入時只查詢權限狀態。按「載客」後才要求定位。暫停、取消和結算都會停止監聽，過期回呼不會影響新行程。未取得有效定位就取消的行程不會印收據或計入營收。
- 預設只保留測距基準點，暫停或收費時丟棄。自選「記錄本趟路線」後，沿途點位會暫存在分頁記憶體，收費後可預覽蓋章圖片、下載或透過系統分享。預設隱藏頭尾各 200 公尺，沿途仍可能辨識地點。按「清除路線」或「空車」即可清除。
- 本頁不自動上傳或持久儲存行程。託管、定位服務及使用者主動複製、下載、分享的範圍詳見 [PRIVACY.md](PRIVACY.md)。
- 每個頁面自含程式與資源，CSP 設有 `connect-src 'none'`。可在開發者工具觀察網路請求，或執行下方測試。

## 功能

- **仿真計費表外觀** —— 橘色七段 LED、中英雙語面板（車資 FARE、里程 KM、延滯 WAIT⋯）、擋風玻璃上的紅色點陣「空車」燈、空車／載客／暫停／夜間／加成狀態燈、蜂鳴器孔、鉛封與出紙口。空車時大螢幕顯示時鐘
- **開機自我檢測** —— 一打開所有段落全亮「8.8.8.8.」，跟計費表通電時一樣
- **點陣跑馬燈** —— 空車時捲動目前費率，載客時「歡迎搭乘 請繫好安全帶」，收費後「謝謝搭乘 請記得您的隨身物品」
- **實體按鍵** —— 載客（開始）、暫停（停表，里程與延滯都不計）、收費（結算並印收據）、空車（歸零）。按錯鍵會「嗶嗶」兩聲
- **跳表聲** —— 每跳一次「嗶」一聲（電子錶蜂鳴器），也可以換成老式繼電器的「喀」或靜音。按鍵也有按鍵音。按鍵和跳表音效用 Web Audio 即時合成。
- **五種語音播報**。可選中文（國語）、英文、日文、台語和廣東話，支援試聽、語速和精簡／標準／詳細三種頻率。播報包含上車、夜間加成、其他加成、暫停、續程、里程、延滯、跳表及抵達。跳表聲與語音可分別開關。
- **台灣路線地圖**。出發前選「記錄本趟路線」，載客後展開地圖查看整趟路線或最近位置。收費時即時地圖會關閉，改以預設遮蔽頭尾的紀念卡預覽。試跑模式使用台北市區示範環線。
- **列印乘車證明** —— 收費後 58mm 熱感紙的「乘車證明」從出紙口一格一格印出來，配步進馬達聲與撕紙聲，有流水號；車號可以自己改
- **分享乘車證明** —— 收費後一鍵把乘車證明畫成圖片，用手機的分享選單傳給朋友（LINE、IG⋯）。圖片在本機用 canvas 畫，不經過任何伺服器；不支援分享的瀏覽器仍可「複製明細」
- **本班累計** —— 排除試跑和取消的行程，記下這班載了幾趟、營收、里程、平均車資。只在記憶體，關掉頁面就歸零
- **夜間自動調暗** —— 晚上 6 點到早上 6 點自動降低表頭亮度，開車不刺眼（可關閉）
- **停紅燈照算延滯** —— 很多手機停著不動時會停止回報位置。超過 5 秒沒有新位置就視為停車，延滯照算；萬一其實是在隧道裡，出隧道後第一筆定位會把中間的距離一次補回。剛開始搜尋 GPS 時點陣列會顯示「搜尋 GPS 訊號中」
- **鍵盤快捷鍵** —— 電腦上用 1／2／3／4 對應載客／暫停／收費／空車
- **費率卡片與設定面板** —— 首頁一眼看到起程／續程／延滯／夜間；縣市、聲音、試跑模式都收在底部滑出的設定面板
- **橫放全螢幕** —— 手機橫放在儀表板上，整台表剛好塞滿一個畫面，不用捲動。Android 按「全螢幕」；iPhone 用 Safari「分享 → 加入主畫面」，從主畫面打開就沒有網址列
- **為車上設計的手機細節** —— iPhone 側邊靜音鍵打開也照樣有聲音（iOS 17+）、來電或切 App 回來後音效自動恢復、跳表時短震一下、加入主畫面有自己的圖示、按鍵有震動回饋（Android）、關掉下拉重新整理、計費中關閉頁面會先確認，避免一趟白跑
- **試跑模式** —— 不用 GPS，模擬市區走走停停，在家就能先玩。預設快轉 10 倍，按下載客約 10 秒就跳第一次表；也可以切回真實速度
- **試聽聲音** —— 設定裡一鍵測試嗶聲與語音，順便提示聽不到時該檢查什麼
- **延滯計時** —— 時速低於 5 公里（塞車、等紅燈）自動累計，符合公告費率邏輯
- **夜間加成** —— 依「上車時間」自動判定 23:00–06:00
- **費率預設** —— 全台 22 縣市（含澎湖、金門、連江）與自訂費率
- **GPS 里程演算** —— 每筆定位跟「上一個確定的點」比，超過 GPS 誤差才把整段算進去：塞車時一秒只走兩三公尺也會累積，停著時在誤差範圍內飄移不會變成里程。手機有回報都卜勒速度時以它判斷有沒有在動；精度差於 45 公尺的定位丟棄，瞬間跳到幾公里外的跳點擋掉
- **螢幕保持開啟** —— 計費期間用 Wake Lock 防止息屏（可關閉）
- **資料流水帳** —— 展開「本頁資料」檢視權限、定位監聽、取樣與略過數量、精度、速度、基準點及暫存路線點數
- **計程車博物館（[museum.html](https://taxi.sectools.tw/museum.html)）** —— 跳表的附設展館，三個分頁：
  - **小黃大亨**：150 秒的載客小遊戲。按住方向鍵（或手指按住想去的方向）開車，接舉手的乘客、照台北費率跳表收錢；停車等紅燈算延滯，闖紅燈罰 1,800 元，送得快乘客會說「不用找了」
  - **各國計程車**：台灣、日本、香港、紐約、倫敦、首爾、曼谷、德國、杜拜、新加坡的車色、空車燈、小費習慣與冷知識，附出國搭車速查表及十地集章護照。玩[看車猜地點](https://taxi.sectools.tw/museum.html#quiz)答對也能蓋章，護照可下載 PNG
  - **跳表怎麼算**：拉滑桿試算起程、續程、延滯、夜間加成，以及計程錶的歷史
  - 跟跳表一樣不連網、不存資料，同樣受 CI 隱私守門檢查

## 費率

> **最近更新於 2026-12-29，全台 22 縣市均已收錄。下列為 2026 年 12 月一般跳表基準，各地公告及參考資料列於縣市頁。**　費率隨時可能調整，請以各地方政府交通局／公共運輸處的最新公告為準。

| 縣市 | 起程 | 續程 | 延滯計時 | 夜間加成 |
| --- | --- | --- | --- | --- |
| 台北・新北・基隆 | 1,250 m / 85 元 | 每 200 m 加 5 元 | 每 60 秒加 5 元 | 每趟 +20 元 |
| 桃園 | 1,250 m / 90 元 | 每 200 m 加 5 元 | 每 80 秒加 5 元 | 無 |
| 新竹縣市・苗栗縣 | 1,250 m / 100 元 | 每 200 m 加 5 元 | 每 80 秒加 5 元 | 每趟 +20 元 |
| 台中 | 1,250 m / 85 元 | 每 200 m 加 5 元 | 每 60 秒加 5 元 | 每趟 +20 元 |
| 彰化 | 1,250 m / 85 元 | 每 200 m 加 5 元 | 每 60 秒加 5 元 | 每趟 +20 元 |
| 南投 | **1,850 m** / 100 元 | 每 200 m 加 5 元 | 每 100 秒加 5 元 | 每趟 +20 元 |
| 雲林 | 1,250 m / 100 元 | 每 200 m 加 5 元 | 每 100 秒加 5 元 | 22 時起每趟 +20 元 |
| [嘉義縣市](https://www.yoxi.app/promotion/1116) | 1,250 m / 100 元 | 每 220 m 加 5 元 | 每 100 秒加 5 元 | 22 時起每趟 +20 元 |
| 台南 | 1,250 m / 85 元 | 每 200 m 加 5 元 | 每 100 秒加 5 元 | **日間運價加兩成** |
| [高雄](https://www.tbkc.gov.tw/Service/PublicTransport/Taxis?ID=c8f17830-2ef6-411f-9f1d-58639ce807ca) | 1,250 m / 85 元 | 每 200 m 加 5 元 | 每 100 秒加 5 元 | 夜間改用 1,042 m 起程、167 m 續程和 83 秒延滯 |
| 屏東 | 1,000 m / 100 元 | 每 200 m 加 5 元 | 每 150 秒加 5 元 | 1,000 m / 120 元，每 167 m 或 125 秒加 5 元 |
| 宜蘭（白天 06:00–23:00） | 1,500 m / 120 元 | **每 250 m** 加 5 元 | 每 120 秒加 5 元 | — |
| 宜蘭（深夜 23:00–06:00） | 1,250 m / 120 元 | 每 200 m 加 5 元 | 每 100 秒加 5 元 | — |
| 花蓮 | 1,000 m / 100 元 | 每 230 m 加 5 元 | 每 120 秒加 5 元 | 22 時起 834 m 起跳，每 192 m 或 100 秒加 5 元 |
| 台東 | 1,000 m / 120 元 | 每 230 m 加 5 元 | 每 120 秒加 5 元 | 22 時起 834 m 起跳，每 192 m 或 100 秒加 5 元 |
| [澎湖](https://taxi.sectools.tw/fares/penghu/) | 1,000 m / 120 元 | 每 200 m 加 5 元 | 每 90 秒加 5 元 | 834 m 起跳，每 180 m 或 90 秒加 5 元 |
| [金門](https://taxi.sectools.tw/fares/kinmen/) | 1,000 m / 100 元 | 每 200 m 加 5 元 | 每 120 秒加 5 元 | 日間加兩成 |
| [連江（馬祖）](https://taxi.sectools.tw/fares/matsu/) | 1,250 m / 120 元 | 每 200 m 加 5 元 | 每 120 秒加 5 元 | 日夜同價 |

花蓮依台灣日期於 2027/1/1 零時起將日夜起跳改為 120 元，未改表車輛仍依原表。
北北基以台灣上車時間為準。依[臺北市公共運輸處公告](https://www.gov.taipei/News_Content.aspx?n=F0DDAF49B89E9413&s=610F0C9F15FA9133)，2027/2/1–2/10 自動帶入春節加收 50 元，可手動覆寫。2027/4/1 零時起改為起程 100 元、夜間加 30 元。未改表車輛仍依舊表，可手動輸入原價。表內列的是調整前基準。

- 上車時間依台灣時間計算。雲林、嘉義縣市、花蓮、台東從 22 時起算夜間。桃園與連江日夜同價，其餘縣市為 23 時起至翌晨 6 時前。
- 台南、金門以日間計程和延滯費加兩成估算。高雄、屏東、宜蘭、花蓮、台東及澎湖由 `periodRate` 切換夜間表。
- 北北基 2027 年春節由程式自動帶入。其餘假期、機場或特殊費用請依公告確認。台北與高雄的縣市頁提供機場排班上車選項，新北提供淡水加收選項和瑞芳、烏來一般日定額表。桃園頁可選桃園國際機場排班上車，起程 105 元，按續程估算 15% 停留服務費。三個機場選項都預設關閉。
- 只計算單趟一般陸上跳表。船票、離島包車、預約接送及多元計程車報價請分開確認。

## 使用

打開 <https://taxi.sectools.tw/>，或：

```bash
git clone https://github.com/stwater20/taxi.git
cd taxi
python3 -m http.server 8000
```

然後開 `http://localhost:8000`。

> **注意：** 瀏覽器的定位 API 只在 HTTPS 或 `localhost` 下可用。用 `file://` 直接開檔案，多數瀏覽器會拒絕給定位權限。

### 部署到 GitHub Pages

`.github/workflows/pages.yml` 已經寫好了。到 repo 的 Settings → Pages，把 Source 設成 **GitHub Actions**，推上 main 就會自動發佈。

要照 SecTools 其他工具的慣例掛自己的子網域（例如 `taxi.sectools.tw`），在 repo 根目錄加一個 `CNAME` 檔案寫入網域，再到 DNS 設一筆 CNAME 指向 `<username>.github.io` 即可。

## 準確度

手機定位和車上計費表可能產生落差，常見原因如下。

- 隧道、地下道、高架橋下、高樓密集區的訊號遮蔽
- GPS 取樣是折線，會把彎道抄近路，實際里程通常被低估
- 車上計程表以輪速脈衝計算，那才是法定計費依據

估算僅供參考，實際車資請以車上計費表及當地運價公告為準。

## GPS 部署與離線底圖

Cloudflare 由一條 `Security headers (all hostnames)` 統一設定 `Permissions-Policy: geolocation=(self), camera=(), microphone=()`。無需再為個別網站覆寫相同標頭。瀏覽器仍須取得使用者授權，博物館不會要求定位。

街道簡圖 © [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，使用 [Geofabrik 台灣摘錄](https://download.geofabrik.de/asia/taiwan.html) 的 `taiwan-261221.osm.pbf`。路網經篩選、合併、簡化、分區和差分編碼，包含主要道路、部分具名街道、河流與鐵路，省略部分小巷。黃線按 GPS 取樣點連線，無導航或道路吸附功能。查看大範圍或缺少街道資料時沿用國省道簡圖。兩套圖資分開儲存和繪製。

衍生街道資料庫採 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，可從 [index.html 原始檔](https://raw.githubusercontent.com/stwater20/taxi/main/index.html) 擷取 `id="osmMap"` 的 JSON。每格含萬分之一度的西、南、東、北界和圖層陣列，圖層包含類型、以 `unpack` 讀取的座標和路名索引。示範路線亦取自 OSM。重建時另外安裝 osmium、shapely、pyshp 和 pyproj，執行 `python3 tools/build_osm.py taiwan-261221.osm.pbf > osm.json`，以產出內容替換該 JSON。

內嵌圖資取自內政部國土測繪中心的[鄉鎮市區界線](https://data.gov.tw/dataset/7440)（TOWN_MOI_1140318，經 [pdmaptw](https://github.com/plotdb/pdmaptw) 轉換）及[國道及省道道路中線](https://data.gov.tw/dataset/73232)（1151110）。圖資依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)提供，簡化後僅用於路線示意。重建底圖時才需要安裝 pyshp、pyproj、shapely，執行 `python3 tools/build_map.py town.map.js roads.zip`。一般使用不需要建置。

## 離線語音

裝置語音只選瀏覽器標記為 `localService` 且語言符合的項目，未安裝對應語音時會顯示字幕。台語預設使用內建 AI 合成片段，透過 Web Audio 在本機依車資和里程拼接。合成發音及接續處可能不夠自然。語音及圖資隨 HTML 提供，無須將個別行程或座標傳給地圖或語音服務。

`taigiAudio` 使用 Ryan Jelinek 的 [Guā-hâng TTS](https://huggingface.co/Ryanjelly/gua-hang-taigi-tts/tree/c436620d4d06566b3d2cbef76ea152906dc3f34c) 合成，訓練語料為意傳科技台灣媠聲 Suí-siann 0.2.1（王秀容朗讀）。本專案撰寫台羅台詞、合成、裁切、調整音量及編碼，合成片段依 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享。[模型授權及出處](https://huggingface.co/Ryanjelly/gua-hang-taigi-tts/blob/main/LICENCES.md)。

若要重製，請使用 Python 3.11、該版本的模型及其 requirements.txt，並安裝 FFmpeg。執行 `PYTHONPATH=/path/to/gua-hang-taigi-tts python3 tools/build_taigi.py > taigi.json`，以結果替換 `id="taigiAudio"` 的 JSON。三項分別是取樣率、各片段的起始位置與長度（以樣本為單位）、Base64 MP3。

## 技術

零依賴、零建置。原生 HTML / CSS / JavaScript，一個檔案。

- 距離：Haversine 公式，地球半徑取 IUGG 平均值 6,371,008.8 公尺
- 定位：`watchPosition` + `enableHighAccuracy`
- 里程：錨點法。門檻為 `max(5 公尺, 精度)`，有都卜勒速度時改用 `max(3 公尺, 精度 × 0.3)` 且速度不超過時速 5 公里不計里程；精度差於 45 公尺的定位整筆丟棄
- 七段顯示器：執行時用 SVG polygon 生成，未點亮的段落保留微光 —— 真的表就是這樣

### 更新費率和試算頁

修改 `index.html` 的基礎費率、計算公式或街景後，執行 `node tools/build_fares.mjs`。這會同步首頁和比較頁的縣市連結、比較頁費率、22 份 `fares/<slug>/index.html` 及網站地圖。各縣市文案和來源位於 `tools/regions.mjs`，試算頁版型在 `tools/city.tmpl`。若更改分享圖標題或插畫，安裝 Playwright 與 Chrome 後加上 `--posters` 參數產生 1200 × 630 分享圖。

調整價格時請檢查費率更新日期、網站地圖、問答範例和博物館教學。一般日參考表採 `PRESETS` 所列基準，互動試算透過 `rateFor` 根據生效日調整。當改表日到來，也要更新靜態範例日期與價格。

### 測試

```bash
node tools/build_fares.mjs --check
node --test tests/fare.test.mjs
python3 tests/check_links.py
# 選用瀏覽器回歸測試，需要 Chrome 與 Playwright。僅使用模擬座標。
node tests/browser.cjs
node tests/browser.cjs https://taxi.sectools.tw/
node tests/regions.cjs
node tests/regions.cjs https://taxi.sectools.tw/
```

測試不複製一份計算邏輯來測，而是**直接從 `index.html` 抽出 `fare-math` 區塊執行** —— 測到的就是實際出貨的那份程式碼，不會出現「測試過了但網頁是另一份」的狀況。

CI 另外設了三道守門，任何一道失敗就不給合併：

1. 程式碼中不得出現 `fetch` / `XMLHttpRequest` / `sendBeacon` / `WebSocket` / `localStorage` / `indexedDB` / `document.cookie` 等連線或儲存 API
2. CSP 的 `connect-src 'none'` 必須存在
3. 不得引用任何外部資源（CDN、字型、圖片）

## Roadmap

- [ ] Service Worker，離線重整也能用（取捨：這會用到 Cache Storage，等於在裝置上寫入檔案。雖然快取的只有網頁本身、不含任何位置資料，但會讓「零寫入」的說法變複雜。若要做，必須做成使用者主動開啟的選項，並在介面上明說）
- [x] 全台 22 縣市獨立試算與比較
- [ ] 擴充其他縣市春節加成期間自動判定（需要每年更新公告日期）
- [ ] 深色／淺色主題

## 歡迎貢獻

**最有價值的貢獻是費率更新。** 各縣市調整費率時我們不一定會第一時間發現，如果你搭車時發現算出來的跟車上的表差很多，或收到新的地方運價公告，有兩種方式：

- **開一個 [issue](https://github.com/stwater20/taxi/issues)**，附上縣市與數字就好，寫一句話也可以，我們來改。
- **直接發 PR**：基礎費率在 `index.html` 的 `PRESETS`，時段與日期相關計算在 `fare-math` 區段。記得同步更新 `RATES_UPDATED` 的日期、README 的費率表，以及 `tests/fare.test.mjs` 裡對應的數字 —— CI 會幫你確認算出來的結果合理。

其他 PR 也一律歡迎。唯一的硬性規則：**任何會送出網路請求、或把資料寫進裝置的變更，一律不收。** 這是這個專案存在的理由，CI 也會自動擋下來。

新增費率時請附上來源（縣市政府交通局或公共運輸處的公告連結），這樣下一個人才知道數字從哪裡來、什麼時候該重新確認。

## 關於

這個跳表是 **[SecTools.tw](https://sectools.tw/tools)** 工具集的一員 —— 一堆免費、開放原始碼、免安裝的線上小工具，由 [@stwater20](https://github.com/stwater20) 維護。

同一個系列裡，幾個氣味相投的：

| 工具 | 做什麼 |
| --- | --- |
| [密碼外洩查詢與強度檢測](https://password.sectools.tw/) | 查密碼是否曾外洩、測強度與破解時間。**密碼全程在瀏覽器端處理、絕不外送** —— 跟這個跳表同一套哲學 |
| [新北垃圾車倒數](https://ntpc-trash-countdown.sectools.tw/) · [台北垃圾車倒數](https://tpe-trash-countdown.sectools.tw/) | 選家附近的清運點，即時倒數垃圾車抵達時間，一鍵加進手機日曆 |
| [颱風假機率計算器](https://typhoon.sectools.tw/) | 依停班停課法規門檻與近十年各縣市歷史數據，估算隔天到底放不放 |
| [台灣連假倒數](https://taiwan-holiday-countdown.sectools.tw/) | 下一個連假還有幾天，附「請最少假、休最長假」的攻略 |
| [台灣油價預測](https://oil-price.sectools.tw/) | 依中油浮動油價機制試算下週漲跌，並公開追蹤每次預測的準確度 |
| [台灣資安活動倒數](https://taiwan-security-deadlines.sectools.tw/) | AIS3、臺灣好厲駭、HITCON、CYBERSEC 等報名截止倒數，可訂閱行事曆 |

完整清單在 **[sectools.tw/tools](https://sectools.tw/tools)**。

## 授權

程式碼依 [MIT](LICENSE) 授權。街道路網、國土測繪中心圖資與台語合成片段分別適用上方列出的授權。

---

<details>
<summary>English</summary>

A GPS-based taxi meter for Taiwan, running entirely in the browser.

Coordinates stay in tab memory. GPS starts only on request. Route capture is optional and off by default. If enabled, a trip can be previewed, stamped, downloaded or shared after stopping. Clear the route or reset the meter to discard the points. See [PRIVACY.md](PRIVACY.md) for details.

Fares are estimates. The certified meter in the vehicle determines the actual fare. The code is MIT licensed. Taiwan map data is provided by NLSC under the Open Government Data License 1.0.

</details>
