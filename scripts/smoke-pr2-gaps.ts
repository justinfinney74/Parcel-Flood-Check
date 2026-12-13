/**
 * PR #2 gap smoke: Lancaster NE, Douglas Underwood, FL routing/timeout counties.
 * Usage: npx tsx scripts/smoke-pr2-gaps.ts
 */
import { lookupParcelTax } from "../src/lib/data/parcel-tax";
import { geocodeAddress } from "../src/lib/data/geocode";
import { resolveStateForPoint } from "../src/lib/regions";

const CASES = [
  {
    label: "Lancaster residential",
    address: "7425 S 29th St, Lincoln, NE 68512",
    expectCounty: /lancaster/i,
  },
  {
    label: "Lancaster commercial",
    address: "1222 A St, Lincoln, NE 68508",
    expectCounty: /lancaster/i,
  },
  {
    label: "Douglas Underwood residential",
    address: "5202 Underwood Ave, Omaha, NE 68132",
    expectCounty: /douglas/i,
  },
  {
    label: "Douglas commercial",
    address: "9420 Underwood Ave, Omaha, NE 68114",
    expectCounty: /douglas/i,
  },
  {
    label: "Seminole Sanford commercial",
    address: "1101 E 1st St, Sanford, FL 32771",
    expectCounty: /seminole/i,
  },
  {
    label: "Monroe Key West",
    address: "5 Coconut Dr, Key West, FL 33040",
    expectCounty: /monroe/i,
  },
  {
    label: "Escambia Pensacola commercial",
    address: "100 W Garden St, Pensacola, FL 32502",
    expectCounty: /escambia/i,
  },
  {
    label: "Baker Macclenny",
    address: "1206 S 5th Street, Macclenny, FL 32063",
    expectCounty: /baker/i,
  },
  {
    label: "Pinellas Clearwater",
    address: "1001 Cleveland St, Clearwater, FL 33755",
    expectCounty: /pinellas/i,
  },
  {
    label: "Polk Lakeland",
    address: "228 S Massachusetts Ave, Lakeland, FL 33801",
    expectCounty: /polk/i,
  },
  // Routing regressions from neighbor-bbox / street-name collisions
  {
    label: "Osceola Kissimmee (not Lake 347xx)",
    address: "101 Church St, Kissimmee, FL 34741",
    expectCounty: /osceola/i,
  },
  {
    label: "Clay Orange Park (not Duval)",
    address: "1555 Kingsley Ave, Orange Park, FL 32073",
    expectCounty: /clay/i,
  },
  {
    label: "Martin Stuart (not St Lucie)",
    address: "100 E Ocean Blvd, Stuart, FL 34994",
    expectCounty: /martin/i,
  },
  {
    label: "Citrus Apopka Ave street (not Orange city)",
    address: "110 N Apopka Ave, Inverness, FL 34450",
    expectCounty: /citrus/i,
  },
  {
    label: "Santa Rosa Milton (not Escambia)",
    address: "6495 Caroline St, Milton, FL 32570",
    expectCounty: /santa rosa/i,
  },
  {
    label: "Putnam Palatka (not St Johns)",
    address: "515 Reid St, Palatka, FL 32177",
    expectCounty: /putnam/i,
  },
  {
    label: "Volusia Orange City (not Orange County)",
    address: "123 E Graves Ave, Orange City, FL 32763",
    expectCounty: /volusia/i,
  },
  {
    label: "Volusia Port Orange (not Orange County)",
    address: "4100 S Nova Rd, Port Orange, FL 32127",
    expectCounty: /volusia/i,
  },
  {
    label: "Nassau Fernandina Courson",
    address: "924 Courson Rd, Fernandina Beach, FL 32034",
    expectCounty: /nassau/i,
  },
  {
    label: "Palm Beach Lake Worth legal deepen",
    address: "319 Lake Ave, Lake Worth Beach, FL 33460",
    expectCounty: /palm beach/i,
  },
  {
    label: "Charlotte Port Charlotte (not Lee 339xx)",
    address: "19010 Murdock Cir, Port Charlotte, FL 33948",
    expectCounty: /charlotte/i,
  },
  {
    label: "Duval Jacksonville Adams",
    address: "100 E Adams St, Jacksonville, FL 32202",
    expectCounty: /duval/i,
  },
  {
    label: "Indian River Vero (not Brevard 329xx)",
    address: "1840 14th Ave, Vero Beach, FL 32960",
    expectCounty: /indian river/i,
  },
  {
    label: "Highlands Sebring (not Polk 338xx)",
    address: "315 S Commerce Ave, Sebring, FL 33870",
    expectCounty: /highlands/i,
  },
  {
    label: "Hernando Spring Hill (not Pasco 346xx)",
    address: "4405 Commercial Way, Spring Hill, FL 34606",
    expectCounty: /hernando/i,
  },
  {
    label: "Walton Freeport (not Okaloosa/Santa Rosa)",
    address: "2744 Bay Grove Rd, Freeport, FL 32439",
    expectCounty: /walton/i,
  },
  {
    label: "Gadsden Quincy (not Leon bbox)",
    address: "22 E Jefferson St, Quincy, FL 32351",
    expectCounty: /gadsden/i,
  },
  {
    label: "Gulf Port St Joe (not Walton 3245x)",
    address: "100 Reid Ave, Port St Joe, FL 32456",
    expectCounty: /gulf/i,
  },
  {
    label: "Bradford Starke (not St Johns 3209x)",
    address: "214 N Walnut St, Starke, FL 32091",
    expectCounty: /bradford/i,
  },
  {
    label: "Hardee Wauchula (not Highlands 3387x)",
    address: "412 W Main St, Wauchula, FL 33873",
    expectCounty: /hardee/i,
  },
  {
    label: "Washington Chipley (not Jackson bbox)",
    address: "1290 South Blvd, Chipley, FL 32428",
    expectCounty: /washington/i,
  },
  {
    label: "Holmes Bonifay (not Washington north bbox)",
    address: "301 N Waukesha St, Bonifay, FL 32425",
    expectCounty: /holmes/i,
  },
  {
    label: "Jefferson Monticello (Health + FL_Parcels deepen)",
    address: "275 N Jefferson St, Monticello, FL 32344",
    expectCounty: /jefferson/i,
  },
  {
    label: "Liberty Bristol (not Calhoun bbox)",
    address: "12926 NW CR 12, Bristol, FL 32321",
    expectCounty: /liberty/i,
  },
  {
    label: "Hendry Clewiston (not Palm Beach 334xx / not Glades)",
    address: "115 W Ventura Ave, Clewiston, FL 33440",
    expectCounty: /hendry/i,
  },
  {
    label: "Collier Immokalee (not Hendry west/south bbox)",
    address: "301 W Main St, Immokalee, FL 34142",
    expectCounty: /collier/i,
  },
  {
    label: "Monroe Key Largo (not Pinellas LARGO substring)",
    address: "103400 Overseas Hwy, Key Largo, FL 33037",
    expectCounty: /monroe/i,
  },
  {
    label: "Levy Williston (not Marion west bbox)",
    address: "25 SE 1st Ave, Williston, FL 32696",
    expectCounty: /levy/i,
  },
  {
    label: "Okaloosa Crestview (not Escambia 3253x)",
    address: "301 W Main St, Crestview, FL 32536",
    expectCounty: /okaloosa/i,
  },
  {
    label: "Glades Moore Haven (not Hendry north bbox)",
    address: "500 Avenue J, Moore Haven, FL 33471",
    expectCounty: /glades/i,
  },
  {
    label: "Hamilton White Springs (not St Johns 3209x)",
    address: "16510 Spring St, White Springs, FL 32096",
    expectCounty: /hamilton/i,
  },
  {
    label: "Taylor Steinhatchee (not Dixie coastal bbox)",
    address: "1209 1st Ave SW, Steinhatchee, FL 32359",
    expectCounty: /taylor/i,
  },
  {
    label: "Nassau Yulee (not St Johns 3209x)",
    address: "85615 Miner Rd, Yulee, FL 32097",
    expectCounty: /nassau/i,
  },
  {
    label: "Lake Leesburg (not Lee LEESBURG substring)",
    address: "315 W Main St, Leesburg, FL 34748",
    expectCounty: /^lake$/i,
  },
  {
    label: "Gilchrist Trenton (1ST/FIRST + Health deepen)",
    address: "209 SE 1st St, Trenton, FL 32693",
    expectCounty: /gilchrist/i,
  },
  {
    label: "Palm Beach Belle Glade (PAPA fail → Health/49)",
    address: "110 Dr Martin Luther King Jr Blvd W, Belle Glade, FL 33430",
    expectCounty: /palm beach/i,
  },
  {
    label: "Madison Range Ave same-street when house 108 unpublished",
    address: "108 SW Range Ave, Madison, FL 32340",
    expectCounty: /madison/i,
  },
  {
    label: "Flagler Bunnell Moody (not Flagler Beach Central)",
    address: "1769 E Moody Blvd, Bunnell, FL 32110",
    expectCounty: /flagler/i,
  },
  {
    label: "Calhoun Blountstown courthouse",
    address: "20859 Central Ave E, Blountstown, FL 32424",
    expectCounty: /calhoun/i,
  },
  {
    label: "Pinellas Court St (not CT suffix collision)",
    address: "315 Court St, Clearwater, FL 33756",
    expectCounty: /pinellas/i,
  },
  {
    label: "Orange Church St (not W-stem LANDSTREET)",
    address: "501 W Church St, Orlando, FL 32805",
    expectCounty: /orange/i,
  },
  {
    label: "Alachua University Ave (not W-stem WILSHIRE)",
    address: "201 W University Ave, Gainesville, FL 32601",
    expectCounty: /alachua/i,
  },
  {
    label: "Homestead Campbell Drive (not Gilchrist BELL substring)",
    address: "3100 Campbell Dr, Homestead, FL 33033",
    expectCounty: /miami|dade/i,
  },
  {
    label: "Miami Perry Drive (not Taylor PERRY substring)",
    address: "10801 Perry Dr, Miami, FL 33176",
    expectCounty: /miami|dade/i,
  },
  {
    label: "Levy Williston 1 ST situs (not neighbor Noble Ave)",
    address: "25 SE 1st Ave, Williston, FL 32696",
    expectCounty: /levy/i,
  },
  {
    label: "Suwannee Live Oak house-only situs",
    address: "224 Pine Ave SW, Live Oak, FL 32064",
    expectCounty: /suwannee/i,
  },
  {
    label: "Lafayette Mayo house-only situs",
    address: "120 W Main St, Mayo, FL 32066",
    expectCounty: /lafayette/i,
  },
  {
    label: "Santa Rosa Gulf Breeze (not Gulf County)",
    address: "1070 Shoreline Dr, Gulf Breeze, FL 32561",
    expectCounty: /santa rosa/i,
  },
  {
    label: "Manatee Holmes Beach (not Holmes County)",
    address: "5801 Marina Dr, Holmes Beach, FL 34217",
    expectCounty: /manatee/i,
  },
  {
    label: "Okeechobee SW 5th Ave (not NE 5th St)",
    address: "110 SW 5th Ave, Okeechobee, FL 34974",
    expectCounty: /okeechobee/i,
  },
  {
    label: "Hillsborough N Ashley (not N-stem Channelside)",
    address: "400 N Ashley Dr, Tampa, FL 33602",
    expectCounty: /hillsborough/i,
  },
  {
    label: "Leon S Monroe (not S-stem Madison)",
    address: "111 S Monroe St, Tallahassee, FL 32301",
    expectCounty: /leon/i,
  },
  {
    label: "Bay W 11th St (not W-stem WAHOO)",
    address: "501 W 11th St, Panama City, FL 32401",
    expectCounty: /bay/i,
  },
  {
    label: "Brevard Titusville 32796 (not Orange ZIP band)",
    address: "400 S Washington Ave, Titusville, FL 32796",
    expectCounty: /brevard/i,
  },
  {
    label: "Lake Mount Dora 32757 (not Orange ZIP band)",
    address: "510 N Baker St, Mount Dora, FL 32757",
    expectCounty: /lake/i,
  },
  {
    label: "Volusia DeLand W Indiana (not E Indiana)",
    address: "123 W Indiana Ave, DeLand, FL 32720",
    expectCounty: /volusia/i,
  },
  {
    label: "Volusia Daytona Palmetto Ave (not Manatee city)",
    address: "400 S Palmetto Ave, Daytona Beach, FL 32114",
    expectCounty: /volusia/i,
  },
  {
    label: "Manatee Palmetto city (not street substring)",
    address: "516 8th Ave W, Palmetto, FL 34221",
    expectCounty: /manatee/i,
  },
] as const;

