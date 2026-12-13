/**
 * Baseline smoke for FL counties not claimed by PR #10.
 * Reports owner / legal / prior-sale coverage on the Baker/Seminole stack.
 */
import { geocodeAddress } from "../src/lib/data/geocode";
import { lookupParcelTax } from "../src/lib/data/parcel-tax";

const CASES: Array<{ county: string; address: string }> = [
  { county: "Alachua", address: "200 E University Ave, Gainesville, FL 32601" },
  { county: "Alachua", address: "4170 NW 50th Ter, Gainesville, FL 32606" },
  { county: "Bay", address: "9 Harrison Ave, Panama City, FL 32401" },
  { county: "Bay", address: "512 Magnolia Ave, Panama City, FL 32401" },
  { county: "Broward", address: "100 N Andrews Ave, Fort Lauderdale, FL 33301" },
  { county: "Broward", address: "201 SE 2nd St, Fort Lauderdale, FL 33301" },
  { county: "Broward", address: "11801 Pembroke Rd, Pembroke Pines, FL 33025" },
  { county: "Charlotte", address: "18500 Murdock Cir, Port Charlotte, FL 33948" },
  { county: "Charlotte", address: "4329 Tamiami Trail, Port Charlotte, FL 33952" },
  { county: "Collier", address: "3311 Tamiami Trail E, Naples, FL 34112" },
  { county: "Collier", address: "850 5th Ave S, Naples, FL 34102" },
  { county: "Collier", address: "645 Rudder Rd, Naples, FL 34102" },
  { county: "Duval", address: "117 W Duval St, Jacksonville, FL 32202" },
  { county: "Duval", address: "6061 Gate Pkwy, Jacksonville, FL 32256" },
  { county: "Escambia", address: "200 W Garden St, Pensacola, FL 32502" },
  { county: "Escambia", address: "7840 Lilac Ln, Pensacola, FL 32506" },
  { county: "Hillsborough", address: "315 E Kennedy Blvd, Tampa, FL 33602" },
  { county: "Hillsborough", address: "1704 E 7th Ave, Tampa, FL 33605" },
  { county: "Hillsborough", address: "2102 W Cypress St, Tampa, FL 33606" },
  { county: "Lake", address: "315 W Main St, Tavares, FL 32778" },
  { county: "Lake", address: "214 Banning Beach Rd, Tavares, FL 32778" },
  { county: "Lee", address: "2120 Main St, Fort Myers, FL 33901" },
  { county: "Lee", address: "10542 Diamante Way, Fort Myers, FL 33913" },
  { county: "Manatee", address: "1112 Manatee Ave W, Bradenton, FL 34205" },
  { county: "Manatee", address: "1317 E 32nd Ave, Bradenton, FL 34208" },
  { county: "Marion", address: "151 SE 25th Ave, Ocala, FL 34471" },
  { county: "Marion", address: "20 SE 1st Ave, Ocala, FL 34471" },
  { county: "Miami-Dade", address: "111 NW 1st St, Miami, FL 33128" },
  { county: "Miami-Dade", address: "100 SE 2nd St, Miami, FL 33131" },
  { county: "Miami-Dade", address: "10101 E Broadview Dr, Bay Harbor Islands, FL 33154" },
  { county: "Monroe", address: "500 Whitehead St, Key West, FL 33040" },
  { county: "Monroe", address: "1009 Whitehead St, Key West, FL 33040" },
  { county: "Monroe", address: "1704 Bahama Dr, Key West, FL 33040" },
  { county: "Orange", address: "400 S Orange Ave, Orlando, FL 32801" },
  { county: "Orange", address: "55 W Church St, Orlando, FL 32801" },
  { county: "Palm Beach", address: "301 N Olive Ave, West Palm Beach, FL 33401" },
  { county: "Palm Beach", address: "525 Okeechobee Blvd, West Palm Beach, FL 33401" },
  { county: "Pinellas", address: "315 Court St, Clearwater, FL 33756" },
  { county: "Pinellas", address: "1924 Hastings Dr, Clearwater, FL 33764" },
  { county: "Pinellas", address: "100 Park Place Blvd, Clearwater, FL 33759" },
  { county: "Polk", address: "228 S Massachusetts Ave, Lakeland, FL 33801" },
  { county: "Polk", address: "23535 US Highway 27, Lake Wales, FL 33859" },
  { county: "Seminole", address: "316 Fairfield Dr, Sanford, FL 32771" },
  { county: "Sarasota", address: "1660 Ringling Blvd, Sarasota, FL 34236" },
  { county: "Sarasota", address: "1400 Blvd of the Arts, Sarasota, FL 34236" },
  { county: "Volusia", address: "123 W Indiana Ave, DeLand, FL 32720" },
  { county: "Volusia", address: "2455 W International Speedway Blvd, Daytona Beach, FL 32114" },
  { county: "Volusia", address: "205 E Graves Ave, Orange City, FL 32763" },
  { county: "Palm Beach", address: "414 Lake Ave, Lake Worth, FL 33460" },
  { county: "Lee", address: "10542 Diamante Way, Fort Myers, FL 33913" },
];

