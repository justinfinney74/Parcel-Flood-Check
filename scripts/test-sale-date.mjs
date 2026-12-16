/** Unit checks for sale-date normalization. Usage: npx tsx scripts/test-sale-date.mjs */
import { normalizeSaleDate } from "../src/lib/data/sale-date.ts";

const cases = [
  ["01-DEC-84", "1984-12-01"],
  ["1-Dec-1984", "1984-12-01"],
  ["15-JUN-05", "2005-06-15"],
  ["01-JAN-49", "1949-01-01"],
  ["31-DEC-99", "1999-12-31"],
  ["01 DEC 1984", "1984-12-01"],
  ["12/1/1984", "1984-12-01"],
  ["12-01-84", "1984-12-01"],
  ["7/4/2021", "2021-07-04"],
  ["25/12/2020", "2020-12-25"],
  ["1984-12-01", "1984-12-01"],
  ["1984-12-01T00:00:00.000Z", "1984-12-01"],
  ["1984-12-01 00:00:00", "1984-12-01"],
  ["1984-12", "1984-12"],
  ["1984/12/01", "1984-12-01"],
  ["19841201", "1984-12-01"],
  ["Dec 1, 1984", "1984-12-01"],
  ["December 01 1984", "1984-12-01"],
  ["DEC-84", "1984-12"],
  [470793600000, "1984-12-02"],
  ["470793600000", "1984-12-02"],
  [470793600, "1984-12-02"],
  ["01-FEB-30", "1930-02-01"],
  ["01-DEC-26", "2026-12-01"],
  ["31-FEB-84", null],
  ["00-DEC-84", null],
  ["", null],
  [null, null],
  ["0", null],
  ["garbage", null],
  ["13/45/2020", null],
];

let bad = 0;
for (const [input, expected] of cases) {
  const got = normalizeSaleDate(input);
  const ok = got === expected;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${JSON.stringify(input)} -> ${got} (want ${expected})`);
}
console.log(bad ? `${bad} FAILED` : `ALL ${cases.length} OK`);
process.exit(bad ? 1 : 0);
