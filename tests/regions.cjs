// With local Chrome and Playwright, use file paths or the deployed site. No geolocation access.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {pathToFileURL} = require("node:url");
const path = require("node:path");
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname,"../index.html")).href;
const file = base.startsWith("file:");
const snapshots = process.argv[3];
(async()=>{
  const b = await chromium.launch({channel:"chrome"});
  try {
    const errors=[], resources=[];
    const context = await b.newContext({locale:"zh-TW", viewport:{width:390,height:844}});
    const page = await context.newPage();
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
    page.on("response",r=>{if (!r.request().isNavigationRequest()) resources.push(r.url());});
    page.setDefaultTimeout(6500);
    async function shot(file) {
      if (snapshots) await page.screenshot({path:path.join(snapshots,file+".png")});
    }
    async function go(url) {
      const r=await page.goto(url);
      if (!file) assert.equal(r.status(),200,url);
    }
    async function size(width) {
      await page.setViewportSize({width,height:880});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,page.url());
    }
    await go(base);
    const home = await page.evaluate(()=>{
      const now=Date.now(), quotes={};
      for(const [key,preset] of Object.entries(PRESETS)) if (preset.slug) {
        const r=rateFor(key,now);
        quotes[preset.slug]={key,name:preset.name, day:computeFare(5000,0,r,false).total,
          night:computeFare(5000,0,r,true).total, test:computeFare(7231,180,{...r,extra:r.extra+17},true).total};
      }
      return quotes;
    });
    assert.equal(Object.keys(home).length,22);
    assert.equal(await page.locator(".cityList a").count(),22);
    await page.click('a[href="#estimate"]');
    await page.selectOption("#cityPick","lienchiang");
    assert.equal(await page.getAttribute("#localGuide","href"),"fares/matsu/");
    await go(new URL("fares.html",base).href);
    const links=await page.locator(".cityList a").evaluateAll(els=>els.map(a=>a.href));
    assert.equal(new Set(links).size,22);
    await size(320);await shot("regions");
    await size(1150);await shot("regions-wide");
    const noJS=await b.newContext({javaScriptEnabled:false});
    const crawler=await noJS.newPage();
    for(const link of links) {
      const slug=link.split("/").at(-2);
      const expected=home[slug];
      const url=link+(file?"index.html":"");
      await go(url);
      const read=()=>page.evaluate(()=>+document.getElementById("total")?.textContent);
      assert.equal(await read(),expected.day,slug+" day");
      assert.equal(await page.getAttribute("link[rel=canonical]","href"),"https://taxi.sectools.tw/fares/"+slug+"/");
      assert.ok((await page.textContent("h1")).includes(expected.name));
      assert.equal(await page.getAttribute(".actions a","href"),"../../#estimate-"+expected.key);
      await size(320);
      if (slug==="matsu") await shot("matsu");
      await size(390);
      if(slug==="penghu"||slug==="new-taipei") await shot(slug);
      await size(1024);
      if(slug==="kinmen"||slug==="taipei") await shot(slug);
      await page.selectOption("#period","night");
      assert.equal(await read(),expected.night,slug+" night");
      await page.fill("#km","7.231");await page.fill("#wait","3");await page.fill("#extra","17");
      assert.equal(await read(),expected.test,slug+" wait & extra");
      await page.fill("#people","4");await page.fill("#budget","2");
      assert.match(await page.textContent("#result"),/4 人分攤.*超出/);
      await page.fill("#km","-1");assert.equal(await page.isDisabled("#copy"),true);
      await page.click("[data-km='5']");
      assert.equal(await page.isDisabled("#copy"),false);
      await page.fill("#wait","0");await page.fill("#extra","0");
      if (slug==="taoyuan") {
        await page.check("#option");
        assert.equal(await read(),214);
        await page.fill("#wait","3");
        assert.equal(await read(),224);
        await page.uncheck("#option");
        assert.equal(await read(),195);
      }
      if (["taipei","kaohsiung"].includes(slug)) {
        await page.check("#option");assert.equal(await read(),expected.night+50);
        await page.uncheck("#option");
      }
      if (["taipei","new-taipei","keelung"].includes(slug)) {
        await page.fill("#date","2027-02-04");
        assert.equal(await read(),250);
        if(slug==="new-taipei"){
          await page.check("#option");assert.equal(await read(),265);
          assert.equal(await page.locator("#fixed tbody tr").count(),7);
        }
        await page.fill("#date","2027-04-01");
        assert.equal(await read(),225);
        if(slug==="new-taipei")assert.ok(await page.isDisabled("#option"));
      }
      if(slug==="hualien") {
        await page.fill("#date","2026-12-31");const before=await read();
        await page.fill("#date","2027-01-01");assert.equal(await read(),before+20);
      }
      await crawler.goto(url);
      assert.equal(await crawler.locator("table tbody tr").count()>=10,true);
      assert.equal(await crawler.locator("#rateTable").isVisible(),true);
      assert.ok(await crawler.locator("#calculator").isHidden());
      if (!file) {
        const og=await page.getAttribute('meta[property="og:image"]','content');
        const r=await context.request.get(og);
        assert.equal(r.status(),200);
        assert.ok((await r.body()).equals(readFileSync(path.resolve(__dirname,"../fares",slug,"share.png"))),slug+" poster");
      }
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(resources,[]);
    if(!file){
      await page.click(".actions a");
      await page.waitForSelector("#estimate[open]");
      assert.equal(await page.inputValue("#cityPick"),"lienchiang");
    }
    console.log("PASS 22 regions, static and interactive, day/night, groups, budgets, airport and district fees, dated rates, widths and local previews.");
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