function flag(ok: boolean): string {
  return ok ? "Y" : "N";
}

async function runCase(c: { county: string; address: string }) {
  const t0 = Date.now();
  const geo = await geocodeAddress(c.address);
  if (!geo) {
    return {
      ...c,
      status: "geocode_fail",
      ms: Date.now() - t0,
    };
  }
  const result = await lookupParcelTax({
    lat: geo.lat,
    lng: geo.lng,
    // Keep the requested situs — Nominatim/Census can drop the house number.
    address: c.address,
    regionCode: "FL",
    countyHint: c.county,
  });
  const d = result.data;
  const owner = Boolean(d?.ownerName);
  const legal = Boolean(d?.legalDescription);
  const sale =
    (d?.lastSalePriceUsd != null && d.lastSalePriceUsd > 0) ||
    (d?.priorSaleHistory ?? []).some(
      (row) => row.amountUsd != null && row.amountUsd > 0,
    );
  return {
    county: c.county,
    address: c.address,
    status: result.status,
    gotCounty: d?.county ?? null,
    owner: d?.ownerName ?? null,
    legal: d?.legalDescription ? d.legalDescription.slice(0, 60) : null,
    saleUsd: d?.lastSalePriceUsd ?? null,
    priorN: d?.priorSaleHistory?.length ?? 0,
    source: result.source,
    note: result.note ?? null,
    flags: `owner=${flag(owner)} legal=${flag(legal)} sale=${flag(sale)}`,
    gap: result.status === "ok" && (!owner || !legal || !sale),
    ms: Date.now() - t0,
  };
}

type SmokeRow = {
  county: string;
  address: string;
  status: string;
  gotCounty?: string | null;
  owner?: string | null;
  legal?: string | null;
  saleUsd?: number | null;
  priorN?: number;
  source?: string;
  note?: string | null;
  flags?: string;
  gap?: boolean;
  ms?: number;
};

async function main() {
  const rows: SmokeRow[] = [];
  for (const c of CASES) {
    try {
      const row = await runCase(c);
      rows.push(row);
      console.log(JSON.stringify(row));
    } catch (e) {
      const row = {
        county: c.county,
        address: c.address,
        status: "error",
        note: e instanceof Error ? e.message : String(e),
      };
      rows.push(row);
      console.log(JSON.stringify(row));
    }
  }
  const byCounty = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = byCounty.get(row.county) ?? [];
    list.push(row);
    byCounty.set(row.county, list);
  }
  const countyFails = [];
  for (const [county, list] of byCounty) {
    const okRows = list.filter((r) => r.status === "ok" && r.gotCounty === county);
    const ownerLegal = okRows.some((r) => r.owner && r.legal);
    const sale = okRows.some(
      (r) =>
        (r.saleUsd != null && r.saleUsd > 0) ||
        (typeof r.priorN === "number" && r.priorN > 0 && r.saleUsd != null && r.saleUsd > 0),
    );
    if (!okRows.length || !ownerLegal || !sale) {
      countyFails.push({ county, ok: okRows.length, ownerLegal, sale, rows: list });
    }
  }
  console.log(
    JSON.stringify({
      total: rows.length,
      counties: byCounty.size,
      countyFails: countyFails.length,
      failRows: countyFails,
    }),
  );
  if (countyFails.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
