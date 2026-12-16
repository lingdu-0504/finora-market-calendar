import { sessions, nextTradingDay } from "./index.js";

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const zh = params.get("lang") === "zh" || (!params.has("lang") && navigator.language.startsWith("zh"));
const t = (en, cn) => zh ? cn : en;
const locale = t("en-US", "zh-CN");
const markets = {
  XHKG: [t("Hong Kong","香港"),"Asia/Hong_Kong",2027],
  XSHG: [t("Shanghai","上海"),"Asia/Shanghai",2026],
  XSHE: [t("Shenzhen","深圳"),"Asia/Shanghai",2026],
  XNYS: [t("New York","纽约"),"America/New_York",2027],
  XTKS: [t("Tokyo","东京"),"Asia/Tokyo",2027],
};
const labels = {
  regular: t("Trading day","交易日"),
  half: t("Short session","提前收盘"),
  closed: t("Closed","休市"),
};
const iso = d => d.toISOString().slice(0,10);
const format = (date, options) => new Date(date).toLocaleDateString(locale,{...options,timeZone:"UTC"});
const today = () => new Date().toLocaleDateString("sv-SE",{timeZone:markets[market][1]});
const status = slots => !slots.length ? "closed" :
  (slots.length === 1 && slots[0].close < "16:00" ? "half" : "regular");
let market = Object.hasOwn(markets,params.get("market")) ? params.get("market") : "XHKG";
const initial = params.get("date");
let selected = today();
if (initial && /^202[67]-\d\d-\d\d$/.test(initial) && Number.isFinite(Date.parse(initial)) && iso(new Date(initial)) === initial) selected = initial;

document.documentElement.lang = locale;
$("intro").innerHTML = t(
  "<h1>Market calendar</h1><p>Explore trading hours, holidays and early closes across five stock exchanges.</p>",
  "<h1>全球交易日历</h1><p>查询五家交易所的常规交易时段、休市日和提前收盘安排。</p>");
$("language").textContent = t("中文","English");
$("language").onclick = () => {
  const url = new URL(location.href);
  url.searchParams.set("lang",t("zh","en"));
  location.href = url;
};
for (const [code,[name]] of Object.entries(markets)) {
  const button = document.createElement("button");
  button.innerHTML = name + " <small>" + code + "</small>";
  button.id = code;
  button.onclick = () => { market = code; render(); };
  $("markets").append(button);
}
$("week").innerHTML = Array.from({length:7},(_,i) =>
  "<span>"+format("2026-01-"+(12+i),{weekday:"short"})+"</span>").join("");
$("legend").innerHTML = Object.entries(labels).map(([key,label]) =>
  '<span><i class="'+key+'"></i>'+label+'</span>').join("");
$("prev").ariaLabel = t("Previous month","上个月");
$("next").ariaLabel = t("Next month","下个月");
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
$("today").textContent = t("Today","今天");
$("today").onclick = () => { selected = today(); render(); };
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("snippet").textContent);
    $("copy").textContent = t("Copied","已复制");
  } catch {
    window.getSelection().selectAllChildren($("snippet"));
    $("copy").textContent = t("Select & copy","请手动复制");
  }
};
document.querySelector("footer").innerHTML = t(
  "Scheduled sessions only. Shanghai and Shenzhen cover 2026. Other markets cover 2026–2027. ",
  "仅含计划内常规时段。沪深覆盖 2026 年，其他市场覆盖 2026–2027 年。") +
  '<a href="https://github.com/lingdu-0504/finora-market-calendar#coverage-and-sources">'+t("Sources ↗","数据来源 ↗")+"</a>";

function move(delta) {
  const date = new Date(selected);
  selected = iso(new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+delta,1)));
  render();
}

function render() {
  const [name,zone,last] = markets[market];
  const end = last + "-12-31";
  if (selected > end) selected = end;
  if (selected < "2026-01-01") selected = "2026-01-01";
  const first = selected.slice(0,7)+"-01";
  history.replaceState(null,"","?"+new URLSearchParams({market,date:selected,lang:t("en","zh")}));
  for (const code of Object.keys(markets)) $(code).setAttribute("aria-pressed",code === market);
  $("month").textContent = format(first,{month:"long",year:"numeric"});
  $("prev").disabled = first === "2026-01-01";
  $("next").disabled = first === last+"-12-01";
  const local = today();
  $("today").disabled = local < "2026-01-01" || local > end;
  const grid = $("grid");
  const focusDay = grid.contains(document.activeElement);
  grid.replaceChildren();
  const d = new Date(first);
  let count = 0;
  while (iso(d).slice(0,7) === first.slice(0,7)) {
    const date = iso(d);
    const button = document.createElement("button");
    if (d.getUTCDate() === 1) button.style.gridColumnStart = (d.getUTCDay()+6)%7+1;
    button.textContent = d.getUTCDate();
    button.className = status(sessions(market,date));
    if (button.className !== "closed") count++;
    button.setAttribute("aria-label",date+" "+labels[button.className]);
    button.setAttribute("aria-pressed",date === selected);
    if (date === local) button.setAttribute("aria-current","date");
    button.onclick = () => { selected = date; render(); };
    grid.append(button);
    d.setUTCDate(d.getUTCDate()+1);
  }
  if (focusDay) grid.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  const slots = sessions(market,selected);
  const kind = status(slots);
  let next;
  try { next = nextTradingDay(market,selected); }
  catch (err) {
    if (!(err instanceof RangeError)) throw err;
    next = t("Outside coverage","超出范围");
  }
  const row = (k,v) => '<div class="row">'+k+"<b>"+v+"</b></div>";
  $("detail").innerHTML = '<span class="badge '+kind+'">'+labels[kind]+"</span><h2>"+
    format(selected,{weekday:"short",month:"short",day:"numeric",year:"numeric"})+
    "</h2><small>"+name+" · "+zone+"</small><hr>"+
    row(t("Local hours","当地时段"),slots.map(s=>s.open+" – "+s.close).join("<br>") || "—")+
    row(t("Next trading day","下一交易日"),next)+row(t("Trading days this month","本月交易日"),count);
  $("snippet").textContent = 'import { sessions } from\n  "finora-market-calendar";\n\nsessions("'+market+'", "'+selected+'");';
  $("copy").textContent = t("Copy","复制");
}
render();
