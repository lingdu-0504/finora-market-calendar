export type Market = "XNYS" | "XTKS" | "XSHG" | "XSHE" | "XHKG";

const mainland = {
  2026: "01-01 01-02 02-16 02-17 02-18 02-19 02-20 02-23 04-06 05-01 05-04 05-05 06-19 09-25 10-01 10-02 10-05 10-06 10-07",
};
const holidays: Record<Market, Partial<Record<number, string>>> = {
  XSHG: mainland,
  XSHE: mainland,
  XHKG: {
    2026: "01-01 02-17 02-18 02-19 04-03 04-06 04-07 05-01 05-25 06-19 07-01 10-01 10-19 12-25",
    2027: "01-01 02-08 02-09 03-26 03-29 04-05 05-13 06-09 07-01 09-16 10-01 10-08 12-27",
  },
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
const hkHalfDays = new Set(["2026-02-16", "2026-12-24", "2026-12-31", "2027-02-05", "2027-12-24", "2027-12-31"]);

function clock(timeZone: string) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}
const clocks = {
  XNYS: clock("America/New_York"),
  XTKS: clock("Asia/Tokyo"),
  XHKG: clock("Asia/Hong_Kong"),
  XSHG: clock("Asia/Shanghai"),
  XSHE: clock("Asia/Shanghai"),
};

function checkMarket(market: Market) {
  if (!Object.hasOwn(clocks, market)) throw new RangeError("Unsupported market");
}

/** Exchange-local YYYY-MM-DD. Each interval includes its start and excludes its end. */
export function sessions(market: Market, date: string): {open: string; close: string}[] {
  checkMarket(market);
  const day = new Date(date + "T00:00:00Z");
  if (!/^202[67]-\d\d-\d\d$/.test(date) || !Number.isFinite(+day) || day.toISOString().slice(0, 10) !== date) {
    throw new RangeError("Expected a valid YYYY-MM-DD in 2026 or 2027");
  }
  const year = date.startsWith("2026") ? 2026 : 2027;
  const closed = holidays[market][year];
  if (closed === undefined) throw new RangeError("No verified calendar for " + market + " in " + year);
  if ([0, 6].includes(day.getUTCDay()) || closed.includes(date.slice(5))) return [];
  if (market === "XSHG" || market === "XSHE") {
    return [{open: "09:30", close: "11:30"}, {open: "13:00", close: "15:00"}];
  }
  if (market === "XHKG") {
    const morning = {open: "09:30", close: "12:00"};
    return hkHalfDays.has(date) ? [morning] : [morning, {open: "13:00", close: "16:00"}];
  }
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
