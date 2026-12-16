# Finora Market Calendar

[![CI](https://github.com/lingdu-0504/finora-market-calendar/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/lingdu-0504/finora-market-calendar/actions/workflows/ci.yml) · [npm](https://www.npmjs.com/package/finora-market-calendar) · [GitHub Releases](https://github.com/lingdu-0504/finora-market-calendar/releases) · [English](README.md)

Finora Market Calendar 是一个可离线使用的 TypeScript 股票交易日历。你可以在回测前检查日线缺口，或在行情看板里标出午休、半日市和提前收盘。使用 ESM，无运行时依赖，无需 API 密钥。

**[打开交易日历](https://lingdu-0504.github.io/finora-market-calendar/?lang=zh)** · 沪深 A 股覆盖 2026 年，港股、纽交所和东京证券交易所覆盖 2026–2027 年。

## 安装

```sh
npm install finora-market-calendar
```

## 同一天，沪港两地都缺日线，需要补数据吗？

2026 年 2 月 16 日，上海休市，香港交易到中午。如果两地都缺少这一天的日线，只有港股数据需要进一步核查。

在安装目录中使用带完整 ICU 的 Node.js 22 或以上版本运行以下示例。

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

日期用交易所当地的 `YYYY-MM-DD` 表示。示例中的 05:00 UTC 是香港时间 13:00，半日市已收盘。

| 函数 | 结果 |
| --- | --- |
| `sessions` | 当地交易时段，含开盘时刻，不含收盘时刻。休市日返回空数组。 |
| `isOpen` | 将 `Date` 转到交易所时区，判断该时刻是否处于计划交易时段。 |
| `nextTradingDay` | 从次日开始查找首个交易日。 |
| `missingDays` | 按日期字符串精确匹配，列出起止日期之间（含两端）缺少的交易日。 |

市场不支持、查询日期无效或搜索超出覆盖范围时抛出 `RangeError`。从源码运行时，在仓库根目录执行 `npm ci` 和 `npm test` 完成构建与测试。

## 数据依据

- [XSHG](https://www.sse.com.cn/disclosure/announcement/general/c/c_20251222_10802507.shtml) / [XSHE](https://www.szse.cn/disclosure/notice/general/t20251222_618087.html) · 沪深 A 股仅覆盖 2026 年，北京时间 09:30–11:30、13:00–15:00，含收盘集合竞价。查询 2027 年会抛出 RangeError。
- [XHKG](https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market) · [2026](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2025/cc_SEHK_CT_075_2025.pdf) · [2027](https://www.hkex.com.hk/-/media/HKEX-Market/Services/Circulars-and-Notices/Participant-and-Members-Circulars/SEHK/2026/cc_SEHK_CT_077_2026.pdf) · 港股连续交易时段为香港时间 09:30–12:00、13:00–16:00，半日市仅上午。不含竞价、港股通和结算日历。
- XNYS 使用纽约时间，依据[纽交所时段及休市日历](https://www.nyse.com/trade/hours-calendars)。
- XTKS 使用东京时间，依据[东京股票交易时段](https://www.jpx.co.jp/english/equities/trading/domestic/01.html)和 [JPX 休市日历](https://www.jpx.co.jp/english/corporate/about-jpx/calendar/)。

2026-12-17 核对。交易安排可能调整。未覆盖盘前盘后、夜盘、临时休市和个股停牌，日线缺口需另查原因。提交修正时请附交易所公告及回归测试。

[Apache-2.0 许可证](LICENSE)

Copyright 2026 Foshan Ziyi Network Technology Co., Ltd.
