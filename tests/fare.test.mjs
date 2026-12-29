// 零相依。直接從 index.html 抽出 fare-math 區塊執行 ——
// 測的是實際出貨的那份程式碼，不是複製品。
//   node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Script } from "node:vm";


const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const raw = html.split("fare-math:start")[1]?.split("fare-math:end")[0];
assert.ok(raw, "index.html 裡找不到 fare-math 標記區塊");
// 標記本身寫在註解裡，切掉頭尾殘留的註解片段
const block = raw.slice(raw.indexOf("*/") + 2, raw.lastIndexOf("/*"));

const { computeFare } = await import(
  "data:text/javascript," + encodeURIComponent(block + "\nexport { computeFare };")
);

// 與 index.html 的 PRESETS 對應。改費率時兩邊都要動，這裡的測試就是提醒。
const RATES = {
  北北基:   { base:85,  baseDist:1250, stepDist:200, step:5, waitSec:60,  wait:5, night:20, nightPct:0  },
  桃園:     { base:90,  baseDist:1250, stepDist:200, step:5, waitSec:80,  wait:5, night:0,  nightPct:0  },
  新竹:     { base:100, baseDist:1250, stepDist:200, step:5, waitSec:80,  wait:5, night:20, nightPct:0  },
  台中:     { base:85,  baseDist:1250, stepDist:200, step:5, waitSec:60,  wait:5, night:20, nightPct:0  },
  彰化:     { base:85,  baseDist:1250, stepDist:200, step:5, waitSec:60,  wait:5, night:20, nightPct:0  },
  南投:     { base:100, baseDist:1850, stepDist:200, step:5, waitSec:100, wait:5, night:20, nightPct:0  },
  台南: { base:85,  baseDist:1250, stepDist:200, step:5, waitSec:100, wait:5, night:0,  nightPct:20 },
  屏東:     { base:100, baseDist:1000, stepDist:200, step:5, waitSec:150, wait:5, night:0,  nightPct:0, code:"pingtung" },
  宜蘭日:   { base:120, baseDist:1500, stepDist:250, step:5, waitSec:120, wait:5, night:0,  nightPct:0  },
  宜蘭夜:   { base:120, baseDist:1250, stepDist:200, step:5, waitSec:100, wait:5, night:0,  nightPct:0  }
};
const fare = (m, idle, r, night = false) => computeFare(m, idle, RATES[r], night).total;

test("起程運價：起程距離內一律只收起跳價", () => {
  assert.equal(fare(0, 0, "北北基"), 85);
  assert.equal(fare(800, 0, "北北基"), 85);
  assert.equal(fare(1250, 0, "北北基"), 85);   // 剛好走完起程距離，還沒跳
  assert.equal(fare(0, 0, "桃園"), 90);
});

test("續程運價：超過起程距離後每 200 公尺跳一次，不足一段仍以一段計", () => {
  assert.equal(fare(1251, 0, "北北基"), 90);   // 多走 1 公尺就跳第一次
  assert.equal(fare(1450, 0, "北北基"), 90);   // 剛好第一段結束
  assert.equal(fare(1451, 0, "北北基"), 95);
  assert.equal(fare(3000, 0, "北北基"), 130);
  assert.equal(fare(5000, 0, "北北基"), 180);
  assert.equal(fare(10000, 0, "北北基"), 305);
});

test("延滯計時：未滿一個計時單位不跳表", () => {
  assert.equal(fare(1000, 59, "北北基"), 85);
  assert.equal(fare(1000, 60, "北北基"), 90);
  assert.equal(fare(1000, 125, "北北基"), 95);
  assert.equal(fare(1000, 99, "台南"), 85);   // 台南是每 100 秒
  assert.equal(fare(1000, 100, "台南"), 90);
  assert.equal(fare(1000, 79, "桃園"), 90);       // 桃園是每 80 秒
  assert.equal(fare(1000, 80, "桃園"), 95);
});

test("夜間加成（定額）：北北基、台中每趟固定加 20 元", () => {
  assert.equal(fare(3000, 0, "北北基", true), 150);
  assert.equal(fare(3000, 0, "台中", true), 150);
  assert.equal(fare(3000, 0, "北北基", false), 130);
});

