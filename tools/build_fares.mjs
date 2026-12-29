// node tools/build_fares.mjs regenerates the directory, examples, calculators and sitemap.
// --check is dependency-free. --posters also renders social previews with Playwright and Chrome.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { places, groups } from "./regions.mjs";
const path = name => new URL("../" + name, import.meta.url);
const read = name => readFileSync(path(name), "utf8");
const check = process.argv.includes("--check");
function output(file, data) {
  if (check) {
    if (read(file) !== data) throw Error("Run node tools/build_fares.mjs to update " + file);
  } else {
    mkdirSync(new URL(".", path(file)), { recursive:true });
    writeFileSync(path(file),data);
  }
}
function insert(source, start, end, body) {
  const before = source.indexOf(start), after = source.indexOf(end,before+start.length);
  if (before < 0 || after < 0) throw Error("Missing marker " + start);
  return source.slice(0,before+start.length) + "\n" + body + "\n" + source.slice(after);
}
const escape = s => s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
const home = read("index.html");
const template = read("tools/city.tmpl");
const math = home.match(/\/\* fare-math:start[^\n]*\n([\s\S]*?)\/\* fare-math:end/)[1];
const rates = home.match(/const RATES_UPDATED[\s\S]*?const PRESETS = \{[\s\S]*?\n\};/)[0];
const code = math + "\n" + rates;
const { computeFare, PRESETS, RATES_UPDATED, periodRate, nightStart, rateFor, northernRate, affordableMeters, usesNightTable } =
  await import("data:text/javascript," + encodeURIComponent(code +
    "\nexport {computeFare,PRESETS,RATES_UPDATED,periodRate,nightStart,rateFor,northernRate,affordableMeters,usesNightTable};"));
const skyline = home.match(/<svg class="city"[\s\S]*?<\/svg>/)[0];
const icon = home.match(/<link rel="icon".*?>/)[0];
const logo = read("fares.html").match(/<nav[^>]*>[\s\S]*?(<svg viewBox="0 0 32 32"[\s\S]*?<\/svg>)/)[1];
const origin = "https://taxi.sectools.tw/";
const keys = Object.values(groups).flat();
if (keys.length !== 22 || new Set(keys).size !== 22 ||
    new Set(keys.map(k=>PRESETS[k].slug)).size !== 22 ||
    Object.keys(PRESETS).length !== 23 || Object.keys(places).length !== 22)
  throw Error("Expected 22 named cities/counties");
const dir = k => "fares/"+PRESETS[k].slug+"/";
const colors = {北部:"#8acaff",中部:"#a0e7b1",南部:"#ffbb87",東部:"#cbb2ff",離島:"#70e6db"};
const zone = k => Object.keys(groups).find(g=>groups[g].includes(k));
const directory = '<nav class="cityList" aria-label="各縣市車資試算">\n'+Object.entries(groups).map(([group,keys])=>
  '<div><b style="color:'+colors[group]+'">'+group+'</b><div>'+keys.map(key=>
    '<a href="'+dir(key)+'">'+PRESETS[key].name+'</a>').join("")+'</div></div>').join("\n")+'\n</nav>';
