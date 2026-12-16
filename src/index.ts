export type Market = "XNYS" | "XTKS";

const holidays = {
  XNYS: {
    2026: "01-01 01-19 02-16 04-03 05-25 06-19 07-03 09-07 11-26 12-25",
    2027: "01-01 01-18 02-15 03-26 05-31 06-18 07-05 09-06 11-25 12-24",
  },
  XTKS: {
    2026: "01-01 01-02 01-03 01-12 02-11 02-23 03-20 04-29 05-03 05-04 05-05 05-06 07-20 08-11 09-21 09-22 09-23 10-12 11-03 11-23 12-31",
    2027: "01-01 01-02 01-03 01-11 02-11 02-23 03-21 03-22 04-29 05-03 05-04 05-05 07-19 08-11 09-20 09-23 10-11 11-03 11-23 12-31",
  },
};
const shortDays = new Set(["2026-11-27", "2026-12-24", "2027-11-26"]);
const clocks = {
  XNYS: new Intl.DateTimeFormat("sv-SE", {timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit"}),
  XTKS: new Intl.DateTimeFormat("sv-SE", {timeZone: "Asia/Tokyo", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit"}),
};

function checkMarket(market: Market) {
  if (!Object.hasOwn(clocks, market)) throw new RangeError("Expected XNYS or XTKS");
}

/** Exchange-local YYYY-MM-DD. Each interval includes its start and excludes its end. */
export function sessions(market: Market, date: string): {open: string; close: string}[] {
  checkMarket(market);
  const day = new Date(date + "T00:00:00Z");
  if (!/^202[67]-\d\d-\d\d$/.test(date) || !Number.isFinite(+day) || day.toISOString().slice(0, 10) !== date) {
    throw new RangeError("Expected a valid YYYY-MM-DD in 2026 or 2027");
  }
  const year = date.startsWith("2026") ? 2026 : 2027;
  if ([0, 6].includes(day.getUTCDay()) || holidays[market][year].includes(date.slice(5))) return [];
  if (market === "XTKS") return [{open: "09:00", close: "11:30"}, {open: "12:30", close: "15:30"}];
  return [{open: "09:30", close: shortDays.has(date) ? "13:00" : "16:00"}];
}

/** Scheduled trading only. Does not detect unscheduled halts. */
export function isOpen(market: Market, instant: Date): boolean {
  checkMarket(market);
  const parts = Object.fromEntries(clocks[market].formatToParts(instant).map(p => [p.type, p.value]));
  const date = [parts.year, parts.month, parts.day].join("-");
  const time = parts.hour + ":" + parts.minute;
  return sessions(market, date).some(({open, close}) => open <= time && time < close);
}

/** Strictly after the given exchange-local date. */
export function nextTradingDay(market: Market, date: string): string {
  sessions(market, date);
  do {
    date = new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);
  } while (!sessions(market, date).length);
  return date;
}

/** Missing daily bars over an inclusive local date range. */
export function missingDays(market: Market, start: string, end: string, observed: Iterable<string>): string[] {
  sessions(market, start);
  sessions(market, end);
  if (end < start) throw new RangeError("Reversed date range");
  const seen = new Set(observed);
  const missing: string[] = [];
  for (let t = Date.parse(start); t <= Date.parse(end); t += 86400000) {
    const date = new Date(t).toISOString().slice(0, 10);
    if (!seen.has(date) && sessions(market, date).length) missing.push(date);
  }
  return missing;
}
