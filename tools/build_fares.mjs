// Keep the comparison page self-contained, including its no-JS price table.
// Run after changing fares or the skyline in index.html.
import { readFileSync, writeFileSync } from "node:fs";
const path = name => new URL("../" + name, import.meta.url);
const home = readFileSync(path("index.html"), "utf8");
const original = readFileSync(path("fares.html"), "utf8");
const math = home.match(/\/\* fare-math:start[^\n]*\n([\s\S]*?)\/\* fare-math:end/)[1];
const rates = home.match(/const RATES_UPDATED[\s\S]*?const PRESETS = \{[\s\S]*?\n\};/)[0];
const code = math + "\n" + rates;
const { computeFare, PRESETS, RATES_UPDATED } = await import("data:text/javascript," +
  encodeURIComponent(code + "\nexport { computeFare, PRESETS, RATES_UPDATED };"));
const skyline = home.match(/<svg class="city"[\s\S]*?<\/svg>/)[0];
function cityLabel(code) {
  if (code === "taipei") return "台北・新北<span>・基隆</span>";
  if (code === "hsinchu") return "新竹<span>（含竹南頭份）</span>";
  return PRESETS[code].name;
}
const rows = Object.entries(PRESETS).filter(([key]) => key !== "custom").map(([key, r]) => {
  const cells = [3,5,10,20].map(km => "<td>" + computeFare(km*1000,0,r,false).total + "</td>").join("");
  return '<tr><th scope="row"><a href="./#estimate-' + key + '">' + cityLabel(key) + '</a></th><td>' + r.base + '</td>' + cells + '</tr>';
}).join("\n");
function insert(source, start, end, body) {
  const before = source.indexOf(start);
  const after = source.indexOf(end, before + start.length);
  if (before < 0 || after < 0) throw Error("Missing marker " + start);
  return source.slice(0, before + start.length) + "\n" + body + "\n" + source.slice(after);
}
let page = insert(original, "/* shared:start */", "/* shared:end */", code);
page = insert(page, "/* labels:start */", "/* labels:end */", cityLabel.toString());
page = insert(page, "<!-- skyline:start -->", "<!-- skyline:end -->", skyline);
page = insert(page, "<!-- fares:start -->", "<!-- fares:end -->", rows);
page = page.replace(/<time id="asOf">.*?<\/time>/, '<time id="asOf">' + RATES_UPDATED + '</time>');
if (process.argv.includes("--check")) {
  if (page !== original) throw Error("Run node tools/build_fares.mjs to refresh fares.html");
} else writeFileSync(path("fares.html"), page);