async function main() {
  let failed = 0;
  for (const c of CASES) {
    process.stdout.write(`\n== ${c.label}: ${c.address}\n`);
    try {
      const geo = await geocodeAddress(c.address);
      if (!geo) {
        failed += 1;
        console.log("FAIL geocode");
        continue;
      }
      const state = resolveStateForPoint(geo.lat, geo.lng, geo.state);
      const regionCode = state?.code ?? geo.state ?? "FL";
      const result = await lookupParcelTax({
        lat: geo.lat,
        lng: geo.lng,
        address: c.address,
        regionCode,
        countyHint: geo.city,
      });
      const tax = result.data;
      const county = tax?.county ?? "";
      const owner = tax?.ownerName ?? null;
      const legal = tax?.legalDescription ?? null;
      const sale =
        tax?.lastSalePriceUsd ??
        tax?.priorSaleHistory?.[0]?.amountUsd ??
        null;
      const saleDate =
        tax?.lastSaleDate ?? tax?.priorSaleHistory?.[0]?.dateLabel ?? null;
      const assessed = tax?.marketOrJustUsd ?? tax?.assessedUsd ?? null;
      const source = result.source ?? tax?.sourceLabel ?? "";
      const okCounty = c.expectCounty.test(county);
      const situs = tax?.situsAddress ?? "";
      const city = (geo.city || "").toUpperCase();
      const situsCity = (situs.split(",")[1] ?? "").trim().toUpperCase();
      const okSitusCity =
        !city ||
        !situsCity ||
        /^\d{5}/.test(situsCity) ||
        city.includes(situsCity) ||
        situsCity.includes(city);
      const okOwner = Boolean(owner && String(owner).trim());
      const okLegal = Boolean(legal && String(legal).trim().length >= 4);
      const okImap = Boolean(tax?.imapUrl);
      console.log(
        JSON.stringify(
          {
            geocode: { lat: geo.lat, lng: geo.lng, city: geo.city, state: geo.state },
            regionCode,
            parcelStatus: result.status,
            note: result.note ?? null,
            county,
            okCounty,
            situs: situs || null,
            okSitusCity,
            owner,
            okOwner,
            legal: legal ? String(legal).slice(0, 100) : null,
            okLegal,
            assessed,
            sale,
            saleDate,
            imap: tax?.imapUrl ?? null,
            okImap,
            source: String(source).slice(0, 120),
            priorSales: tax?.priorSaleHistory?.length ?? 0,
          },
          null,
          2,
        ),
      );
      if (result.status !== "ok" || !okCounty || !okOwner || !okLegal || !okImap) {
        failed += 1;
        console.log("FAIL soft-bar");
      } else {
        console.log("PASS soft-bar");
      }
    } catch (e) {
      failed += 1;
      console.error("ERROR", e instanceof Error ? e.message : e);
    }
  }
  console.log(`\nDone. failures=${failed}`);
  process.exit(failed ? 1 : 0);
}

main();
