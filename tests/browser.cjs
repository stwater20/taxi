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
    await page.click('a[href="#estimate"]');
    assert.match(await page.textContent("#estimateResult"),/NT\$\d+/);
    await page.fill("#people","4");
    await shot("estimate","#estimate");
    assert.equal(await read("watches.length"),0);
    for (let n=0;n<2;n++) {
      await click("kFree"); await click("kGo");await click("kGo");await read("rejectGPS()");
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
    await click("kPause");await click("kGo");
    await read("fix(121.534,25.036);fix(121.535,25.033);fix(121.543,25.033)");
    await click("kPay");
    assert.deepEqual(await read("[route.length,route[7].start,anchor,watchId,maskRoute.checked,postcard.hidden]"),[10,true,null,null,true,false]);
    assert.equal(await read("visiblePath(route,true).length"),8);
    await shot("card","#postcard");
    await click("useTrip");
    assert.ok(await read('estimateResult.textContent.includes("NT$"+receiptData.total)'));
    assert.equal(await read("visiblePath([{lat:25,lon:121},{lat:25,lon:121.001}],true).length"),0);
    await page.click("#stamps button:nth-child(2)");await click("shareCard");
    await page.waitForFunction(()=>!!window.shared);
    assert.equal(await read("shared.type"),"image/png");
    const file=page.waitForEvent("download");await click("saveCard");
    assert.match((await file).suggestedFilename(),/\.png$/);
    await click("maskRoute");await click("forgetRoute");
    assert.deepEqual(await read("[route.length,postcard.hidden,receipt.hidden,maskRoute.checked]"),[0,true,false,true]);
    await click("kFree");
    assert.deepEqual(await read("[km.dataset.raw||null,minutes.dataset.raw||null,km.value,minutes.value]"),[null,null,"5","3"]);
    await click("demo");await click("kGo");
    await read("for(let i=0;i<350;i++){simStep();simSec++}");
    await click("kPay");
    assert.deepEqual(await read("[samples,watchId,postcard.hidden,shift.trips]"),[0,null,false,2]);
    await shot("demo","#routeCanvas");
    await click("kFree");
    await page.goto(new URL("museum.html",base).href);
    await shot("museum");
    for(let i=0;i<10;i++) await page.locator(".stamp").nth(i).click();
    assert.equal(await read("visited.size"),10);
    await shot("pass","#passport");
    const passFile=page.waitForEvent("download"); await click("savePass");
    assert.equal((await passFile).suggestedFilename(),"taxi-passport.png");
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
    console.log("PASS meter, GPS, reset, receipt, route, sharing, museum, game, estimate. Extra requests:",external.map(u=>new URL(u).pathname));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
