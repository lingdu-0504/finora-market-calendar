# Finora Market Calendar

[简体中文](README.zh-CN.md)

Check scheduled equity sessions offline and find missing daily bars without counting holidays as gaps. TypeScript, ESM, no runtime dependencies. Shanghai and Shenzhen cover 2026. Hong Kong, New York and Tokyo cover 2026–2027.

## Install

```sh
npm install finora-market-calendar
```

[npm](https://www.npmjs.com/package/finora-market-calendar) · [GitHub Releases](https://github.com/lingdu-0504/finora-market-calendar/releases)

## Run locally

Use Node.js 22+ with full ICU. Run `npm ci` and `npm test`, then try this from the repository root.

```sh
node --input-type=module <<'JS'
import { sessions, isOpen, nextTradingDay, missingDays } from "finora-market-calendar";
console.log(nextTradingDay("XSHG", "2026-09-30")); // 2026-10-08
console.log(sessions("XHKG", "2027-02-05")); // 09:30–12:00
console.log(sessions("XNYS", "2026-11-27")); // 09:30–13:00 local
console.log(isOpen("XTKS", new Date("2026-05-07T03:00Z"))); // false, lunch
console.log(nextTradingDay("XTKS", "2026-05-01")); // 2026-05-07
console.log(missingDays("XNYS", "2026-11-25", "2026-11-27", ["2026-11-25"])); // ["2026-11-27"]
JS
```

Dates are exchange-local YYYY-MM-DD. Sessions include the open and exclude the close. Closed days return an empty array. The next day is strictly later. Missing days include both range endpoints and compare exact date strings. Unsupported markets, invalid query dates and searches beyond coverage throw RangeError.

## Coverage and sources

- [XSHG](https://www.sse.com.cn/disclosure/announcement/general/c/c_20251222_10802507.shtml) / [XSHE](https://www.szse.cn/disclosure/notice/general/t20251222_618087.html) · Shanghai / Shenzhen A shares, 2026 only. Asia/Shanghai 09:30–11:30 and 13:00–15:00 including the closing auction. Queries for 2027 throw RangeError.
- [XHKG](https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market) · [2026](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2025/cc_SEHK_CT_075_2025.pdf) · [2027](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2026/cc_SEHK_CT_077_2026.pdf) · Hong Kong stocks, Asia/Hong_Kong 09:30–12:00 and 13:00–16:00. Morning only on half days. Excludes auctions, Stock Connect and settlement calendars.
- XNYS · [NYSE core hours and holidays](https://www.nyse.com/trade/hours-calendars), America/New_York.
- XTKS · [Tokyo domestic stock hours](https://www.jpx.co.jp/english/equities/trading/domestic/01.html) and [JPX holidays](https://www.jpx.co.jp/english/corporate/about-jpx/calendar/), Asia/Tokyo.

Checked 2026-12-17. Schedules may change. Excludes extended sessions, unscheduled closures and instrument halts. A missing bar warrants investigation. For corrections, include an exchange notice and a regression test.

[Apache-2.0](LICENSE)

Copyright 2026 Foshan Ziyi Network Technology Co., Ltd.