test("夜間加成（比例）：台南依日間運價加兩成", () => {
  assert.equal(fare(3000, 0, "台南", false), 130);
  assert.equal(fare(3000, 0, "台南", true), 156);   // 130 × 1.2
  assert.equal(fare(1250, 0, "台南", true), 102);   // 85 × 1.2 = 102
});

test("夜間加成計入延滯計時後的金額", () => {
  const r = RATES["台南"];
  const day = computeFare(3000, 200, r, false);
  const night = computeFare(3000, 200, r, true);
  assert.equal(day.total, 140);                          // 85 + 45 + 10
  assert.equal(night.nightFee, Math.round(140 * 0.2));
  assert.equal(night.total, 168);
});

test("桃園沒有夜間加成", () => {
  assert.equal(fare(3000, 0, "桃園", true), fare(3000, 0, "桃園", false));
});

test("春節／其他加成直接疊加在最後", () => {
  const r = { ...RATES["北北基"], extra: 30 };
  assert.equal(computeFare(3000, 0, r, false).total, 160);
  // 額外加成不列入夜間加成的計算基礎
  assert.equal(computeFare(3000, 0, { ...RATES["台南"], extra: 50 }, true).total, 206);
});

test("負里程、缺欄位等異常輸入不會算出怪數字", () => {
  assert.equal(fare(-500, 0, "北北基"), 85);
  const bare = { base:85, baseDist:1250, stepDist:200, step:5, waitSec:60, wait:5 };
  const out = computeFare(3000, 0, bare, true);
  assert.equal(out.nightFee, 0);      // 沒設定夜間加成就不加
  assert.equal(out.total, 130);
});

test("起程距離不是每個縣市都一樣", () => {
  // 南投 1850 公尺才跳第一次，屏東 1000 公尺就跳
  assert.equal(fare(1850, 0, "南投"), 100);
  assert.equal(fare(1851, 0, "南投"), 105);
  assert.equal(fare(1000, 0, "屏東"), 100);
  assert.equal(fare(1001, 0, "屏東"), 105);
  assert.equal(fare(1500, 0, "宜蘭日"), 120);
  assert.equal(fare(1501, 0, "宜蘭日"), 125);
});

test("宜蘭深夜是換一整套費率，不是在日間費率上加成", () => {
  // 起跳價一樣是 120，但起程距離與續程單位都變短，所以同一段路夜間比較貴
  assert.equal(RATES.宜蘭日.base, RATES.宜蘭夜.base);
  assert.ok(fare(5000, 0, "宜蘭夜") > fare(5000, 0, "宜蘭日"));
  assert.equal(fare(5000, 0, "宜蘭日"), 190);
  assert.equal(fare(5000, 0, "宜蘭夜"), 215);
  // 兩者都不該再疊夜間加成
  assert.equal(fare(5000, 0, "宜蘭夜", true), fare(5000, 0, "宜蘭夜", false));
});

test("續程單位不是每個縣市都 200 公尺", () => {
  // 宜蘭白天是每 250 公尺才跳一次
  assert.equal(RATES.宜蘭日.stepDist, 250);
  assert.equal(fare(1750, 0, "宜蘭日"), 125);
  assert.equal(fare(1751, 0, "宜蘭日"), 130);
});

test("同一趟路，各縣市算出來的車資都在合理範圍", () => {
  for (const [name, r] of Object.entries(RATES)) {
    const total = computeFare(5000, 0, r, false).total;
    assert.ok(total >= r.base, `${name} 車資不該低於起跳價`);
    assert.ok(total > 100 && total < 400, `${name} 走 5 公里算出 ${total} 元，超出合理範圍`);
  }
});

test("明細各項相加等於總計", () => {
  for (const name of Object.keys(RATES)) {
    for (const night of [false, true]) {
      const r = { ...RATES[name], extra: 20 };
      const b = computeFare(7321, 247, r, night);
      assert.equal(
        b.total, b.r.base + b.stepFee + b.waitFee + b.nightFee + b.serviceFee + b.extra,
        `${name} 夜間=${night} 明細與總計不符`
      );
    }
  }
});

