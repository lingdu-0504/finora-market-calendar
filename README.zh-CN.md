# Finora Market Calendar

[English](README.md)

离线查询 沪深 A 股（2026 年）、港股、纽交所和东京证券交易所（2026–2027 年）股票常规时段，按交易日检查日线缺口。使用 TypeScript 和 ESM，无运行时依赖。

## 安装

```sh
npm install finora-market-calendar
```

[npm](https://www.npmjs.com/package/finora-market-calendar) · [GitHub Releases](https://github.com/lingdu-0504/finora-market-calendar/releases)

## 本地使用

使用带完整 ICU 的 Node.js 22 或以上版本。在仓库根目录运行 `npm ci` 和 `npm test`，再运行以下示例。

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

日期按交易所当地时间填写，格式为 YYYY-MM-DD。交易时段含开盘时刻，收盘时刻起算休市。休市日返回空数组。下一交易日从次日查起。缺口检测包含首尾两天，按日期字符串精确匹配。查询日期无效、市场不支持或搜索超出覆盖范围时抛出 RangeError。

## 数据依据

- [XSHG](https://www.sse.com.cn/disclosure/announcement/general/c/c_20251222_10802507.shtml) / [XSHE](https://www.szse.cn/disclosure/notice/general/t20251222_618087.html) · 沪深 A 股仅覆盖 2026 年，北京时间 09:30–11:30、13:00–15:00，含收盘集合竞价。查询 2027 年会抛出 RangeError。
- [XHKG](https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market) · [2026](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2025/cc_SEHK_CT_075_2025.pdf) · [2027](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2026/cc_SEHK_CT_077_2026.pdf) · 港股连续交易时段为香港时间 09:30–12:00、13:00–16:00，半日市仅上午。不含竞价、港股通和结算日历。
- XNYS 使用纽约时间，依据[纽交所时段及休市日历](https://www.nyse.com/trade/hours-calendars)。
- XTKS 使用东京时间，依据[东京股票交易时段](https://www.jpx.co.jp/english/equities/trading/domestic/01.html)和 [JPX 休市日历](https://www.jpx.co.jp/english/corporate/about-jpx/calendar/)。

2026-12-17 核对。交易安排可能调整。未覆盖盘前盘后、夜盘、临时休市和个股停牌，日线缺口需另查原因。提交修正时请附交易所公告及回归测试。

[Apache-2.0 许可证](LICENSE)

Copyright 2026 Foshan Ziyi Network Technology Co., Ltd.
