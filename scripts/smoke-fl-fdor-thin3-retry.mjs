/** Re-smoke counties that missed FDOR/Health prior-sale on the last thin3 pass. */
const cases = [
  {
    label: "Hernando Hiawatha",
    regionCode: "FL",
    countyHint: "Hernando",
    address: "27047 Hiawatha Blvd, Brooksville, FL 34601",
    lat: 28.555,
    lng: -82.39,
  },
  {
    label: "Indian River 129th",
    regionCode: "FL",
    countyHint: "Indian River",
    address: "7700 129th St, Sebastian, FL 32958",
    lat: 27.816,
    lng: -80.47,
  },
  {
    label: "Okaloosa Rue",
    regionCode: "FL",
    countyHint: "Okaloosa",
    address: "4 Rue De Le Roi St, Fort Walton Beach, FL 32547",
    lat: 30.42,
    lng: -86.62,
  },
  {
    label: "St Johns Palmera",
    regionCode: "FL",
    countyHint: "Saint Johns",
    address: "100 Palmera Ct, Ponte Vedra Beach, FL 32082",
    lat: 30.239,
    lng: -81.385,
  },
  {
    label: "Martin Stones Throw",
    regionCode: "FL",
    countyHint: "Martin",
    address: "10375 SW Stones Throw Ter, Palm City, FL 34990",
    lat: 27.168,
    lng: -80.266,
  },
  {
    label: "Seminole Glastonberry",
    regionCode: "FL",
    countyHint: "Seminole",
    address: "1231 Glastonberry Rd, Maitland, FL 32751",
    lat: 28.627,
    lng: -81.363,
  },
];

const { lookupParcelTax } = await import("../src/lib/data/parcel-tax.ts");
const { geocodeAddress } = await import("../src/lib/data/geocode.ts");
let pass = 0;
for (const c of cases) {
  const t0 = Date.now();
  const geo = await geocodeAddress(c.address).catch(() => null);
  const r = await lookupParcelTax({
    ...c,
    lat: geo?.lat ?? c.lat,
    lng: geo?.lng ?? c.lng,
    countyHint: geo?.county ?? c.countyHint,
  });
  const d = r.data || {};
  const sale = d.priorSaleHistory?.[0];
  const amt = sale?.amountUsd ?? d.lastSalePriceUsd ?? null;
  const ok =
    r.status === "ok" &&
    Boolean(d.ownerName) &&
    Boolean(d.legalDescription) &&
    amt != null &&
    amt > 1000;
  if (ok) pass += 1;
  console.log(
    JSON.stringify({
      label: c.label,
      ok,
      status: r.status,
      source: (r.source || "").slice(0, 95),
      ms: Date.now() - t0,
      owner: d.ownerName || null,
      legal: (d.legalDescription || "").slice(0, 48) || null,
      sale: amt,
      saleDate: sale?.dateLabel ?? d.lastSaleDate ?? null,
      geoCounty: geo?.county ?? null,
    }),
  );
}
console.log(`PASS ${pass}/${cases.length}`);
process.exit(pass >= 4 ? 0 : 1);
