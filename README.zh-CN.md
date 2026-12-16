# Finora Market Calendar

[English](README.md)

离线查询 2026–2027 年纽交所和东京证券交易所股票常规时段，按交易日检查日线缺口。使用 TypeScript 和 ESM，无运行时依赖。

## 从 GitHub Releases 安装

```sh
npm install https://github.com/lingdu-0504/finora-market-calendar/releases/download/v0.1.0/finora-market-calendar-0.1.0.tgz
```

## 本地使用

使用带完整 ICU 的 Node.js 22 或以上版本。在仓库根目录运行 `npm ci` 和 `npm test`，再运行以下示例。

```sh
node --input-type=module <<'JS'
import { sessions, isOpen, nextTradingDay, missingDays } from "finora-market-calendar";
console.log(sessions("XNYS", "2026-11-27")); // 09:30–13:00 local
console.log(isOpen("XTKS", new Date("2026-05-07T03:00Z"))); // false, lunch
console.log(nextTradingDay("XTKS", "2026-05-01")); // 2026-05-07
console.log(missingDays("XNYS", "2026-11-25", "2026-11-27", ["2026-11-25"])); // ["2026-11-27"]
JS
```

日期按交易所当地时间填写，格式为 YYYY-MM-DD。交易时段含开盘时刻，收盘时刻起算休市。休市日返回空数组。下一交易日从次日查起。缺口检测包含首尾两天，按日期字符串精确匹配。查询日期无效、市场不支持或搜索超出覆盖范围时抛出 RangeError。

## 数据依据

- XNYS 使用纽约时间，依据[纽交所时段及休市日历](https://www.nyse.com/trade/hours-calendars)。
- XTKS 使用东京时间，依据[东京股票交易时段](https://www.jpx.co.jp/english/equities/trading/domestic/01.html)和 [JPX 休市日历](https://www.jpx.co.jp/english/corporate/about-jpx/calendar/)。

2026-12-17 核对。交易安排可能调整。未覆盖盘前盘后、夜盘、临时休市和个股停牌，日线缺口需另查原因。提交修正时请附交易所公告及回归测试。

[Apache-2.0 许可证](LICENSE)

Copyright 2026 Foshan Ziyi Network Technology Co., Ltd.
