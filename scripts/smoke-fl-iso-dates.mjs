/**
 * Every date label on a parcel-tax record (adapter output AND itemized report record)
 * must be ISO (YYYY, YYYY-MM or YYYY-MM-DD). Manatee/Palmetto publishes "01-DEC-84".
 * Usage: npx tsx scripts/smoke-fl-iso-dates.mjs
 */
import { lookupParcelTax } from "../src/lib/data/parcel-tax.ts";
import { itemizeParcelTaxRecord } from "../src/lib/data/parcel-tax-itemize.ts";
import { geocodeAddress } from "../src/lib/data/geocode.ts";

const ISO = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const cases = [
  { label: "Palmetto (Manatee) 337 8th Ave W", address: "337 8th Ave W, Palmetto, FL 34221", county: "Manatee", expectDate: "1984-12-01" },
  { label: "Palmetto (Manatee) 1506 4th Ave W", address: "1506 4th Ave W, Palmetto, FL 34221", county: "Manatee", expectDate: "1984-05-01" },
];

let failed = 0;
for (const c of cases) {
  const geo = await geocodeAddress(c.address).catch(() => null);
  const r = await lookupParcelTax({
    regionCode: "FL",
    address: c.address,
    lat: geo?.lat ?? 0,
    lng: geo?.lng ?? 0,
    countyHint: geo?.county ?? c.county,
  });
  if (r.status !== "ok" || !r.data) {
    console.log(JSON.stringify({ label: c.label, ok: false, status: r.status, note: r.note }));
    failed++;
    continue;
  }
  const item = itemizeParcelTaxRecord(r.data);
  const labels = [
    item.lastSaleDate,
    ...(item.priorSaleHistory || []).map((t) => t.dateLabel),
    ...(item.ownershipHistory || []).map((t) => t.dateLabel),
  ].filter((x) => x != null);
  const rawLabels = [
    r.data.lastSaleDate,
    ...(r.data.priorSaleHistory || []).map((t) => t.dateLabel),
  ].filter((x) => x != null);
  const bad = labels.filter((l) => !ISO.test(String(l)));
  const sawExpected = labels.includes(c.expectDate);
  const ok = bad.length === 0 && labels.length > 0 && sawExpected;
  if (!ok) failed++;
  console.log(
    JSON.stringify({
      label: c.label,
      ok,
      source: r.source,
      owner: item.ownerName,
      adapterDates: rawLabels,
      itemizedDates: labels,
      nonIso: bad,
    }),
  );
}
console.log(failed ? `${failed} FAILED` : "ISO dates OK");
process.exit(failed ? 1 : 0);
