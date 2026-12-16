# Finora Market Calendar

[简体中文](README.zh-CN.md)

Check scheduled equity sessions offline and find missing daily bars without counting holidays as gaps. TypeScript, ESM, no runtime dependencies. Covers 2026–2027 only.

## Install from GitHub Releases

```sh
npm install https://github.com/lingdu-0504/finora-market-calendar/releases/download/v0.1.0/finora-market-calendar-0.1.0.tgz
```

## Run locally

Use Node.js 22+ with full ICU. Run `npm ci` and `npm test`, then try this from the repository root.

```sh
node --input-type=module <<'JS'
import { sessions, isOpen, nextTradingDay, missingDays } from "finora-market-calendar";
console.log(sessions("XNYS", "2026-11-27")); // 09:30–13:00 local
console.log(isOpen("XTKS", new Date("2026-05-07T03:00Z"))); // false, lunch
console.log(nextTradingDay("XTKS", "2026-05-01")); // 2026-05-07
console.log(missingDays("XNYS", "2026-11-25", "2026-11-27", ["2026-11-25"])); // ["2026-11-27"]
JS
```

Dates are exchange-local YYYY-MM-DD. Sessions include the open and exclude the close. Closed days return an empty array. The next day is strictly later. Missing days include both range endpoints and compare exact date strings. Unsupported markets, invalid query dates and searches beyond coverage throw RangeError.

## Coverage and sources

- XNYS · [NYSE core hours and holidays](https://www.nyse.com/trade/hours-calendars), America/New_York.
- XTKS · [Tokyo domestic stock hours](https://www.jpx.co.jp/english/equities/trading/domestic/01.html) and [JPX holidays](https://www.jpx.co.jp/english/corporate/about-jpx/calendar/), Asia/Tokyo.

Checked 2026-12-17. Schedules may change. Excludes extended sessions, unscheduled closures and instrument halts. A missing bar warrants investigation. For corrections, include an exchange notice and a regression test.

[Apache-2.0](LICENSE)

Copyright 2026 Foshan Ziyi Network Technology Co., Ltd.
