// Run with Playwright and Chrome. All coordinates and permission transitions are simulated.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const {pathToFileURL} = require("node:url");
const path = require("node:path");
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname,"../index.html")).href;
const dir = process.argv[3];
(async()=>{
  const browser = await chromium.launch({channel:"chrome"});
  try {
    const ctx = await browser.newContext({locale:"zh-TW",viewport:{width:390,height:844},hasTouch:true});
    const page = await ctx.newPage(), errors=[], external=[];
    page.setDefaultTimeout(6000);
    page.on("dialog",d=>d.accept());
    page.on("pageerror",e=>{console.error(e); errors.push(e.message);});
    page.on("request",r=>{if (!r.isNavigationRequest()) external.push(r.url());});
    const click = id=>page.locator("#"+id).click();
    const read = s=>page.evaluate(s);
    const shot = async (name,el)=>{ if(dir) await (el?page.locator(el):page).screenshot({path:path.join(dir,name+".png")}); };
    await page.addInitScript(()=>{
      window.watches=[];
      navigator.geolocation.watchPosition=(f,e)=>{watches.push({f,e});return watches.length-1};
      navigator.geolocation.clearWatch=id=>watches[id].cleared=true;
      window.fix=(lon,lat=25.045,accuracy=5,speed=12,i=watches.length-1)=>{
        window.ts=(window.ts||Date.now())+30000;
        watches[i].f({timestamp:ts,coords:{latitude:lat,longitude:lon,accuracy,speed}});
      };
      window.rejectGPS=(code=1,i=watches.length-1)=>watches[i].e({code});
      navigator.canShare=()=>true;
      navigator.share=async ({files})=>{window.shared=files[0];};
    });
    await page.goto(base);
    assert.equal(await page.title(),"計程車跳表模擬器 | SecTools.tw");
    if (process.argv.includes("--expect-blocked")) {
      assert.ok(await read("blocked"));
      for(let i=0;i<2;i++) {
        await click("kFree");await click("kGo");
        assert.deepEqual(await read("[state,watches.length,receipt.hidden,shift.trips,err.hidden]"),["idle",0,true,0,false]);
      }
      await click("demo");await click("kGo");
      await page.waitForTimeout(2400);
      await click("kPay");
      assert.deepEqual(await read("[state,watchId,postcard.hidden,shift.trips]"),["done",null,false,0]);
      await click("kFree");await click("kGo");
      assert.deepEqual(await read("[state,receipt.hidden,route.length,watches.length]"),["running",true,1,0]);
      await click("kFree");
      assert.deepEqual(errors,[]);
      console.log("PASS restrictive policy, no GPS requests, no false receipts, demo route and restart");
      return;
    }
    assert.ok(await read("!blocked"),"Permissions-Policy blocks geolocation");
    await read('voice.checked=false; document.querySelector("[name=snd][value=off]").checked=true');
    await page.waitForTimeout(1450);
    await shot("home");
    for(const width of [320,375,420,1024,390]) {
      await page.setViewportSize({width,height:844});
      assert.equal(await read("document.documentElement.scrollWidth"),width,"width "+width);
    }
    assert.equal(await read("watches.length"),0);
    // Local-only voice selection. Simulate missing packs and distinguish Mandarin,
    // Cantonese and Hokkien even on machines with no voices installed.
    await page.evaluate(()=>{
      window.spoken=[];
      window.testVoices=["zh-TW","zh-HK","en-US","ja-JP","nan-TW","yue-HK"].map(lang=>({
        name:lang,lang,voiceURI:lang,localService:true
      }));
      window.testVoices.unshift({name:"Cloud",lang:"zh-TW",voiceURI:"Cloud",localService:false});
      Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(text){this.text=text}}});
      Object.defineProperties(speechSynthesis,{
        getVoices:{value:()=>testVoices},
        speak:{value:u=>{spoken.push([u.lang,u.text,u.voice.localService]);u.onend?.()}},
        cancel:{value:()=>{}}
      });
      document.getElementById("voice").checked=true;
      refreshVoices();
    });
    await click("btnSettings");
    for (const [lang,match,word] of [["zh",/^zh-TW$/,"車資"],["ja",/^ja/,"運賃"],["en",/^en/,"Taiwan dollars"],["yue",/^(zh|yue)-HK/,"行咗"]]) {
      await page.selectOption("#voiceLang",lang);
      await click("btnSoundTest");
      const [locale,line,local]=await read("spoken.at(-1)");
      assert.match(locale,match);
      assert.ok(local && line.includes(word) && line.includes("130"));
      assert.equal(await read("localVoices().some(v=>!v.localService)"),false);
      const parts=await read('spoken.length');
      await read('say(startSpeech({nightFee:1},{nightPct:20,extra:50}));say([["pause"]]);say([["resume"]]);say([["jam",3,95]]);say([["fare",125]]);say([["end",3.5,8,130]])');
      const messages=await read('spoken.slice('+parts+')');
      assert.equal(messages.length,6);
      assert.ok(messages.every(([code,s])=>code===locale && s && !s.includes("undefined")));
      assert.ok(messages[0][1].includes("20") && messages[0][1].includes("50"));
      assert.ok(messages[5][1].includes("3.5") && messages[5][1].includes("130"));
    }
    await read('testVoices=testVoices.filter(v=>!v.localService);refreshVoices()');
    await page.selectOption("#voiceLang","zh");
    await click("btnSoundTest");
    assert.match(await page.textContent("#soundHint"),/字幕/);
    await page.selectOption("#voiceLang","nan");
    await click("btnSoundTest");
    await page.waitForFunction(()=>speaking?.sources?.length>2);
    assert.ok(await read('speaking.sources.every(s=>s.buffer.duration>0)'));
    assert.deepEqual(await read('taigiNumber(215)'),["200","1","10","5"]);
    assert.deepEqual(await read('taigiNumber(130)'),["100","30"]);
    assert.deepEqual(await read('taigiNumber(105.5)'),["100","zero","5","point","5"]);
    assert.ok(await read('taigiClips("end",12.3,30,215).every(key=>clipBank.clips[key])'));
    await shot("voice","#voiceOpts");
    await click("voice");
    assert.equal(await read('speaking'),null);
    await click("sheetDone");
    const footer=await page.locator("footer .links a").evaluateAll(links=>links.map(l=>[getComputedStyle(l).color,getComputedStyle(l).fontSize,!!l.querySelector("svg")]));
    assert.ok(footer.every(x=>x[0]===footer[0][0] && x[1]===footer[0][1]));
    assert.equal(footer.at(-1)[2],true);
    await shot("footer","footer nav");
    await page.click('a[href="#estimate"]');
    assert.match(await page.textContent("#estimateResult"),/NT\$\d+/);
    await page.fill("#people","4");
    await shot("estimate","#estimate");
    await page.selectOption("#cityPick","kaohsiung");
    await page.fill("#minutes","0");
    await page.selectOption("#period","night");
    assert.match(await page.textContent("#estimateResult"),/NT\$205/);
    assert.match(await page.textContent("#budgetResult"),/8[.]223 公里/);
    await page.click('[data-km="10"]');
    assert.match(await page.textContent("#estimateResult"),/NT\$355/);
    await page.fill("#budget","84");
    assert.match(await page.textContent("#budgetResult"),/至少需要 85 元/);
    await page.fill("#budget","300");
    await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async t=>{window.copied=t;}}}));
    await click("copyQuote");
    assert.match(await read("window.copied"),/高雄市夜間.*10 公里.*355 元/);
    assert.doesNotMatch(await read("window.copied"),/TAX-0520|座標|GPS/);
    await page.selectOption("#cityPick","chiayi");
    assert.match(await page.textContent("#nightHours"),/22:00/);
    assert.equal(await read("presetSel.value"),"chiayi");
    await page.selectOption("#cityPick","taipei");
    await page.selectOption("#period","day");
    await page.click('[data-km="5"]');
    await page.fill("#minutes","3");
    await click("applyBudget");
    assert.equal(await read("budgetLimit"),300);
    assert.equal(await read("watches.length"),0);
    for (let n=0;n<2;n++) {
      await click("kFree"); await click("kGo");await click("kGo");await read("rejectGPS()");
      assert.equal(await read("budgetLimit"),null);
      assert.deepEqual(await read("[state,receipt.hidden,shift.trips,shift.revenue,watches.length]"),["idle",true,0,0,n+1]);
    }
    await click("kGo");await click("kFree");await click("kGo");
    await read("rejectGPS(1,2);fix(121.51,25,5,10,2)");
    assert.deepEqual(await read("[state,samples,receipt.hidden,watches[2].cleared]"),["running",0,true,true]);
    await click("kPay");
    assert.equal(await read("receipt.hidden"),true);
    await read("rejectGPS(2);fix(121.51,25,90);fix(121.51);fix(121.514)");
    assert.deepEqual(await read("[discarded,samples,route.length,err.hidden]"),[1,3,0,true]);
    await read("rejectGPS()");
    assert.deepEqual(await read("[state,anchor,watchId,receipt.hidden]"),["paused",null,null,true]);
    await click("kGo");
    const distance=await read("meters");
    await read("fix(121.54)");
    assert.equal(await read("meters"),distance);
    await click("kPay");await click("kPay");
    assert.deepEqual(await read("[state,shift.trips,receipt.hidden,postcard.hidden]"),["done",1,false,true]);
    await click("kFree");await click("kGo");await page.waitForTimeout(2250);
    assert.deepEqual(await read("[state,receiptActions.hidden,receiptData,receiptText]"),["running",true,null,""]);
    await click("kFree");await click("record");await click("kGo");
    await read("fix(121.510); fix(121.513); fix(121.515,25.042); fix(121.521,25.042); fix(121.525,25.042); fix(121.525,25.036); fix(121.532,25.036)");
    await page.click("#liveRoute summary");
    await page.waitForSelector("#liveMap:visible");
    assert.ok(await read("streetCells.length>0 && lastRendered===route.at(-1)"));
    await shot("live","#liveRoute");
    await click("nearby");
    assert.equal(await page.getAttribute("#nearby","aria-pressed"),"true");
    await click("kPause");await click("kGo");
    await read("fix(121.534,25.036);fix(121.535,25.033);fix(121.543,25.033)");
    await click("kPay");
    assert.deepEqual(await read("[route.length,route[7].start,anchor,watchId,maskRoute.checked,postcard.hidden]"),[10,true,null,null,true,false]);
    assert.equal(await read("visiblePath(route,true).length"),8);
    assert.ok(await read("liveRoute.hidden && !liveRoute.open && !lastRendered && liveMap.getContext('2d').getImageData(0,0,1,1).data[3]===0"));
    assert.ok(await read("streetCells.some(c=>c[4].some(group=>group.lines))"));
    await shot("card","#postcard");
    await click("useTrip");
    assert.ok(await read('estimateResult.textContent.includes("NT$"+receiptData.total)'));
    assert.equal(await read("visiblePath([{lat:25,lon:121},{lat:25,lon:121.001}],true).length"),0);
    await page.click("#stamps button:nth-child(2)");await click("shareCard");
    await page.waitForFunction(()=>!!window.shared);
    assert.equal(await read("shared.type"),"image/png");
    const file=page.waitForEvent("download");await click("saveCard");
    assert.match((await file).suggestedFilename(),/\.png$/);
    const masked=await read("routeCanvas.toDataURL()");
    await click("maskRoute");
    assert.ok(masked!==await read("routeCanvas.toDataURL()"));
    await click("maskRoute");
    assert.equal(masked===await read("routeCanvas.toDataURL()"),true);
    await click("forgetRoute");
    assert.deepEqual(await read("[route.length,postcard.hidden,receipt.hidden,maskRoute.checked]"),[0,true,false,true]);
    await click("kFree");
    assert.deepEqual(await read("[km.dataset.raw||null,minutes.dataset.raw||null,km.value,minutes.value]"),[null,null,"5","3"]);
    await click("demo");await click("applyBudget");await click("kGo");
    assert.deepEqual(await read("[flag.textContent,cityPick.disabled,nextTick.hidden,budgetStatus.hidden,spent.max]"),["載客",true,false,false,300]);
    await click("kPause");
    assert.equal(await read("flag.textContent"),"暫停");
    assert.equal(await page.getAttribute(".quick a[href='fares.html']","target"),"_blank");
    await shot("paused","#nextTick");
    await click("kGo");
    await read("for(let i=0;i<350;i++){simStep();simSec++}");
    await click("kPay");
    assert.deepEqual(await read("[samples,watchId,postcard.hidden,shift.trips]"),[0,null,false,2]);
    await shot("demo","#routeCanvas");
    await click("kFree");
    assert.deepEqual(await read("[flag.textContent,cityPick.disabled,nextTick.hidden,budgetLimit]"),["空車",false,true,null]);
    assert.equal(await page.getAttribute(".quick a[href='fares.html']","target"),null);
    await page.goto(new URL("fares.html",base).href);
    for (const width of [320,375,820,1024,390]) {
      await page.setViewportSize({width,height:844});
      assert.equal(await read("document.documentElement.scrollWidth"),width,"comparison width "+width);
    }
    assert.equal(await read("quotes.rows.length"),22);
    assert.equal(await read("document.querySelectorAll('#samples tbody tr').length"),22);
    await page.selectOption("#period","night");
    await page.fill("#wait","10");
    await page.fill("#distance","10");
    await page.fill("#limit","85");
    const kaohsiung = page.locator('#quotes tr:has(a[href="./#estimate-kaohsiung"])');
    assert.match(await kaohsiung.textContent(),/390 元預算不足/);
    await page.fill("#distance","-1");
    assert.equal(await read("live.hidden"),true);
    await page.fill("#distance","5");
    await page.fill("#wait","0");
    await page.fill("#limit","300");
    await shot("comparison");
    assert.match(await kaohsiung.textContent(),/205 元約 8[.]223 公里/);
    assert.equal(await read("watches.length"),0);
    if(base.startsWith("file:")) await page.goto(base+"#estimate-kaohsiung");
    else await kaohsiung.locator("a").click();
    assert.deepEqual(await read("[estimate.open,cityPick.value, preset, watches.length]"),[true,"kaohsiung","kaohsiung",0]);
    // Verify a night trip, its receipt and the independent day quote all use the right schedule.
    await read('Date.now=()=>Date.parse("2026-12-29T23:30:00+08:00");voice.checked=false');
    await click("kGo");
    await read("fix(121.51);fix(121.514);meters=5000;idleSec=0;update()");
    assert.deepEqual(await read("[breakdown().total,rcBaseD.textContent,rcWaitS.textContent]"),[205,"1.042 公里內","每 83 秒"]);
    await click("kPay");await click("useTrip");
    assert.match(await page.textContent("#receipt"),/夜間起程 1.042km/);
    assert.match(await page.textContent("#estimateResult"),/NT\$205/);
    await page.selectOption("#period","day");
    assert.match(await page.textContent("#estimateResult"),/NT\$180/);
    await click("kFree");
    await page.goto(new URL("museum.html",base).href);
    await shot("museum");
    for(let i=0;i<10;i++) await page.locator(".stamp").nth(i).click();
    assert.equal(await read("visited.size"),10);
    await shot("pass","#passport");
    const passFile=page.waitForEvent("download"); await click("savePass");
    assert.equal((await passFile).suggestedFilename(),"taxi-passport.png");
    await page.reload();
    await page.click("#quiz summary");
    await shot("quiz","#quiz");
    for(let i=0;i<10;i++) {
      const name=await read("EXHIBITS[currentStop].name");
      assert.doesNotMatch(await page.textContent("#quizClue"),/undefined/);
      await page.locator("#answers button").filter({hasText:name}).click();
      assert.equal(await read("visited.size"),i+1);
      assert.equal(await read("score"),i+1);
      await click("nextQuiz");
    }
    assert.equal(await read("score"),0);
    await read('Array.from(answers.children).find(b=>b.textContent!==EXHIBITS[currentStop].name).click()');
    assert.equal(await read("score"),0);
    await click("seeExhibit");
    assert.equal(await read("document.activeElement.closest('article').id"),await read('"exhibit-"+currentStop'));
    await click("t-game");await click("btnStart");await click("t-meter");
    assert.equal(await read("G.state"),"pause");
    await page.check("#cNight");
    assert.ok(await read("+cFare.textContent")>145);
    assert.equal(await read("watches.length"),0);
    // A CDN may override the user's browser grant. Reproduce a restrictive header locally.
    if (base.startsWith("file:")) {
      const blockedPage = await ctx.newPage();
      await blockedPage.route("https://meter.test/",r=>r.fulfill({
        path:path.resolve(__dirname,"../index.html"), contentType:"text/html",
        headers:{"Permissions-Policy":"geolocation=(), camera=(), microphone=()"}
      }));
      await blockedPage.goto("https://meter.test/");
      await blockedPage.click("#kGo");
      assert.deepEqual(await blockedPage.evaluate("[blocked,state,watchId,shift.trips,receipt.hidden,err.hidden]"),
        [true,"idle",null,0,true,false]);
      await blockedPage.click("#demo");await blockedPage.click("#kGo");
      assert.deepEqual(await blockedPage.evaluate("[state,watchId,simulating]"),["running",null,true]);
      await blockedPage.close();
    }
    assert.deepEqual(errors,[]);
    if(base.startsWith("file:"))assert.deepEqual(external,[]);
    console.log("PASS meter, GPS, reset, receipt, live OSM map, sharing, museum, game, quiz, estimates, budget, city comparison, night, voices, footer. Extra requests:",external.map(u=>new URL(u).pathname));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