const dirStyle = `
nav.cityList{display:grid;gap:8px;margin:14px 0 0}
.cityList>div{display:flex;align-items:baseline;gap:10px}
.cityList>div>div{display:flex;flex-wrap:wrap;gap:6px}
.cityList b{flex:none;font-size:13px}
nav.cityList a{font-size:14px;line-height:1.5;color:#e6ebf3;font-weight:600;border:1px solid #ffffff16;background:#20252e;border-radius:9px;text-decoration:none;padding:7px 12px}
nav.cityList a:hover,nav.cityList a:focus-visible{color:#171408;background:#ffd400}
@media(max-width:485px){nav.cityList a{padding:7px 9px;font-size:13px}.cityList>div{gap:7px}}
@media(max-width:355px){nav.cityList a{padding:7px 6px}}
`.trim();
function withDirectory(html) {
  html = insert(html,"<!-- cities:start -->","<!-- cities:end -->",directory);
  return insert(html,"/* directory-style:start */","/* directory-style:end */",dirStyle);
}
const asOf = RATES_UPDATED;
const ordinary = k => ({ ...PRESETS[k], code:k, extra:0 });
const sample = (r,km,night=false) => computeFare(km*1000,0,r,night).total;
const rows = keys.map(k => {
  const r = ordinary(k);
  const cells = [3,5,10,20].map(km=>"<td>"+sample(r,km)+"</td>").join("");
  return '<tr><th scope="row"><a href="'+dir(k)+'">'+r.name+'</a></th><td>'+r.base+'</td>'+cells+'</tr>';
}).join("\n");
output("index.html",withDirectory(home));
let guide = insert(read("fares.html"),"/* shared:start */","/* shared:end */",code);
guide = insert(guide,"/* labels:start */","/* labels:end */","function cityLabel(code) { return PRESETS[code].name; }");
guide = insert(guide,"<!-- skyline:start -->","<!-- skyline:end -->",skyline);
guide = insert(guide,"<!-- fares:start -->","<!-- fares:end -->",rows);
guide = guide.replace(/<time id="asOf">.*?<\/time>/, '<time id="asOf">'+asOf+'</time>');
output("fares.html",withDirectory(guide));

