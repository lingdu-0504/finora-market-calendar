import test from "node:test";
import assert from "node:assert/strict";
import {sessions, isOpen, nextTradingDay, missingDays} from "finora-market-calendar";

test("New York switches to daylight time and back", () => {
  for (const [date, hour] of [["03-06",14], ["03-09",13], ["10-30",13], ["11-02",14]]) {
    const open = new Date(`2026-${date}T${hour}:30Z`);
    assert.equal(isOpen("XNYS", new Date(+open - 1)), false);
    assert.equal(isOpen("XNYS", open), true);
    assert.equal(isOpen("XNYS", new Date(+open + 390*60000)), false);
  }
});
test("Early closes and observed holidays", () => {
  for (const day of ["2026-11-27","2026-12-24","2027-11-26"]) {
    assert.equal(isOpen("XNYS", new Date(day+"T17:59Z")), true);
    assert.equal(isOpen("XNYS", new Date(day+"T18:00Z")), false);
  }
  assert.equal(nextTradingDay("XNYS","2026-07-02"), "2026-07-06");
  assert.equal(sessions("XNYS","2027-12-31")[0].close, "16:00");
});
test("Tokyo lunch and Golden Week", () => {
  for (const [time, expected] of [["00:00",true],["02:30",false],["03:30",true],["06:30",false]]) {
    assert.equal(isOpen("XTKS",new Date("2026-05-07T"+time+"Z")),expected);
  }
  assert.equal(nextTradingDay("XTKS","2026-05-01"),"2026-05-07");
});
test("Daily gaps exclude Thanksgiving and weekends", () => {
  assert.deepEqual(missingDays("XNYS","2026-11-25","2026-11-30",["2026-11-25","2026-11-30"]),["2026-11-27"]);
});
test("Calendar totals", () => {
  for (const year of [2026,2027]) {
    const count = m => missingDays(m,year+"-01-01",year+"-12-31",[]).length;
    assert.equal(count("XTKS"),year === 2026 ? 242 : 244);
    assert.equal(count("XNYS"),251);
  }
});
test("Reject invalid or unavailable dates and markets", () => {
  for (const date of ["2026-02-29","2025-01-01","2027-1-2"]) assert.throws(() => sessions("XNYS",date),RangeError);
  assert.throws(() => nextTradingDay("XTKS","2027-12-30"), RangeError);
  assert.throws(() => sessions("UNKNOWN","2026-01-01"),RangeError);
  assert.throws(() => missingDays("XTKS","2026-03-02","2026-03-01",[]),RangeError);
});
