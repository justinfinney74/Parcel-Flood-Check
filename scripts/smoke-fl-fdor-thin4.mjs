/**
 * Prior-sale / owner / legal smoke for the northern + glades thin FL counties.
 * Expected sale amounts are FDOR Florida_Statewide_Cadastral SALE_PRC1 (public).
 *
 * tier "old": parcel exists on the Health EHWATER extract -> must return the exact FDOR sale.
 * tier "new": recent subdivision missing from Health -> pass if exact sale OR a disclosed gap;
 *             FAIL if the lookup shows a different parcel's owner/sale.
 *
 * Usage: npx tsx scripts/smoke-fl-fdor-thin4.mjs [labelFilter]
 */
const cases = [
  // Calhoun (CO_NO 17)
  { label: "Calhoun Bar G", tier: "old", county: "Calhoun", address: "19690 NW Bar G Ranch Rd, Altha, FL 32421", expect: 181900 },
  // Gulf (CO_NO 33)
  { label: "Gulf Gulf Aire", tier: "old", county: "Gulf", address: "631 Gulf Aire Dr, Port St Joe, FL 32456", expect: 550000 },
  { label: "Gulf Buccaneer", tier: "old", county: "Gulf", address: "212 Buccaneer Dr, Port St Joe, FL 32456", expect: 500000 },
  { label: "Gulf Deer Ave (new)", tier: "new", county: "Gulf", address: "168 N Deer Ave, Wewahitchka, FL 32465", expect: 186000 },
  // Franklin (CO_NO 29)
  { label: "Franklin Alligator Dr", tier: "old", county: "Franklin", address: "768 Alligator Dr, Alligator Point, FL 32346", expect: 340000 },
  { label: "Franklin Pine St", tier: "old", county: "Franklin", address: "624 Pine St, Alligator Point, FL 32346", expect: 80000 },
  { label: "Franklin Harbor (new)", tier: "new", county: "Franklin", address: "183 Harbor Cir, Alligator Point, FL 32346", expect: 112500 },
  // Jefferson (CO_NO 43)
  { label: "Jefferson Shady", tier: "old", county: "Jefferson", address: "890 Shady Ln, Monticello, FL 32344", expect: 180000 },
  { label: "Jefferson Cherry (new)", tier: "new", county: "Jefferson", address: "655 N Cherry St, Monticello, FL 32344", expect: 244900 },
  // Liberty (CO_NO 49)
  { label: "Liberty Graves", tier: "old", county: "Liberty", address: "15745 NE Graves St, Hosford, FL 32334", expect: 29000 },
  { label: "Liberty Beagle (new)", tier: "new", county: "Liberty", address: "22715 NE Beagle Dr, Hosford, FL 32334", expect: 75200 },
  // Hamilton (CO_NO 34 on both Health layer 22 and FDOR statewide)
  { label: "Hamilton Diamond", tier: "old", county: "Hamilton", address: "16373 Diamond St, White Springs, FL 32096", expect: 399000 },
  { label: "Hamilton 160th", tier: "old", county: "Hamilton", address: "10252 SE 160th Ln, White Springs, FL 32096", expect: 120000 },
  { label: "Hamilton Jennings (new)", tier: "new", county: "Hamilton", address: "1926 NW 30th Pl, Jennings, FL 32053", expect: 189000 },
  // Dixie (CO_NO 25)
  { label: "Dixie NE 242", tier: "old", county: "Dixie", address: "79 NE 242 Ave, Old Town, FL 32680", expect: 120000 },
  { label: "Dixie NE 970 (new)", tier: "new", county: "Dixie", address: "498 NE 970 Ave, Cross City, FL 32680", expect: 205000 },
  // Gilchrist (CO_NO 31)
  { label: "Gilchrist NE 128", tier: "old", county: "Gilchrist", address: "1990 NE 128 Pl, Branford, FL 32008", expect: 120000 },
  { label: "Gilchrist NE 20", tier: "old", county: "Gilchrist", address: "12919 NE 20 Ct, Branford, FL 32008", expect: 440000 },
  // Glades (CO_NO 32)
  { label: "Glades Pierce", tier: "old", county: "Glades", address: "1086 Pierce St, Moore Haven, FL 33471", expect: 58300 },
  { label: "Glades Silver Lake", tier: "old", county: "Glades", address: "2404 Silver Lake Rd, LaBelle, FL 33935", expect: 327900 },
  // Hendry (CO_NO 36)
  { label: "Hendry Commerce", tier: "old", county: "Hendry", address: "615 Commerce Ct, Clewiston, FL 33440", expect: 406900 },
  { label: "Hendry Commerce 609", tier: "old", county: "Hendry", address: "609 Commerce Ct, Clewiston, FL 33440", expect: 300000 },
  // Hardee (CO_NO 35)
  { label: "Hardee 6th Ave", tier: "old", county: "Hardee", address: "201 N 6th Ave, Wauchula, FL 33873", expect: 250000 },
  { label: "Hardee Palmetto", tier: "old", county: "Hardee", address: "507 E Palmetto St, Wauchula, FL 33873", expect: 250000 },
  // DeSoto (CO_NO 24)
  { label: "DeSoto Brevard N", tier: "old", county: "DeSoto", address: "21 N Brevard Ave, Arcadia, FL 34266", expect: 375000 },
  { label: "DeSoto Manatee (new)", tier: "new", county: "DeSoto", address: "209 S Manatee Ave, Arcadia, FL 34266", expect: 370000 },
];

const { lookupParcelTax } = await import("../src/lib/data/parcel-tax.ts");
const { geocodeAddress } = await import("../src/lib/data/geocode.ts");
const only = process.argv[2];
let pass = 0;
let ran = 0;
const failed = [];
for (const c of cases) {
  if (only && !c.label.toLowerCase().includes(only.toLowerCase())) continue;
  ran++;
  const t0 = Date.now();
  const geo = await geocodeAddress(c.address).catch(() => null);
  const r = await lookupParcelTax({
    regionCode: "FL",
    address: c.address,
    lat: geo?.lat ?? 0,
    lng: geo?.lng ?? 0,
    countyHint: geo?.county ?? c.county,
  });
  const d = r.data || {};
  const sale = d.priorSaleHistory?.[0];
  const amt = sale?.amountUsd ?? d.lastSalePriceUsd ?? null;
  const exact =
    r.status === "ok" &&
    Boolean(d.ownerName) &&
    Boolean(d.legalDescription) &&
    amt === c.expect;
  const disclosedGap = c.tier === "new" && r.status !== "ok";
  const ok = exact || disclosedGap;
  if (ok) pass += 1;
  else failed.push(c.label);
  console.log(
    JSON.stringify({
      label: c.label,
      tier: c.tier,
      ok,
      result: exact ? "exact" : disclosedGap ? "disclosed-gap" : "FAIL",
      status: r.status,
      source: (r.source || "").slice(0, 85),
      ms: Date.now() - t0,
      geo: geo?.county ?? null,
      owner: d.ownerName || null,
      legal: (d.legalDescription || "").slice(0, 36) || null,
      sale: amt,
      saleDate: sale?.dateLabel ?? d.lastSaleDate ?? null,
      expect: c.expect,
      situs: d.situsAddress ?? null,
      note: r.note ? String(r.note).slice(0, 120) : null,
    }),
  );
}
console.log(`PASS ${pass}/${ran}${failed.length ? ` FAILED: ${failed.join(", ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