// Replace the Taipei tower outside the capital. The region also sets the sky and foreground.
function scenery(k) {
  if (k === "taipei") return skyline;
  const group = zone(k);
  const sky = {北部:"#335576",中部:"#276064",南部:"#8d4958",東部:"#523d87",離島:"#185875"}[group];
  const maritime = group==="離島" || ["keelung","kaohsiung"].includes(k);
  const water = '<path d="M105 68h355v30H105z" fill="#265775"/><path d="M130 76h323m-262 7h235m-147 7h155" stroke="#9bcddd" stroke-dasharray="18 6 2 15" opacity=".6"/><path d="M360 76h100V66l-18-8-30 3-22 5z" fill="#162b41"/><path d="M394 68l5-36h10l5 36z" fill="#ebd5b7"/><path d="M397 40h14l1 9h-16zm-1-12 8-8 8 8z" fill="#d7544a"/><path d="M400 28h8v6h-8z" fill="#fff0aa"/><path d="M400 28 270 13v22l130-3" fill="#ffe8a2" opacity=".2"/>';
  const hills = '<path d="M120 90 225 44l36 12 22-7 32 12 59-34 14 10 12-3 60 36v25H120z" fill="#34425a"/><path d="M180 87 261 58l44 14 60-24 67 14 28-9v45H180z" fill="#1b3046"/><path d="M120 97 202 75l45-5 96 15 117-19v32H120z" fill="#102135"/>';
  return skyline.replace("#344574",sky).replace(/<path fill="#343654"[\s\S]*?(?=<path d="M0 98)/,maritime?water:hills);
}
const fixed = `<h3>瑞芳與烏來一般日定額車資</h3>
<p class="hint">單趟、雙向同價，單位為元。瑞芳從火車站起算，烏來從覽勝橋旁台車站或烏來停車場起算。春節另依公告。</p>
<table id="fixed"><thead><tr><th>路線</th><th>至 2027/3/31</th><th>4/1 起</th></tr></thead>
<tbody>${[["瑞芳－九份",220,235],["瑞芳－金瓜石",285,305],["瑞芳－十分寮",560,610],["瑞芳－雙溪",695,745],["烏來－纜車站",285,305],["烏來－內洞",425,470],["烏來－捷運新店站",695,745]].map(([name,old,now])=>'<tr><th scope="row">'+name+'</th><td>'+old+'</td><td>'+now+'</td></tr>').join("")}</tbody></table>`;
function table(name, headings, rows) {
  return '<table aria-label="'+name+'"><thead><tr>'+headings.map(h=>'<th scope="col">'+h+'</th>').join("")+
    '</tr></thead><tbody>'+rows.map(([head,...row])=>'<tr><th scope="row">'+head+'</th>'+row.map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("\n")+'</tbody></table>';
}
function rateTable(r) {
  const night = periodRate(r,true);
  return table("一般日間與夜間費率",["計費項目","日間","夜間"],[
    ["上車起跳",'<strong>'+r.base+' 元</strong>',sample(r,0,true)+" 元"],
    ["起程里程",r.baseDist+" 公尺",night.baseDist+" 公尺"],
    ["續程單位",r.stepDist+" 公尺",night.stepDist+" 公尺"],
    ["延滯單位",r.waitSec+" 秒",night.waitSec+" 秒"],
    ["每跳估價","5 元", (r.nightPct ? 6 : 5)+" 元"]
  ]);
}
function render(key) {
  const item = places[key], r=ordinary(key), city=r.name;
  const url = origin+dir(key), image=url+"share.png";
  const north = northernRate(key), dated = north || key==="hualien";
  const title = city+"計程車車資試算｜"+item.spot+"、起跳價與夜間費率 | SecTools.tw";
  const description = city+"計程車費用怎麼算？輸入公里數和等候時間，估算日夜車資、每人分攤及 300 元可搭里程。"+item.question+" 查當地起跳價、常用距離及費率來源，免定位。";
  const app = JSON.stringify({
    "@context":"https://schema.org","@type":"WebApplication",name:city+"計程車車資試算",url,image,description,
    inLanguage:"zh-Hant-TW",applicationCategory:"UtilitiesApplication",operatingSystem:"Web",
    offers:{"@type":"Offer",price:0,priceCurrency:"TWD"},dateModified:asOf,
    publisher:{"@type":"Organization",name:"SecTools.tw",url:"https://sectools.tw/"},
    spatialCoverage:{"@type":"AdministrativeArea",name:city.replace("（馬祖）","").replace(/^台/,"臺"),containedInPlace:{"@type":"Country",name:"臺灣"}}
  });
  const breadcrumbs = JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",
    itemListElement:[["計程車跳表模擬器",origin],["各縣市車資比較",origin+"fares.html"],[city+"計程車試算",url]].map(([name,item],i)=>({"@type":"ListItem",position:i+1,name,item}))});
  const same = !usesNightTable(r) && !r.night && !r.nightPct;
  const nightLabel = same ? "夜間（同價）" : "夜間 "+nightStart(key)+":00 起";
  const periodInfo = same ? "一般日間與夜間同價，沒有夜間加成。" : "夜間為 "+nightStart(key)+":00 至翌日 06:00 前，以上車時間選擇。"+
    (r.nightPct ? "夜間按日間運價加兩成，含加成每跳約 6 元。" :
    r.night ? "夜間起跳已含 "+r.night+" 元加成。" : "夜間另用下表里程和秒數。");
  const adjust = north ? "2027/2/1 至 2/10 每趟加收 50 元。2027/4/1 起改表車輛起跳 100 元，夜間加 30 元。" :
    key==="hualien" ? "2027/1/1 起改表車輛起跳調為 120 元。" : "";
  const changed = dated ? rateFor(key,Date.parse("2027-04-01T00:00:00+08:00")) : null;
  const change = !dated ? "" : '<p class="hint">'+adjust+'改表後 5 公里無等候，日間約 '+sample(changed,5)+' 元、夜間約 '+sample(changed,5,true)+' 元。未改表仍依舊表。</p>';
  const examples = [1,3,5,key==="kinmen"?6:10,20];
  const shortcuts = examples.map(n=>'<button data-km="'+n+'">'+n+' km</button>').join("");
  const samples = table(city+"一般日車資參考",["里程","日間約","夜間約"],[1,3,5,10,15,20].map(n=>[n+" 公里",sample(r,n)+" 元",sample(r,n,true)+" 元"]));
  const sourceLinks = item.refs.map(([text,url])=>{
    if(!url.startsWith("https://")) throw Error("Missing source "+key+" "+url);
    return '<a href="'+escape(url)+'" rel="noopener noreferrer">'+text+'</a>';
  }).join("\n");
  const data = {
    key,title,url,image,description,app,breadcrumbs,icon,logo,city,asOf,math,nightLabel,periodInfo,change,
    en:item.en,spot:item.spot,question:item.question,answer:item.answer,tip:item.tip,shortcuts,samples,
    preset:JSON.stringify({[key]:PRESETS[key]}),color:colors[zone(key)],skyline:scenery(key),
    dateControl:dated ? '<label>搭車日期（台灣時間）<input id="date" type="date" min="'+asOf+'"></label>' : "",
    option:item.option ? '<label class="option"><input type="checkbox" id="option" autocomplete="off" value="'+item.extra+'">'+item.option+(key==="taoyuan" ? "（起跳 105 元）" : "（加 "+item.extra+" 元）")+'</label>'  : "",
    rates:rateTable(r), fixed:key==="newtaipei"?fixed:"",
    example:"以 "+r.base+" 元起跳、日間不等候估算，5 公里約 "+sample(r,5)+" 元，10 公里約 "+sample(r,10)+" 元。若累計低速等候 5 分鐘，日間再加 "+Math.floor(300/r.waitSec)*r.wait+" 元。",
    budgetInfo:"一般日間不含等候約 "+affordableMeters(300,0,r,false)/1000+" 公里。若低速等候累計 5 分鐘，約可搭 "+affordableMeters(300,300,r,false)/1000+" 公里。",
    future:dated ? "改表後價格請用搭車日期試算。" : "",
    method:r.nightPct ? "夜間以計程和延滯合計加兩成估算，四捨五入至元。" : "",
    nearby:item.related.map(k=>'<a href="../'+PRESETS[k].slug+'/">'+PRESETS[k].name+'車資</a>').join(""),
    sources:sourceLinks
  };
  return template.replace(/\{\{(\w+)\}\}/g,(_,k)=>{
    if (data[k]===undefined) throw Error("Missing template value "+k);
    return data[k];
  }).replace(/[ \t]+$/gm,"");
}
for (const key of keys) output(dir(key)+"index.html",render(key));
const locations=["","fares.html",...keys.map(dir),"museum.html"];
output("sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  locations.map(page=>'  <url><loc>'+origin+page+'</loc><lastmod>'+asOf+'</lastmod></url>').join("\n")+'\n</urlset>\n');

if (process.argv.includes("--posters") && !check) {
  const {chromium} = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({channel:"chrome"});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}});
    for(const k of keys) {
      const p=places[k];
      await page.setContent(`<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><style>
        body{background:#0d1324;color:#fff;font:bold 31px system-ui;margin:0}
        .city{width:100%;position:absolute;bottom:0;left:0;mask-image:linear-gradient(transparent,#000 21%)}
        main{position:absolute;top:58px;left:70px}
        small{color:${colors[zone(k)]};text-transform:uppercase;letter-spacing:5px}
        h1{margin:16px 0;font:850 ${k==="lienchiang"?68:80}px/1.3 system-ui}
        p{margin:0;color:#d3ddf4;font-size:33px}
        b{position:absolute;bottom:96px;left:68px;padding:16px 28px;color:#ffd400;border:2px solid #ffffff35;background:#0b121fde;border-radius:17px}
        </style>${scenery(k)}<main><small>${p.en} · Taxi</small><h1>${PRESETS[k].name}計程車車資試算</h1><p>${p.spot}　·　起跳價與夜間費率</p></main><b>SecTools.tw</b></html>`);
      await page.screenshot({path:fileURLToPath(path(dir(k)+"share.png"))});
    }
  } finally { await browser.close(); }
}