const { taipeiRate, splitFare, taiwanHour } = await import(
  "data:text/javascript," + encodeURIComponent(block + "\nexport { taipeiRate, splitFare, taiwanHour };")
);
test("北北基按台灣日期切換費率，春節末日仍加收，改表前維持原價", () => {
  const rate = at => ({ ...RATES.北北基, ...taipeiRate(Date.parse(at)) });
  assert.equal(rate("2027-01-31T15:59:59Z").extra, 0);
  assert.equal(rate("2027-01-31T16:00:00Z").extra, 50);
  assert.equal(rate("2027-02-10T15:59:59Z").extra, 50);
  assert.equal(rate("2027-02-10T16:00:00Z").extra, 0);
  const old = rate("2027-03-31T15:59:59Z"), revised = rate("2027-03-31T16:00:00Z");
  assert.equal(computeFare(5000, 0, old, true).total, 200);
  assert.equal(computeFare(5000, 0, revised, true).total, 225);
  assert.equal(taiwanHour(Date.parse("2027-03-31T15:00:00Z")),23);
});
test("分攤到整元，處理餘數", () => {
  assert.equal(splitFare(195,4), "3 人付 49 元，1 人付 48 元");
  assert.equal(splitFare(180,3), "每人 60 元");
});

const { PRESETS, affordableMeters, isNight, distanceLabel, rateFor } = await import(
  "data:text/javascript," + encodeURIComponent(block + html.match(/const PRESETS = \{[\s\S]*?\n\};/)[0] +
  "\nexport { PRESETS, affordableMeters, isNight, distanceLabel, rateFor };")
);
const shipped = code => ({...PRESETS[code], code});

test("高雄夜間改用短距離、短延滯，沒有額外百分比", () => {
  const r = shipped("kaohsiung");
  const cost = (m,s=0) => computeFare(m,s,r,true).total;
  assert.equal(cost(1042,82),85);
  assert.equal(cost(1043),90);
  assert.equal(cost(1209),90);
  assert.equal(cost(1210),95);
  assert.equal(cost(1042,83),90);
  assert.equal(cost(5000),205);
  assert.equal(cost(10000,600),390);
  assert.equal(computeFare(5000,0,r,false).total,180);
  assert.equal(computeFare(5000,0,r,true).nightFee,0);
  assert.equal(r.baseDist,1250);
});

test("嘉義縣市 22 時起夜間加 20 元，早上 6 時回到日間", () => {
  const t = time => Date.parse("2026-12-29T" + time + ":00+08:00");
  assert.equal(isNight(t("21:59"),"chiayi"),false);
  assert.equal(isNight(t("22:00"),"chiayi"),true);
  assert.equal(isNight(t("22:59"),"taipei"),false);
  assert.equal(isNight(t("23:00"),"kaohsiung"),true);
  assert.equal(isNight(t("05:59"),"chiayi"),true);
  assert.equal(isNight(t("06:00"),"chiayi"),false);
  assert.equal(computeFare(1470,99,shipped("chiayi"),true).total,125);
  assert.equal(computeFare(1471,100,shipped("chiayi"),false).total,115);
});

test("宜蘭按所選時段切換，手動加成只算一次", () => {
  const r = {...shipped("yilan"),extra:50};
  assert.equal(computeFare(5000,0,r,false).total,240);
  assert.equal(computeFare(5000,0,r,true).total,265);
});

test("預算包含起跳、延滯、夜間與其他加成，處理下限與上限", () => {
  const r = shipped("taipei");
  assert.equal(affordableMeters(84,0,r,false),-1);
  assert.equal(affordableMeters(85,0,r,false),1250);
  assert.equal(affordableMeters(300,0,r,false),9850);
  assert.equal(affordableMeters(300,180,r,false),9250);
  assert.equal(affordableMeters(300,0,r,true),9050);
  assert.equal(affordableMeters(300,180,{...r,extra:50},true),6450);
  assert.equal(distanceLabel(affordableMeters(300,0,{...r,step:0},false)),"至少 999 公里");
  assert.equal(distanceLabel(affordableMeters(50,0,r,false)),"預算不足");
});

test("各地預算上限恰好可負擔，再走一公尺就超過", () => {
  for(const code of Object.keys(PRESETS)) {
    const r = shipped(code);
    for (const night of [true,false]) for (const sec of [0,83,499]) for (const budget of [1,85,127,249,300,9999,99999]) {
      const cost = m => computeFare(m,sec,r,night).total;
      const m = affordableMeters(budget,sec,r,night);
      if (m < 0) assert.ok(cost(0)>budget);
      else {
        assert.ok(cost(m)<=budget);
        assert.ok(m===999000 || cost(m+1)>budget);
      }
    }
  }
});

