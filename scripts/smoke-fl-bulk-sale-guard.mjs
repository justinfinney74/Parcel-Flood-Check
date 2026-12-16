/**
 * Regression: a geocode point inside a bulk-sale parcel (Martin Marietta, $200M recorded
 * against a $2.3M-JV Lee parcel) must never leak that owner/sale into a Diamante Way lookup.
 * Usage: npx tsx scripts/smoke-fl-bulk-sale-guard.mjs [repoRoot]
 */
const root = process.argv[2] || new URL("..", import.meta.url).pathname;
const { lookupParcelTax } = await import(`${root}/src/lib/data/parcel-tax.ts`);

// Vertex-mean point of Lee parcel 15462600000010000 (OWN_NAME MARTIN MARIETTA…, SALE_PRC1 $200M).
const bulk = { lat: 26.470889735487113, lng: -81.69884242191786 };

const cases = [
  {
    label: "real address, point inside bulk parcel",
    address: "10542 Diamante Way, Fort Myers, FL 33913",
    wantOwner: /KENT JOHANSEN/i,
  },
  {
    label: "nonexistent number, point inside bulk parcel",
    address: "10999 Diamante Way, Fort Myers, FL 33913",
    wantUnavailableOrNotBulk: true,
  },
];

let failed = 0;
for (const c of cases) {
  const r = await lookupParcelTax({
    regionCode: "FL",
    address: c.address,
    countyHint: "Lee",
    ...bulk,
  });
  const d = r.data || {};
  const sales = (d.priorSaleHistory || []).map((s) => s.amountUsd).filter(Boolean);
  const biggest = Math.max(0, d.lastSalePriceUsd || 0, ...sales);
  const leaked = /MARTIN MARIETTA/i.test(d.ownerName || "") || biggest >= 10_000_000;
  const ownerOk = c.wantOwner ? c.wantOwner.test(d.ownerName || "") : true;
  const ok = !leaked && ownerOk;
  if (!ok) failed++;
  console.log(
    JSON.stringify({
      label: c.label,
      ok,
      status: r.status,
      owner: d.ownerName ?? null,
      situs: d.situsAddress ?? null,
      biggestSale: biggest || null,
      note: r.note ?? null,
    }),
  );
}
console.log(failed ? `${failed} FAILED` : "bulk-sale guard OK");
process.exit(failed ? 1 : 0);
