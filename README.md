# Finora Market Calendar

[![CI](https://github.com/lingdu-0504/finora-market-calendar/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/lingdu-0504/finora-market-calendar/actions/workflows/ci.yml) · [npm](https://www.npmjs.com/package/finora-market-calendar) · [GitHub Releases](https://github.com/lingdu-0504/finora-market-calendar/releases) · [简体中文](README.zh-CN.md)

Finora Market Calendar is an offline TypeScript library for equity trading schedules. Use it to check daily bars before a backtest or show lunch breaks and early closes on a dashboard. It ships as an ES module with no runtime dependencies and requires no API key.

**[Explore the calendar](https://lingdu-0504.github.io/finora-market-calendar/)** · Shanghai and Shenzhen cover 2026. Hong Kong, New York and Tokyo cover 2026–2027.

## Install

```sh
npm install finora-market-calendar
```

## Should you expect a daily bar?

On February 16, 2026, Shanghai was closed and Hong Kong traded until noon. If both feeds lack a daily bar for that date, only the Hong Kong gap needs investigation.

Run this example after installation with Node.js 22+ and full ICU.

```sh
node --input-type=module <<'JS'
import { sessions, isOpen, nextTradingDay, missingDays } from "finora-market-calendar";

console.log(sessions("XSHG", "2026-02-16")); // []
console.log(sessions("XHKG", "2026-02-16")); // [{ open: "09:30", close: "12:00" }]
console.log(isOpen("XHKG", new Date("2026-02-16T05:00Z"))); // false
console.log(nextTradingDay("XSHG", "2026-02-13")); // "2026-02-24"
console.log(missingDays("XHKG", "2026-02-16", "2026-02-20", ["2026-02-20"])); // ["2026-02-16"]
JS
```

Use exchange-local dates in `YYYY-MM-DD` format. In the example, 05:00 UTC is 13:00 in Hong Kong, an hour after the early close.

| Function | Result |
| --- | --- |
| `sessions` | Local trading intervals, including the open and excluding the close. Closed days return an empty array. |
| `isOpen` | Converts a `Date` to exchange time and checks whether it falls within a scheduled session. |
| `nextTradingDay` | The first trading day strictly after the supplied date. |
| `missingDays` | Trading dates absent from the observed date strings, using exact matches and including both range endpoints. |

Unsupported markets, invalid query dates and searches beyond coverage throw `RangeError`. To build and test from source, run `npm ci` and `npm test` at the repository root.

## Coverage and sources

- [XSHG](https://www.sse.com.cn/disclosure/announcement/general/c/c_20251222_10802507.shtml) / [XSHE](https://www.szse.cn/disclosure/notice/general/t20251222_618087.html) · Shanghai / Shenzhen A shares, 2026 only. Asia/Shanghai 09:30–11:30 and 13:00–15:00 including the closing auction. Queries for 2027 throw RangeError.
- [XHKG](https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market) · [2026](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2025/cc_SEHK_CT_075_2025.pdf) · [2027](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2026/cc_SEHK_CT_077_2026.pdf) · Hong Kong stocks, Asia/Hong_Kong 09:30–12:00 and 13:00–16:00. Morning only on half days. Excludes auctions, Stock Connect and settlement calendars.
- XNYS · [NYSE core hours and holidays](https://www.nyse.com/trade/hours-calendars), America/New_York.
- XTKS · [Tokyo domestic stock hours](https://www.jpx.co.jp/english/equities/trading/domestic/01.html) and [JPX holidays](https://www.jpx.co.jp/english/corporate/about-jpx/calendar/), Asia/Tokyo.

Checked 2026-12-17. Schedules may change. Excludes extended sessions, unscheduled closures and instrument halts. A missing bar warrants investigation. For corrections, include an exchange notice and a regression test.

[Apache-2.0](LICENSE)

Copyright 2026 Foshan Ziyi Network Technology Co., Ltd.