test("所有頁面內嵌程式可解析", () => {
  const regions = readdirSync(new URL("../fares/",import.meta.url),{withFileTypes:true}).filter(d=>d.isDirectory());
  assert.equal(regions.length,22);
  for (const filename of ["index.html","fares.html","museum.html", ...regions.map(d=>"fares/"+d.name+"/index.html")]) {
    const source = readFileSync(new URL("../" + filename,import.meta.url),"utf8");
    const scripts = [...source.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(scripts.length > 0, filename);
    for (const [,code] of scripts) new Script(code,{filename});
  }
});

test("全台 22 縣市日夜試算，5 公里無等候的基準價格", () => {
  const expected = {
    taipei:[180,200], newtaipei:[180,200], keelung:[180,200], taoyuan:[185,185],
    hsinchu:[195,215], hsinchucounty:[195,215], miaoli:[195,215],
    taichung:[180,200], changhua:[180,200], nantou:[180,200], yunlin:[195,215],
    chiayi:[190,210], chiayicounty:[190,210], tainan:[180,216],
    kaohsiung:[180,205], pingtung:[200,240], yilan:[190,215], hualien:[190,210],
    taitung:[210,230], penghu:[220,240], kinmen:[200,240], lienchiang:[215,215]
  };
  assert.deepEqual(Object.keys(expected), Object.keys(PRESETS).filter(k=>k!=="custom"));
  for (const [key,prices] of Object.entries(expected)) {
    const r = rateFor(key,Date.parse("2026-12-29T12:00:00+08:00"));
    assert.deepEqual([false,true].map(n=>computeFare(5000,0,r,n).total),prices,key);
  }
});
test("花蓮元旦、北北基春節和四月改表依台灣時間切換", () => {
  const hl = at => rateFor("hualien",Date.parse(at));
  const old = hl("2026-12-31T15:59:59Z"), revised = hl("2026-12-31T16:00:00Z");
  for (const night of [true,false]) {
    assert.equal(computeFare(5000,119,revised,night).total-computeFare(5000,119,old,night).total,20);
  }
  for (const code of ["taipei","newtaipei","keelung"]) {
    assert.equal(rateFor(code,Date.parse("2027-02-03")).extra,50);
    assert.equal(rateFor(code,Date.parse("2027-04-01")).night,30);
  }
  assert.equal(rateFor("taoyuan",Date.parse("2027-04-01")).base,90);
  assert.equal(rateFor("hsinchu",Date.parse("2027-02-03")).extra,0);
});
test("離島與特殊夜間表逐一驗證起程、續跳、延滯邊界", () => {
  for(const [code,night,base,m,step,sec,fee] of [
    ["penghu",false,120,1000,200,90,5],["penghu",true,120,834,180,90,5],
    ["kinmen",false,100,1000,200,120,5],["kinmen",true,120,1000,200,120,6],
    ["lienchiang",true,120,1250,200,120,5],["pingtung",true,120,1000,167,125,5],
    ["pingtung",false,100,1000,200,150,5],["yilan",false,120,1500,250,120,5],
    ["yilan",true,120,1250,200,100,5],["taitung",true,120,834,192,100,5],
    ["hualien",true,100,834,192,100,5],["yunlin",true,120,1250,200,100,5]
  ]) {
    const cost = (d,s=0)=>computeFare(d,s,shipped(code),night).total;
    assert.equal(cost(m,sec-1),base,code);
    assert.equal(cost(m,sec),base+fee,code);
    assert.equal(cost(m+step),base+fee,code);
    assert.equal(cost(m+step+1),base+2*fee,code);
  }
  const start = Date.parse("2026-12-29T22:00:00+08:00");
  for (const code of ["yunlin","chiayi","chiayicounty","hualien","taitung"]) {
    assert.equal(isNight(start-1,code),false);
    assert.equal(isNight(start,code),true);
  }
});

test("桃園機場排班另收續程服務費，不重複加收起程和延滯", () => {
  const r = {...shipped("taoyuan"),airportPickup:true};
  assert.equal(computeFare(1250,0,r,false).total,105);
  const b = computeFare(5000,160,r,true);
  assert.equal(b.stepFee,95);
  assert.equal(b.serviceFee,14);
  assert.equal(b.waitFee,10);
  assert.equal(b.total,224);
  assert.equal(affordableMeters(224,160,r,false),5050);
  assert.equal(r.base,90);
});
