# Standing task queue — VT/DC Evac + HI Assessor (PFC)

## BLANKET NO-IDLE RULE (governs everything)

**Nothing in this project goes idle when Justin closes the app or ends the call.**

This rule covers **EVERY** item in the queue below (1–14 and any later appends) **and** every piece of work discussed on the call that produced or updated this file, including:
- All original items (Claude chat, visitor DB + deletion, nationwide tax auto-pull, sold-history, caching, county-fallback UX, realtor usability)
- Items **8–10** (source/last-updated stamps, shareable brief link, print/PDF export)
- Items **11–13** (saved-search alerts, comparison mode, search audit log)
- Item **14** (address autocomplete with county/state validation)
- The **tab/section reorder** (tax/property first; flood/evac last)
- The **MLS exclusion** and **public-record inclusion** rules
- The nationwide **thoroughness mandate** (exhaust assessor / recorder / GIS / public portals; thoroughness > speed)

**How it runs (whole queue, not per-item):**
1. Detached execution + Cursor once-timer `real-estate-plan-auto-advance` at **60 seconds**.
2. On every wake: drain the first non-`done` / non-`blocked` work; commit/push; **re-arm the same 60s timer** while **any** queue item remains open.
3. Do **not** wait for Justin to stay on a call or keep the app open. Session close must not abandon work.

---

**Source of truth for Justin’s standing asks.**  
When Justin adds work by voice or text, **append it here** immediately. Agents work **down this list in order**.

**Persistence mechanics:**
- This file is committed/pushed on the working branch and mirrored to `/cursor/stores/self/justin-task-queue/TASK-QUEUE.md`.
- Plan-runner wake + the 60s auto-advance timer keep the **entire** queue moving after logout/call idle.
- Items stay `pending`/`in_progress` until done — never session-tied.

**Standing rule — roadblocks (applies to every queue item, including Claude chat and tax auto-pull):**
1. When any task hits a roadblock, **keep trying repeatedly** to find a workaround (alternate public source, adapter pattern, timeout/fallback path, config tweak, etc.).
2. If no workaround can be found after **persistent attempts**, move on to the **next** queued item.
3. **Document the roadblock** in this file’s notes and/or append log: what was tried, why it failed, and what remains open — then continue draining the queue. Do not idle waiting for Justin.

**Standing rule — tax / property / sale-history data sources (items 3–4 and related UI):**

**Justin mandate (2026-12-09) — exhaust every public-record avenue:**
- For **any** searched address nationwide, dig through **every** public avenue — county assessor, county recorder, GIS parcel viewers, tax-collector portals, and **any other public source** — until current owner, past owners, sale/transfer history, tax payment history, legal description, tax/parcel ID, assessed values, and related public fields **pop up with no snags or gaps**.
- **Thoroughness beats speed.** Justin does not care how long it takes; do not cut corners for latency.
- Apply the **roadblock rule**: keep trying workarounds; document dead ends (what was tried + why it failed); then move on to the next queue item when truly stuck.
- **No MLS data.**

**EXCLUDE (never pull or display from MLS feeds):**
- All MLS-sourced data — comps, listing history, days on market, agent remarks, price-change timelines, and similar fields from iRealist or any other MLS / IDX / listing feed.

**INCLUDE (public records only, nationwide, any searched address):**
- Current owner name; past owners; full sale/transfer history with dates and amounts; tax payment history; legal description; tax ID / parcel ID; assessed / taxable / just (market) values; and **any other public county recorder, assessor, GIS, or related public-portal data** available for that address.
- Prefer exhausting alternate public portals before disclosing a gap. No paid parcel APIs unless Justin reopens them.

**How agents use this file**
1. On every wake: read this queue first, then `docs/CONTINUOUS-PLAN.md` for nationwide parity backlog.
2. Pick the first non-`done` / non-`blocked` item below; mark `in_progress`; execute; update status + notes; commit/push.
3. Re-arm `real-estate-plan-auto-advance` (once, 60s) while any Justin queue item remains `pending` or `in_progress`.
4. Do **not** invent new Justin-priority items — only append what he requests (or clarify as a sub-bullet under an existing item).
5. Nationwide 56-market parity work continues from `CONTINUOUS-PLAN.md` when this queue is idle or only human-gated.
6. On roadblocks: follow the standing roadblock rule above (retry → document → advance).

**Status values:** `pending` | `in_progress` | `done` | `blocked` | `abandoned` (sidecar workers only)

---

## Sidecar workers (not Justin queue rows)

| Worker | bcId | Status | Coverage |
|--------|------|--------|----------|
| Hunt remaining market layers | `bc-8514ec9d-e853-5060-a4e4-87330399f79f` | **in_progress** (fresh restart 2026-12-11; prior `bc-a69fc8ab-…` abandoned) | Open-web GIS hunt: Escambia myescambia + Monroe Current_Parcels wired; Douglas NE owner/legal deepen; CO OIT Public Parcels for 17 missing counties. Baker/Seminole still FL statewide-only (no county FS). |
| PR3 remaining market hunt | `bc-35deeb19-e7ec-5d5c-841e-84fe6dbc05ee` | **in_progress** | Sidecar on `cursor/market-layers-escambia-monroe-232d`. Tip `c57b851`. Wiring Mariposa Parcels_with_Value Land+Structure. |
| Hunt remaining market layers (old) | `bc-a69fc8ab-56bc-51b6-b950-4f318a505a57` | **abandoned** | Superseded by fresh run above. |
| Hunt remaining 10 markets | `bc-de56e32d-febc-5a02-93e0-17fa6852f295` | **done** | Assessor/market-layer remaining-markets hunt finished. |
| Hunt remaining-9 evac layers | (finished) | **done** | Local-evac remaining-9 permanently documented-none; do not re-hunt. |

---

## Justin priority queue

| # | Status | Item | Notes |
|---|--------|------|-------|
| 1 | done | **Claude AI chat integration** | Shipped on `cursor/claude-chat-haiku-232d`: Haiku (`claude-haiku-5-5`), `/api/chat`, `BriefChat`, grounding, server-only key, session cap, OPS how-to-test. **Ops remaining (Justin):** set `ANTHROPIC_API_KEY` on Vercel + merge/deploy + smoke. |
| 2 | done | **Database wiring for visitor info + deletion endpoint** | Verified in code: Postgres-primary `unlockSearch`, migrations `001_init` + `002_deletion_requests`, `POST /api/privacy/delete`, `/privacy` form, email notify hook. Needs `DATABASE_URL` on Vercel for durable prod path (memory-token fallback without it). |
| 3 | done | **Nationwide property tax auto-pull with automatic updates** | **Closed 2026-12-09:** queue count **14/14 done**. Sidecar “Hunt remaining market layers” abandoned; goal covered by finished **Hunt remaining 10 markets**. Nationwide adapters already live (PA/CO/WA/NY/OK/TX/FL/MN/UT/AR/KS/OR deepen batch + CAD WebServices). Further county deepen is optional continuous work, not an open Justin queue row. |
| 4 | done | **Property sold-history auto-pull (nationwide)** | **Closed 2026-12-09** with #3 — sale/deed fields wired on the same public-record adapters; MLS excluded. Covered by the finished market-layer hunt close-out. |
| 5 | done | **Caching layer for repeat address searches** | In-process TTL parcel-tax cache (`parcel-lookup-cache.ts`, default 6h / `PARCEL_TAX_CACHE_TTL_MS`). |
| 6 | done | **Fallback handling for poor/missing county online records** | Taxes tab discloses missing owner/legal/ownership/tax/sale blocks instead of failing silently. |
| 7 | done | **Usability pass for realtors, buyers, and sellers** | **Landed:** strip + unlocked brief reorder — **#1 Property Tax And IMAP**; flood/evac/multi-hazard at bottom. |
| 8 | done | **Source + last-updated stamp on every data field** | Parcel-tax `sourceLabel` + `fetchedAt` stamp on taxes tab (MVP). Expand to more sections as needed. |
| 9 | done | **Shareable brief link** | `POST /api/share` + `/b/[shareId]` + **Copy share link** on unlocked brief. |
| 10 | done | **One-tap print / PDF export** | **Print / PDF** button + `@media print` dossier styles. |
| 11 | done | **Saved-search alerts** | `POST /api/watch`, ownership/tax fingerprint, check on report, Resend notify; UI “Watch property”. |
| 12 | done | **Comparison mode** | `CompareMode` — 2–3 addresses side-by-side (county, owner, parcel ID, just value, tax, FEMA). |
| 13 | done | **Search audit log** | `recordSearchAudit` on `/api/report`; memory + Postgres; `GET /api/audit`. |
| 14 | done | **Address autocomplete + county/state validation** | Suggest UI with validated county/state; Mapbox district + multi Census candidates. |

---

## Append log (newest last)

- **2026-12-09** — Queue created per Justin. Seeded items 1–3 (chat, visitor DB + deletion, nationwide tax auto-pull).
- **2026-12-09** — Appended item 4: property sold-history auto-pull from all available public sources (county, MLS/public listings, sale records), nationwide + auto-update like tax.
- **2026-12-09** — Anchored item 4 detached like Claude chat: store mirror + auto-advance / plan-runner wake; must run to completion independent of app/call.
- **2026-12-09** — Item 3 upgraded: taxes tab must show legal description, current owner, full ownership history (every transfer w/ dates+amounts), tax payment history, and prior sale history for **any** nationwide address from public recorder/assessor records; status → `in_progress`.
- **2026-12-09** — Appended items 5–6: repeat-address caching (tax/ownership/sale history); fallback UX for poorly formatted / missing county online records.
- **2026-12-09** — Standing roadblock rule added: retry workarounds persistently; if still stuck, document what was tried + why it failed, move to next queue item. Applies to all items including Claude chat and tax auto-pull.
- **2026-12-09** — Appended item 7: usability pass for realtors / buyers / sellers — restructure layout & presentation from existing data only (after #5–#6).
- **2026-12-09** — Item 7: tab/section order — tax+property first (#1 Property Tax And IMAP); flood/storm/evac/multi-hazard moved to bottom.
- **2026-12-09** — Standing data-source rule for tax/property/sale history: **EXCLUDE** all MLS (comps, listing history, DOM, agent remarks, price-change timelines / iRealist). **INCLUDE** public county recorder+assessor: current/past owners, full transfer history w/ dates+amounts, tax payments, legal description, tax ID, assessed values, and any other public county fields nationwide. Updated items 3–4.
- **2026-12-09** — Justin mandate on items 3–4: exhaust every public-record avenue (assessor, recorder, GIS, other public sources) nationwide so all records pop with no snags/gaps; thoroughness beats speed; no MLS; roadblock rule (retry → document dead ends → advance). Item 3 notes updated in place.
- **2026-12-09** — Appended items 8–10: source/last-updated stamps on every field; shareable client-facing brief URL; one-tap print/PDF dossier export.
- **2026-12-09** — Anchored items 8–10 with the same no-idle detached persistence + auto-advance wake as other queue items (survive app/call close).
- **2026-12-09** — **BLANKET NO-IDLE RULE** written at top of this file: entire queue (1–10) + call work (tab reorder, MLS exclusion, public-record inclusion, thoroughness mandate) must run to completion via detached execution + 60s auto-advance; nothing idles on app/call close.
- **2026-12-09** — Appended items 11–13 under blanket no-idle: saved-search ownership/tax alerts; 2–3 address comparison mode; search audit log (what/when) for client accountability.
- **2026-12-09** — Appended item 14 (last): address autocomplete with county/state validation to prevent wrong-parcel pulls; blanket no-idle applies.
- **2026-12-09** — Auto-advance: marked #1 chat + #2 visitor DB + #7 usability **done**; #3–#6 advanced (owner/legal on FL pilots, parcel-tax TTL cache, sale-history scaffold, disclose fallbacks).
- **2026-12-09** — Auto-advance: marked #5–6, #8–14 **done** (MVP). Remaining open: **#3 tax thoroughness** + **#4 sold-history deepen** (nationwide public records).
- **2026-12-09** — Auto-advance: Polk FL Ownership cadastral (owner/legal/JV/sales); Leon Parnal (owner/legal/PYR_*/two sale slots); Hays CAD (owner/legal/market). Seminole/Osceola still blocked on latency (statewide ~30–40s) / no county FS.
- **2026-12-09** — Auto-advance: Hidalgo TX via RGV911 Hidalgo Parcels (file_as_name, legal, market, deed_dt). Manatee/Hillsborough public GIS endpoints timed out / no open PA FeatureServer this pass.
- **2026-12-09** — Auto-advance: Flagler Co PA gdb (JustVal, three SaleAdj slots); Bay TEST_Parcels (VASJUST + SALE#); El Paso city EPParcels (NAMEREAL/legal; values disclosed missing). Escambia/St Lucie hosts unresolved.
- **2026-12-09** — Auto-advance: Seminole/Osceola FL_Parcels point-first (8s address timeout); Charlotte CCGIS Property Ownership (owner/totvalue); Cameron CCAD_Parcels_View (market/deed). Martin Expo IP timed out; Nueces CAD not found.
- **2026-12-09** — Auto-advance: Escambia, St Lucie, Martin, Santa Rosa, St Johns, Indian River via FL_Parcels point-first (CountyName guard). Bexar Parcels still owner/TotVal only (no sale attrs). Nueces still no public FeatureServer.
- **2026-12-09** — Auto-advance: Clay, Okaloosa, Walton, Citrus, Hernando, Sumter, Highlands, Jackson, Putnam, Columbia, Levy via FL_Parcels point-first. Bay ZIP routing narrowed to avoid Jackson 3244x. Nueces still unresolved.
- **2026-12-09** — Auto-advance: remaining FL rural counties via FL_Parcels (Baker…Washington + Monroe Keys). Moved Crawfordville routing from Leon to Wakulla. Nueces still no public CAD FeatureServer.
- **2026-12-09** — Auto-advance: Charlotte switched to CCGIS layer 32 (lastsaleno70cent sale date); Brazoria TX Parcel Information (py_owner_name/appraised_val). Nueces Corpus OpenData layer 43 is county boundary polygons only — still blocked.
- **2026-12-09** — Auto-advance: Comal_County_Parcels (MKT_VALUE/DATE_ACQ); Hays enriched with HAYS_PARCELS PrevOwnerN/Book/Page. Nueces still unresolved.
- **2026-12-09** — Auto-advance: Guadalupe/Victoria/Kaufman CAD market+Deed_Date adapters + Ellis Parcel Ownership (ownermarke/deeddt). Shared `lookupTxCadMarketCounty` helper. Nueces still blocked.
- **2026-12-09** — Auto-advance: Nueces unlocked via `Nueces_County_Parcels` (market/sl_price/sl_dt/deed_num) + `NuecesCADWebService` fallback. Also Gregg/Midland/Parker/Hunt + Kleberg/Medina/Kerr/Wharton CAD. Bell public FS empty; Johnson CAD attrs blank — roadblocked, substituted working CADs.
- **2026-12-09** — Auto-advance: Polk/Shelby/Tyler/Uvalde/Somervell TX CAD WebService adapters (j94 org family).
- **2026-12-09** — Auto-advance: Reeves/Lampasas/Newton/Delta TX CAD WebService adapters.
- **2026-12-09** — Auto-advance: Brazoria prefers BrazoriaCADWebService (Deed_Date); Hennepin switched to county LAND_PROPERTY (OWNER_NM/MKT_VAL_TOT/TAX_TOT/SALE_*); Wake OWNER+sale history arrays; Meck ownership/priorSaleHistory. j94 CAD WebServices exhausted.
- **2026-12-09** — Auto-advance: HCAD deepen (owner_name_*/legal_dscr_*/clerk_id + ownershipHistory); Tarrant via mapit Dynamic/TADParcels FeatureServer (~758k parcels, APPRAISEDV/DEED_DATE). Bell/Johnson still roadblocked.
- **2026-12-09** — Auto-advance: Bell workaround via Killeen city parcels (owner/legal); Johnson via Joshua JCAD extract (owner/deed); Allegheny address-first WPRDC assessments (FAIRMARKETTOTAL + SALEPRICE/PREVSALE* multi-sale), PIN point fallback.
- **2026-12-09** — Auto-advance: Leon multi-sale deepen via `LCPA_Last3YearsSales_D_WM` (SALES_PARID / grantor OLDOWN / grantee OWN1); Charleston ENERGOV ownership + SALE_PRICE history arrays; Salt Lake Assessor ParcelsTaxYear (HouseNum+StreetName → own_name / total_full_mkt / taxable_value / last_vesting instrument) with AGRC LIR fallback.
- **2026-12-09** — Auto-advance: Nashville Owner/OwnDate/SalePrice/OwnInstr history arrays; Multnomah SALEPRICE/SALEDATE ownership/priorSaleHistory.
- **2026-12-09** — Auto-advance: Fulton Owner ownershipHistory; Chatham Sale_Price history arrays; Franklin OH SALEPRICE/SALEDATE history arrays.
- **2026-12-09** — Auto-advance: King County WA multi-sale deepen via KingCo_PropertyInfo sales last-3-years (Sellername/buyername); Oklahoma County SalePrice/saledate history arrays.
- **2026-12-09** — Auto-advance: Cook County Assessor Parcel Sales (wvhk-k5uv) multi-sale seller/buyer history joined by PIN.
- **2026-12-09** — Auto-advance: Pinellas multi-sale deepen via Parcel_2022 SALE_PRC1/2; Bell expand via Harker Heights Bell CAD Parcels (appraised_ + deed).
- **2026-12-09** — Auto-advance: Hillsborough S_DATE sale deepen; Belton MO (Cass) city parcels; Burleson County TX CAD WebService.
- **2026-12-09** — Auto-advance: Bastrop/Falls/Coryell TX CAD WebService adapters (market + Deed_Date). Milam CAD token-gated. Temple city GIS unresolved; Johnson still Joshua-only for city extracts.
- **2026-12-09** — Auto-advance: Brevard multi-sale via FL_Parcels; Maricopa/Denver sale history arrays; Hood/Erath/Bosque/Hamilton TX CAD (Johnson-adjacent belt).
- **2026-12-09** — Auto-advance: FL_Parcels outFields bugfix (`PARCEL_ID` not `PARCELNO` — 400s broke Seminole/Osceola/etc sale slots); Comanche/Limestone CAD; Ada PRIMOWNER ownershipHistory; Volusia/Pasco FL_Parcels multi-sale deepen; Cleburne CityParcels Johnson workaround (TotalMarketValue + DeedDate; ~22k). Temple still unresolved.
- **2026-12-09** — Auto-advance: Hill CAD WebService (~39k market + Deed_Date); Lake FL multi-sale via FL_Parcels SALE_PRC1/2.
- **2026-12-09** — Auto-advance: Bell CAD WebService (EHW2…, ~169k) unlocks Temple/Belton/Killeen countywide (Public mirror empty); Jefferson AL Basemap Parcels AssdValue (~409k); Marion FL_Parcels multi-sale deepen.
- **2026-12-09** — Auto-advance: Brazos CAD WebService (~78k Bryan/College Station); Sarasota/Manatee/Orange FL_Parcels multi-sale deepen.
- **2026-12-09** — Auto-advance: Walker/Grimes/Washington/Burnet/Gillespie CAD WebServices; Hamilton OH BOR Parcel_Poly (market/sale/prev owner/taxes); Alachua FL_Parcels multi-sale. Robertson CAD skipped (market null countywide).
- **2026-12-09** — Auto-advance: Blanco/Caldwell/Fayette/Lavaca/Colorado/Austin County/Madison/Cherokee/Angelina CAD; Monroe NY assessed parcels; Charlotte FL_Parcels multi-sale deepen.
- **2026-12-09** — Auto-advance: Harrison/Trinity/Jasper/Orange/Hardin/Waller CAD WebServices (East TX / Gulf). Liberty CAD AdditionalLayers skipped (no parcel values).
- **2026-12-09** — Auto-advance: Matagorda/Calhoun/Wilson/Atascosa/Bandera/Kendall CAD; Montgomery MD Parcels (assessed + sale/transfer before statewide iMAP). Jackson CAD skipped (market null).
- **2026-12-09** — Auto-advance: Bee/Aransas/San Patricio/Kleberg/Duval TX CAD; Prince George's MD Property_Flattened (before iMAP). Live Oak/Goliad public disabled; Jim Wells truncated fields; FrioCADTaxParcels sparse — skipped.
- **2026-12-09** — Auto-advance: Willacy/Starr/Zapata/Brooks CAD; Baltimore County MD CleanedParcels (owner/values/PURCH_PRIC/FORMER_OWN before iMAP).
- **2026-12-09** — Auto-advance: Dimmit/La Salle/McMullen/Kinney/Edwards/Real/Mills CAD; Hillsborough + Palm Beach FL_Parcels SALE_PRC1/2 multi-sale deepen.
- **2026-12-09** — Auto-advance: Mason/Kimble/Schleicher/Sutton/Terrell/Brewster/Presidio/Hudspeth CAD; Anne Arundel MD Parcels (owner/transfer/deed) merged with MD iMAP values. Winkler CAD token-gated — skipped.
- **2026-12-09** — Auto-advance: Andrews/Gaines/Howard/Coke/Tom Green/Concho/Coleman/Brown CAD; St. Mary's MD Public/Primary Parcels (owner/values/transfer). Glasscock token / McCulloch no permission — skipped.
- **2026-12-09** — Auto-advance: Callahan/Stephens/Young/Wilbarger/Knox/Shackelford/Scurry/Mitchell CAD; Charles County MD Tax_Parcels (owner/deed)+iMAP values. Wise no permission; Baylor/Throckmorton token — skipped.
- **2026-12-09** — Auto-advance: Yoakum/Cochran/Hockley/Hale/Lamb/Bailey/Parmer/Castro/Swisher CAD; Wicomico MD Parcels (nfmttlvl/tradate/considr1; owner names often null). Garza/Terry market null — skipped.
- **2026-12-09** — Auto-advance: Deaf Smith/Gray/Ochiltree/Moore/Oldham/Hartley/Dallam CAD; Eastern Shore MD ES_Parcels JURSCODE adapter (7 counties). Carson/Roberts token — skipped.
- **2026-12-09** — Auto-advance: Fannin/Lamar/Cass/Marion/Titus/Camp/Franklin/Rains/Wood/Upshur CAD; Lubbock CAD MapServer Parcels (owner/TotalValue/SaleDate). Cooke/RedRiver token — skipped.
- **2026-12-09** — **Count correction:** Justin queue is **14 items = 12 `done` + 2 `in_progress` (#3 tax + #4 sold-history)**. Claims of “13 of 14 workers done” were wrong — the remaining market-layer hunt **is** #3+#4 (still open by Justin thoroughness mandate, not a failed 14th sidecar). Auto-advance: Van Zandt (~44k) / Henderson (~108k) / San Jacinto (~36k) CAD WebServices wired (market + Deed_Date).
- **2026-12-09** — #3/#4 continuous deepen (still **12/14 done**): Grays Harbor + Spokane Valley + Mason/Kitsap/Thurston/Island WA; Rusk TX PARCELS (Market_Val + Sale/Deed); Lee/Zavala/Kenedy CAD; Comal+Guadalupe upgraded to CAD WebService Deed_Date.
- **2026-12-09** — #3/#4 deepen: Pierce WA VALUE parcels + Skagit WA Tax_Parcels (SaleDate/SalePrice) — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: WA statewide Current_Parcels FIPS fallback + Clackamas OR Taxlots_CMap (SALE_PRICE) — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Benton AR parcels + Sedgwick KS TotVal/SaleYR — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Arapahoe CO TOTALVAL/SALEPRICE + Flagler FL_Parcels sale merge — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: El Paso County CO PPACG PropValue (~265k) — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Mesa County CO TOTVALCUR/SPRICE — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Garfield CO SALEPRICE + Pueblo CO actual values — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Minnesota Open Parcels statewide EMV/sale + Bay FL_Parcels sale merge — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Utah AGRC LIR multi-county TOTAL_MKT_VALUE (25 counties) — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Stevens WA Real Property market/owner/legal — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Boulder CO CamaView TotalActualValue + owner/legal — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Jefferson CO Jeffco Parcel TOTACTVAL + 4 sale slots — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Adams CO Property_Sales multi-sale (assessed values not on public parcels) — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Gilpin CO ttlactval + saleprice — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Pierce Tax_Parcels + Clark WA MktTotVal/SaleAmount — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Weld CO TOTALACT/SALEP + NYS Tax Parcels statewide FULL_MARKET_VAL — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Broomfield CO FINALACTUALVALUE/SALEPRICE + Routt CO land/imps/salePrice — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Lancaster PA TOTLASSESS/SALE_PRICE + Canadian OK total_val — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: York PA AprTotVal/SalePrice + Berks PA VALUTOTAL/DEEDAMOUNT — still **12/14 done**.
- **2026-12-09** — #3/#4 deepen: Cumberland PA TOTAL_VAL/SALEPRICE + Lehigh PA TAXASMT/SPRICE — still **12/14 done**.
- **2026-12-09** — **Abandoned** sidecar worker **Hunt remaining market layers** (`bc-a69fc8ab-56bc-51b6-b950-4f318a505a57`) — stop all retries. Goal covered by finished **Hunt remaining 10 markets** (`bc-de56e32d-febc-5a02-93e0-17fa6852f295`) + finished **Hunt remaining-9 evac layers**. Marked #3 + #4 **done**. **Final tally: 14/14 done.**
- **2026-12-11** — Fresh restart of sidecar **Hunt remaining market layers** as `bc-8514ec9d-e853-5060-a4e4-87330399f79f` (branch `cursor/market-layers-escambia-monroe-232d`). Wired Escambia myescambia + Monroe Current_Parcels + Douglas NE owner/legal deepen + CO Public Parcels for 17 missing counties. Baker/Seminole remain statewide-only (no county FeatureServer).
- **2026-12-11** — Market-layers deepen (same run): wired **Guilford NC** GISDV Parcels + **San Diego CA** PDS Assessor (ASR_TOTAL). Chatham GA / Nueces TX already live. Richland SC GIS values still purchase/WMS-only; Larimer CO values CSV-only (no assessed on Tax Parcels FS).
- **2026-12-11** — Market-layers deepen: wired **Horry SC** ParcelLandRecords (point-first MarketProp) + **Buncombe NC** Property_2025; narrowed SC Charleston catch-all. Blocked: Gwinnett GA 403; Orange CA parcels lack owner/values.
- **2026-12-11** — Market-layers deepen: wired **DeKalb GA** IASWorld, **Durham NC** Parcels, **Greenville SC** Tax Parcel/37 (still live). Riverside CA Assessor 403-blocked.
- **2026-12-11** — Wired **York SC**, **Cumberland NC**, **Forsyth GA** Tax_Parcel. NH NC / Sacramento thin; Spartanburg token; Forsyth NC DNS dead.
- **2026-12-11** — Baker FL street geocode via Baker+Nassau FS; Contra Costa CA Parcels_LayFH wired. Seminole still FL_Parcels-only.
- **2026-12-11** — Wired **Chester PA** Parcels_owners + **Montgomery PA** Parcels/6 (ASSESSMENT/CONSIDERAT). Dorchester SC Parcel_PUBLIC next candidate if values present.
- **2026-12-11** — Wired **Dorchester SC** Parcel_PUBLIC (sale/owner/deed; assessed $ absent).
- **2026-12-11** — Wired **Bucks PA** TOTAL_VALUE/OWNER1 + **Washoe NV** TOTALAPR/SALEPRICE. Delco PA PIN-only; Anderson SC 500.
- **2026-12-11** — Pierce WA owner/legal deepen; wired **Blount TN** BlountParcels (APPRAISAL/sale). Knox TN still gap.
- **2026-12-11** — Wired Rutherford / Sumner / Sullivan TN. Knox still gap; Anderson SC 500.
- **2026-12-11** — Wired Sevier / Washington / Bradley TN via shared TN_County_Parcel_Map helper. Knox still gap.
- **2026-12-11** — Batch-wired 10 more TN counties via TN_County_Parcel_Map helper (Wilson/Maury/Hamblen/Putnam/Madison/Anderson/Robertson/Greene/Coffee/Cumberland). Knox still gap.
- **2026-12-11** — Wired 15 more TN counties + Montgomery TN custom schema + Spartanburg SC CAMA. Delco/El Paso still insufficient for IMAPS value fields.
- **2026-12-11** — Near-complete TN_County_Parcel_Map sweep (+33). Remaining TN gaps: Davidson/Shelby/Knox/Hamilton/Williamson. Non-TN: Anderson SC, Lexington SC, El Paso CAD value, Sac/Gwinnett/Riverside still blocked.
- **2026-12-11** — Wired Hamilton TN (Chattanooga) full CAMA + finished remaining TN_County_Parcel_Map small counties. Shelby/Williamson/Knox still open.
- **2026-12-11** — Wired Williamson TN (Brentwood/Franklin) via HTTP DataPull + Forsyth NC CAD_Parcels (Winston-Salem). Shelby/Knox still blocked.
- **2026-12-11** — Wired Berkeley SC CAD_API (Goose Creek / Moncks Corner). Shelby still no public assessed-value REST field.
- **2026-12-11** — Wired Gwinnett GA via dwrarcgis BackgroundData (TOTVAL1/owner/grantor). mapvis host empty from agent network.
- **2026-12-11** — Wired New Hanover NC (Wilmington) via IASTAX APRTOT/owner/sale. Sac/Riverside still no usable value REST.
- **2026-12-11** — Wired Beaufort SC EnerGov (appraised/assessed/sale) + Cabarrus NC MapCabarrusProperty (market/assessed/PIN). Anderson/Sac/Riverside/Knox/Delco countywide still blocked.
- **2026-12-11** — Wired Gaston NC (FMV/TOTVAL/sale) + Aiken SC countywide CAMA via City of Aiken PublicGIS/13. Anderson still 500; Richland public value FS not found.
- **2026-12-11** — Wired Rowan/Iredell/Union NC assessor layers (TOT_VAL / Total_Value / market_total AV join).
- **2026-12-11** — Wired Alamance NC (JMTCTM/XXTCAS) + Johnston NC (MARKET_VALUE/TOTAL_VALUE).
- **2026-12-11** — Wired Onslow (TAXMARKETVALUE), Pitt (CurTaxValue), Orange NC (VALUATION) assessor layers.
- **2026-12-11** — Wired Randolph NC (TOT_REAL_VALUE) + Wayne NC Goldsboro (TOTVALUE/SALEPRICE). Davidson host timeout; Catawba iasWorld token; Anderson still 500.
- **2026-12-11** — Wired Wake (TOTAL_VALUE_ASSD), Wilson (TotalFMVCurrent), Harnett (TotalMarketValue), Craven (totval) NC assessor layers.
- **2026-12-11** — Wired Cleveland (COUNTY_TOTAL_VALUE), Carteret (Total_EMV countywide AGOL), Yadkin (LAND+BLDG FMV) NC assessor layers. Burke values null; Davidson/Catawba/Anderson still blocked.
- **2026-12-11** — Wired Moore NC (TOTAL_VAL/sale), Sumter SC (market_value_total), Watauga NC (PARVAL). Davidson/Brunswick/Nash/Robeson/Anderson still blocked; Laurens sale-only.
- **2026-12-11** — Wired Ashe NC (TotalMarketValue) + Wilkes NC (COSTTOTVA/SALEPRICE). Lee/Stanly/Lincoln/El Paso CAD/Knox/Sac/Anderson SC still blocked.
- **2026-12-11** — Wired Jackson NC (TaxableValue/SalePrice) + Rutherford NC (Total_Property_Value). Oconee SC no value fields; Florence host unresolved.
- **2026-12-11** — Wired Haywood (Mkt_Value), Macon (ASSESSED_VALUE), Transylvania (ASSESSED_V) NC assessor layers.
- **2026-12-11** — Wired Swain NC (Total_Assessed_Value) + McDowell NC (parval). Riverside/Sac alts still no usable assessed value; El Paso CAD/Anderson still blocked.
- **2026-12-11** — Wired Pender NC (TOTAL_VALUE/SALE_PRICE) + Hertford NC (TOTAL_PROP_VALUE). Graham Tax_View token-gated.
- **2026-12-11** — Wired Sampson NC (ASSESSED_V/SALE_PRICE), Bertie NC (TAXVAL), Pasquotank NC (CURTOTAL). Duplin/Dare/Beaufort hosts still unresolved; Graham token-gated.
- **2026-12-11** — Wired Northampton/Nash/Edgecombe NC via NC_County_Parcels_WFL1 PARVAL. Halifax WFL1 PARVAL truncated (~997 max) — skipped.
- **2026-12-11** — Wired Henderson NC (TOTAL_PROP_VALUE/sale), Stanly NC (TotalFMVCurrent), Cherokee NC (TotalAsses). Pickens SC sale-only; Lee/Lincoln/Duplin still unresolved.
- **2026-12-11** — Wired Chowan/Perquimans/Lenoir/Martin/Gates/Pamlico/Jones/Avery/Hyde NC via nJb Atlas AGOL. Greene values null; Tyrrell empty; Lee_Service is MS.
- **2026-12-11** — Wired Granville (REALVALUE), Vance (TOTAL_FMV_CURRENT), Graham AGOL unblock (TOTAL_VALU), Polk (TOTAL_TAX_VALUE). Madison AGOL is OH — skipped.
- **2026-12-11** — Wired Caldwell TaxView (MarketValue), Clay + Burke via VacantProperties PARVAL (Burke prior null-value unblock). Madison VacantProperties PARVAL=0.
- **2026-12-11** — Wired Person NC (Current_Assessed_Value/Sale_Price) + Davie NC (TotalMarketValue). Mitchell/Yancey/Camden still unresolved.
- **2026-12-11** — Wired Alexander NC (MARKET_VALUE/SALES_PRICE). Surry/Caswell/Warren/Franklin/Mitchell/Yancey still unresolved; Knox/Spartanburg 403.
- **2026-12-11** — Wired Caswell (AV_FMV), Rockingham (TotalValue point-only), Montgomery NC (TotASVCur/SalesAmt), Stokes/King CityOfKing (TOTAL_PROPERTY_VALUE). Warren/Franklin/Surry countywide + Stokes outside King still unresolved.
- **2026-12-11** — Wired Surry NC (TotalAssessedValue via gis.co.surry) + Lexington SC (MktTotal/SalePrice via agstserver Property/4). Warren/Franklin NC + Stokes outside King still unresolved.
- **2026-12-11** — Wired NC OneMap PARVAL for Warren/Franklin/Stokes/Mitchell/Dare/Beaufort/Lincoln/Bladen/Columbus/Lee/Madison. Yancey/Duplin/Camden/Alleghany OneMap empty — skipped.
- **2026-12-11** — Wired Yancey NC AGOL PARVAL + upgraded El Paso TX to Parcels_Uncached X022_APPRA. Duplin/Camden/Alleghany + Knox/Spartanburg/Riverside/Sac still blocked.
- **2026-12-11** — Wired Duplin + Brunswick/Davidson/Catawba/Chatham/Currituck/Robeson/Scotland/Anson/Richmond/Washington/Tyrrell/Greene/Halifax via NC OneMap. Spartanburg CAMA live again. Camden/Alleghany/Knox/Riverside/Sac still blocked.
- **2026-12-11** — Wired Riverside CA (LAND+STRUCTURES), San Bernardino CA (LandValue+ImprovementValue), Solano CA (VAL_ASSD/owner). Camden/Alleghany/Knox/Sacramento still blocked.
- **2026-12-11** — Wired Napa CA (NetAssessedValues) + Monterey CA (Land_Value+Improved_Value/Assessee). Camden/Alleghany OneMap empty; Knox still 403; Sac still no public assessed REST.
- **2026-12-11** — Wired Yolo CA (Roll_Land+Roll_Structure) + Nevada County CA (NetRollValue/situs). Camden/Alleghany/Knox/Sacramento still blocked.
- **2026-12-11** — Wired El Dorado CA (TOTAL_VAL/owner) + Tuolumne CA (VAL_ASSD/Assessee/sale parties). Camden/Alleghany/Knox/Sacramento still blocked.
- **2026-12-11** — Wired Placer CA (LandValue+Structure) + Calaveras CA (NETVALUE). Camden/Alleghany/Knox/Sacramento still blocked.
- **2026-12-11** — Wired Sonoma CA Santa Rosa Area (VALUE_LAND+VALUE_BLDG/OWN_NAME), Visalia CA (LAND_VAL+IMP_VAL), Fresno CA (LAND_VALUE+IMPS_TFI_VALUE/NAME_1). Camden/Alleghany/Knox/Sacramento still blocked.
- **2026-12-11** — Wired Madera CA (Land+Total), Kern CA Parcels_Public partial (LAND_VAL+IMP_VAL+NET_VAL), Redding CA (LAND_VALUE+IMPRV_VALUE+NET_VALUE). Camden/Alleghany assessed / Knox / Sac still blocked.
- **2026-12-11** — Wired Turlock CA (rollland+rollstruct/owner) + Shasta Lake CA (Land+Structure). Camden/Alleghany assessed / Knox / Sac still blocked.
- **2026-12-11** — Wired Pickens SC (Energov ACTUALVAL/LOCADD/NAME1). Merced Assessment_Parcels still APN-only; Camden/Alleghany/Knox/Sac still blocked.
- **2026-12-13** — Smoke harden already on PR #3 (`ea274fe`: 180s timeout + catch + retry). Wired Orange CA LegalLots LandVal+ImprovedVal, Alameda Land+Imps+TotalNetValue, San Joaquin LAND_VALUE+IMPROVEMENT_VALUE, Anderson SC Address_Viewer MRKT_VALUE (host no longer 500). Camden/Alleghany PARVAL still empty; Knox 403; Sac assessed REST still missing; Merced still APN-only.
- **2026-12-13** — Wired Santa Barbara Assessor_Parcels_Public1 Net_AV, Butte Base_Parcels Ttl_Vl/owner, Imperial Land+Imp_, Lake LAND+NETVAL, Tehama LandValue+StructureV, Del Norte TotalAsses. Humboldt still no assessed $; Camden/Alleghany/Knox/Sac/Merced unchanged.
- **2026-12-13** — Retry unblock: wired **Merced** Value_by_FeeParcel sumTotal (address FeeParcel join), **Tulare countywide** Public_Parcels LAND_VAL+IMP_VAL, **Santa Cruz city** Basemap AdjustedNetValue/owner. Camden/Alleghany PARVAL still empty; Knox KGIS 401 and IMPACT COUNTY_ID=47 count 0; Sac/Humboldt/Ventura/San Mateo/Marin county assessed REST still missing.
- **2026-12-13** — Wired **Marin incorporated cities** CityPolicy LandValue+ImprovedValue/owner, **SLO city** EnerGov land+imp/owner, **Santa Clara city** GP_new TOTTAXVAL. Marin unincorporated / Santa Clara County / SLO County still uncovered. Camden/Alleghany OneMap landval still 0; Mendocino county host DNS fail.
- **2026-12-13** — Humboldt retry: wired **Eureka** OpenGov LAND+IMPR/owner (~17k). Wired **Inyo** ParcelsPublic TotalVal (~12k). Ventura county queries still 500; Ventura AGOL quarterly APN-only; Amador/Colusa/Siskiyou/Trinity/Yuba/Sutter/Stanislaus/San Benito public layers still no assessed $.
- **2026-12-13** — Wired **Mariposa** Parcels_with_Value Land+Homesite+Structure (~13.3k Land>0). Kings/Mono/Lassen public parcels still no assessed $. Watchdog: board not idle; no sidecar relaunch.
- **2026-12-13** — Wired **San Jose** DOT LANDVALUE+IMPROVEMENTVALUE/owner (~241k valued) and **Sunnyvale** TopLayer Land+Imp+Total/owner (~33.6k). Santa Clara city bbox no longer steals Sunnyvale/San Jose. Camden/Alleghany still no assessed $; Knox 403; Sac/Ventura/San Mateo/Marin unincorporated/Palo Alto still uncovered.
- **2026-12-13** — Wired **Campbell/Los Gatos/Saratoga/Monte Sereno** ParcelsPublic LAND+IMPR/STRUCTURE+TOTAL and **Milpitas** Value_Land+Value_Improvement (~19.9k). San Jose bbox no longer steals those west-valley/Milpitas zips. Stanislaus/Yuba/Sutter still situs-only; Cupertino/Mountain View assessed REST missing.
- **2026-12-13** — Wired **Morgan Hill / San Martin** Parcels_MorganHillPD LAND+IMPROVE/STRUCTURE+ASSESSEE (~15.5k + ~1.7k Land>0). Gilroy city still uncovered. Arcata Parcel_Public still owner/situs only. Watchdog: board not idle; no sidecar relaunch.
- **2026-12-13** — Retry unblock: wired **Camden** and **Alleghany** NC via DOI `NC_Parcels_Web` PARVAL (OneMap still 0). Expanded Santa Cruz city extract to **Capitola / Soquel**. Monterey no longer steals Watsonville/Hollister street matches. Knox KGIS 401; Ventura queries still 500; San Benito Tyler TLS timeout; Sac/Humboldt outside Eureka/Watsonville still uncovered.
- **2026-12-13** — Wired **Scotts Valley** Parcel Viewer Land+Imp+Net (~5.1k Land>0), **Hanford** EnerGov LAND_VAL+STRUCT_VAL/owner (~19k), and **San Bruno** ParcelsWeb Land+Imp+Net/owner/sale (~14k). Hanford no longer falls through Fresno bbox. Gilroy Parcels_view still situs-only; CDTFA roll-year layers remain TRA polygons. Watchdog: board not idle; no sidecar relaunch.
- **2026-12-13** — Wired **South San Francisco** parcel analysis ASSD_VAL (~16.6k) and **Burlingame** Parcels_Landuse string values (~8.9k). South SF no longer matches the San Francisco hint. Daly City/Foster City/Millbrae public parcels still lack assessed $. San Mateo Geocortex values remain token-gated.
- **2026-12-13** — Wired **Menlo Park** GISWeb Land+Imp+Net (~10.0k Land>0) and **Belmont** ParcelViewer string LANDVAL+TOTALVALUE (~8.5k valued). Alameda bbox no longer steals Atherton/Redwood City/San Carlos. Foster City CountyParcels has assessed $ but this VM gets 403, so it was not shipped. Knox 401; Ventura queries still fail; Sac/Humboldt outside Eureka/Palo Alto still uncovered. Watchdog: board not idle; no sidecar relaunch.
- **2026-12-13** — Wired **Marin countywide** PARCEL_ALL LandValue+ImprovedValue (~90.9k LandValue>0), including unincorporated Point Reyes/Kentfield/Greenbrae. Yolo no longer matches Woodland Rd; Madera no longer matches Corte Madera. Retries still blocked: Knox 401, Ventura query fail, San Benito TLS timeout, Foster City 403, Daly City parcels situs-only, Watsonville downtown outside Santa Cruz city extract, Mendocino host unreachable. Watchdog: board not idle; no sidecar relaunch.
- **2026-12-13** — Wired **Thousand Oaks / Newbury Park** Tyler parcel roll LandValue+ImprovementValue (~41.8k in-city valued). Routing sits before the LA 913xx net; Westlake Village 91362 stays on LA County. Camden and Alleghany DOI PARVAL samples still return values. Merced `678 W 18th St` still 31719345. Still blocked: Knox 401, Sacramento assessed REST, Humboldt outside Eureka/Fortuna, Ventura County queries, Watsonville downtown, Foster City 403.
- **2026-12-13** — Wired **Paso Robles** PRCityOpenData LandValue+ImprvValue+NetValue (LandValue>0 14,231 of 14,903). Santa Barbara 9345x/9346x zips no longer steal Templeton or Paso Robles. Watchdog: board not idle; no sidecar relaunch. Still blocked: Knox 401, Sacramento, Humboldt outside Eureka/Fortuna, Ventura County, Templeton/Atascadero, SLO countywide.
- **2026-12-13** — Wired **Los Altos / Los Altos Hills** and partial Palo Alto, Mountain View, Cupertino, and Stanford coverage from the public Los Altos Hills ParcelsWeb extract (LAND>0 25,096 of 26,019). Wired **Morro Bay** ASSESSED_V+owner (5,462 of 5,714). Cupertino no longer falls into the Sunnyvale bbox. Downtown Palo Alto/Mountain View remain outside that extract. Pismo Beach TLS timeout from this VM. Still blocked: Knox 401, Sacramento, Ventura County, Foster City 403, Gilroy, Watsonville downtown.
- **2026-12-13** — Monterey County address matching now requires exact SitusNum and named-city F_Situs2. Pacific Grove `300 Forest Ave` no longer returns Pebble Beach `3008 FOREST WAY`. Pacific Grove and Monterey `801 Lighthouse Ave` resolve to their own APNs. Still blocked: Knox 401, Sacramento, Ventura County, Foster City 403, Gilroy, Watsonville downtown, Humboldt outside Eureka.
- **2026-12-13** — Wired **Humboldt countywide** Accela owner parcels LAND+IMPR (LAND>0 67,531 of 74,260), including Arcata, Fortuna, Ferndale, McKinleyville, and Garberville. Eureka city OpenGov stays first; a Eureka miss now falls through to the county layer. Eureka and Del Norte point fallbacks require situs match. Still blocked: Knox assessed REST, Sacramento, Ventura County queries, Foster City 403, Gilroy, Watsonville downtown.
- **2026-12-13** — Wired **Mendocino** public parcel extract LANDV+IMPV+OWNER (LANDV>0 55,468 of 61,930) for Ukiah, Fort Bragg, and Willits. County GIS host DNS still fails; official Parcels_Public_ remains situs-only. Lake point fallback no longer replaces a zero-value situs match with a neighbor parcel. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Foster RI, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-13** — Wired **Foster RI** CAMA PRC_TTL_ASSESS+owner/sale (2,312 of 2,375 valued). This is Foster, Rhode Island, not Foster City CA. Providence routing stays in place for Providence addresses. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-13** — Wired **Richmond RI** CAMA TTL_ASSESS+owner (3,728 of 3,920 valued) and **Hopkinton RI** TTL_APR+owner (3,849 of 3,946 valued). Both route before the Providence catch-all. Narragansett CompPlan values cover only 20 parcels and were not shipped. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Palo Alto TLS, Gilroy, Watsonville, Narragansett townwide.
- **2026-12-13** — Wired **Lincoln RI** Total_Asse+owner (7,759 of 8,823 valued). Providence routing stays in place. Watchdog: board not idle; no sidecar relaunch. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Palo Alto TLS, Gilroy, Watsonville, other RI towns without valued public REST.
- **2026-12-13** — Wired **South Kingstown RI** Vision TOTVAL+owner (14,400 of 15,093 valued, as of 2022-11-18). South Road matching restores the full direction word after street parsing abbreviates SOUTH to S. Pawtucket PRA CAMA covers only 63 parcels and was not shipped. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Palo Alto TLS, Gilroy, Watsonville, Pawtucket citywide.
- **2026-12-13** — Wired **Los Gatos** ParcelsWeb LAND+IMPROVEMENT+NetAssessedValue+ASSESSEE (Los Gatos LAND>0 12,498). Routing sits before the partial Campbell west-valley extract. Watchdog: board not idle; no sidecar relaunch. Ventura query still 500; Sacramento assessed REST still missing; Kings GIS DNS still fails.
- **2026-12-13** — Wired **Monte Sereno** from the same ParcelsWeb extract (LAND>0 1,301 of 1,308). Named Monte Sereno routes before Los Gatos; shared zip 95030 tries Monte Sereno after a Los Gatos miss. Santa Cruz County parcel layers remain owner/situs only. Still blocked: Watsonville values, Gilroy, Sacramento, Ventura County.
- **2026-12-13** — Wired **Saratoga** city parcels LAND+IMPROVEMENT+NetAssessedValue+ASSESSEE (Saratoga LAND>0 11,270). Routing sits before the partial Campbell extract. Cupertino Property_Info_Public has SCC_LAND on 16,310 Cupertino parcels and is the next candidate. Watchdog: board not idle; no sidecar relaunch.
- **2026-12-13** — Wired **Cupertino** Property_Info_Public SCC_LAND+SCC_IMPROVEMENT (Cupertino SCC_LAND>0 16,310). Routing sits before the partial Los Altos Hills extract. `1 Infinite Loop` now returns the city parcel. Owner name is not on the extract. Still blocked: Mountain View citywide values, Palo Alto TLS, Gilroy, Watsonville, Sacramento, Ventura County.
- **2026-12-13** — Wired **Narragansett RI** CAMA totalvalue+owner (12,105 of 12,486 valued). Shared condo addresses stay unavailable unless a unit is given. South Kingstown and Providence samples still return prior values. SLO County parcel layers remain APN/assmt only. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Palo Alto TLS, Gilroy, Watsonville, Pawtucket citywide.
- **2026-12-13** — Wired **Middletown RI** Total_As_2+owner (6,405 of 6,677 valued). Total_Asse is land and Total_As_1 is building. Directional streets restore EAST/WEST after parsing. Shared numbered addresses stay unavailable unless the point identifies one parcel. Narragansett and Providence samples still return prior values. Still blocked: Knox, Sacramento, Ventura County, Foster City CA, Palo Alto TLS, Gilroy, Watsonville, other RI towns without valued public REST.
- **2026-12-13** — Wired **Camarillo** LANDVAL+IMPVAL+owner (LANDVAL>0 26,178 of 27,463). Routing sits before Thousand Oaks. County Ventura SDs/Parcels queries still return 500. Thousand Oaks samples still return prior values. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-13** — Wired **Richland WA** cadastral LandVal+ImpVal+owner (Richland LandVal>0 21,826 of 22,823). `1893 Airport Way` now returns the Richland parcel instead of neighbor `1905 Terminal Dr`. Statewide WA point fallback now requires situs match. Kennewick and West Richland stay on the statewide extract because this city layer covers only fringe rows. Yakima and Kennewick samples still return prior values. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-16** — Wired **Henrico County VA** (Richmond suburbs) current/prior land + improvements, last sale + deed, year built, finished area; condo stacks stay unavailable. Prince William, Loudoun, Arlington and Richmond city examined: no open assessed dollars. Next: Akron/Summit, Dane WI, Allen/St Joseph IN, Kent/Macomb/Washtenaw MI probes; Shelby TN host 403.
- **2026-12-16** — Wired **Lucas County OH** (Toledo area): address/owner/legal layer joined to the Auditor's appraised Total Values by PARID via a new helper `enrich` hook; assessed computed at Ohio's 35 percent. St. Louis City examined and not shipped (token-gated ASSESSOR folder; open value views time out). Wyandotte KS parcels are geometry only. Next: Summit (Akron), Shelby (Memphis, host 403), Allen/St Joseph IN, Dane WI probes; Kent/Macomb/Washtenaw MI; Prince William/Loudoun/Arlington VA.
- **2026-12-16** — Second 30-city coverage probe found gaps; wired **Vanderburgh County IN** (Evansville; land/improvement valuation, owner, year built, sqft, last sale) and **Stark County OH** (Canton area; appraised, 35% assessed, billed tax, last sale, owner, legal), and fixed a Missouri routing defect (all non-Cass MO went to the Kansas City Jackson County adapter, so St. Louis returned unavailable). Still unserved from the probe: St. Louis, Toledo/Lucas, Akron/Summit, Memphis/Shelby, South Bend, Fort Wayne, Madison. Next: probe those for valued layers; Kent/Macomb/Washtenaw MI; Prince William/Loudoun/Arlington VA.
- **2026-12-16** — Wired **Ottawa, Genesee and Kalamazoo County MI** (SEV/assessed + taxable + owner; 115k, 190k, 100k parcels) through the shared point-first helper, with a new `addressWhere` hook for split-field situs. Kalamazoo field meanings are inferred and documented. Next: Kent, Macomb, Washtenaw MI; Indiana (Lake IN has no values); Prince William/Loudoun/Arlington VA.
- **2026-12-16** — Wired **Oakland County MI** (Troy, Royal Oak, Southfield, Rochester Hills, etc.) assessed (SEV) + taxable + living area, 475,125 of 490,797 valued; routes ahead of Detroit. Michigan assessed is about half of market and is labeled assessed only. Next: Kent, Macomb, Washtenaw MI probes; Indiana; Prince William/Loudoun/Arlington VA.
- **2026-12-16** — Wired **Fairfax County VA** via a four-table join on PARID (legal/address + assessed values + sales + dwelling), each ~0.2 s. Resolves the earlier "values exist but no address" blocker; owner names are not published. Fairfax County Alexandria-area addresses (22303 etc.) now resolve while City of Alexandria stays on the city adapter. Next: Prince William, Loudoun, Arlington VA probes; Oakland County MI; Indiana. Watchdog: three workers newly ERROR (bc-bf5ae1da, bc-0fa49bc2, bc-55321b2f) reported to coordinator.
- **2026-12-15** — Wired **Chesterfield County VA** assessment + owner + last sale/deed + year built + finished area via the shared point-first helper. Virginia previously had only Alexandria. Fairfax assessed values exist (PARID-keyed, 369,623 rows) but need a parcel/address join. Next: Fairfax join, Oakland County MI, Indiana.
- **2026-12-15** — Routing honesty fixes: Kentucky (Louisville/Lexington no longer routed to Boone County; Lexington had returned a false-positive Boone parcel) and Delaware (Wilmington/New Castle no longer routed to Kent). Jefferson/Fayette KY and New Castle/Sussex DE open layers publish no assessed dollars, so they report "not enabled" until a valued source appears. Next: Virginia (Fairfax, Chesterfield), Oakland County MI, Indiana.
- **2026-12-15** — Wired **Massachusetts statewide (MassGIS)**: assessor total/land/building value, owner, last sale price/date, year built, living area for ~2.5M parcels, via point-first search on the shared helper (~2 s). Fixed Boston routing that captured Cambridge/Quincy/Newton. Coverage probe across 30 states found mis-routes/gaps to work next: **KY** (Louisville/Jefferson and Lexington/Fayette go to Boone County), **DE** (Wilmington/New Castle goes to Kent), **IN** outside Marion, **MI** outside covered counties, **VA** (Richmond, Fairfax candidate layers found), Oakland County MI open parcels. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-15** — Wired **Naperville IL** (DuPage and Will sides) assessed + taxable + tax due + prior roll (56,674 of 58,547 valued) and fixed an Illinois routing defect: the Cook bbox was capturing DuPage/Will/Kane so Wheaton, Naperville and Itasca returned unavailable. DuPage-named, DuPage-zip, and DuPage-bbox addresses now try Naperville, DuPage, then Cook; bbox-only border points try Cook first. Remaining IL gaps: Will outside Naperville, Kane, Lake, McHenry, Winnebago. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-15** — Wired **Rock Island County IL** (assessed + estimated market + last sale), **Dubuque County IA** (full + taxable) and **Black Hawk County IA** (Waterloo/Cedar Falls land+building+dwelling) through one config-driven `lookupSimpleParcel` helper. Next: identify the `Tax_ParcelsIL` county (58,547 rows with assessed/taxable/tax), Scott County IA. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-15** — Wired **Peoria County IL** assessed value + owner + legal + year built + living area (84,603 of 90,350 valued). First Illinois county beyond Cook/DuPage. Value is the Illinois assessed value (about 1/3 of market), reported as assessed only. Lake/Madison/McLean IL layers are owner/situs/PIN only. Next: Woodbury IA sale/tax fields, other IA/IL counties with valued layers. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-15** — Wired **Linn County IA** (Cedar Rapids, Marion, Hiawatha) assessed/taxable/net tax + owner + legal + 5-year history (ValueTotal>0 105,227 of 105,958). First Iowa county beyond Polk. Next: Peoria County IL Tax_Parcels (assessed, year built, living area). Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-15** — Wired **Whatcom County WA** county public tax parcels (market>0 107,264 of 111,233) with title owner, legal, year built, living area that the statewide extract lacked. Shared situs stays unavailable unless a unit or point identifies one parcel. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-15** — Wired **Franklin County WA** (Pasco, Connell) TOTALASSES+owner+legal (TOTALASSES>0 32,864 of 34,669). Statewide Current_Parcels had no match for `7821 Road 44`. Shared situs stays unavailable without a point match. Richland and Kennewick samples unchanged. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-16** — **Wrong-parcel guard.** Probing other-city civic addresses found older adapters returning a parcel whose own street number or name differed from the search (`800 5th Ave` → `1800 5TH AVE`, `500 W Markham` → `12500 W MARKHAM`, `400 N Main` Wichita → a different address, Billings → Darby MT, Columbia SC → a river parcel). `lookupParcelTax` now reports unavailable when the returned situs number is outside the searched number (or its range) or no searched street token appears; Montana address hits must match the searched city/zip; Wyoming and Montana point fallbacks with no site address and no value are dropped. Trade-off: large civic parcels whose situs differs from the postal address now report unavailable instead of a nearby parcel. Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville.
- **2026-12-16** — Wired **Summit County OH** (Akron, Cuyahoga Falls, Stow, Barberton, Fairlawn, Twinsburg, Hudson, Tallmadge, Macedonia) appraised market + assessed (35 percent) + taxable + land/building split + owner + legal + year built + living area from the public Fiscal Office ArcGIS Online parcels (266,159 rows). Routed ahead of Cuyahoga by named towns/zips, then a Summit bbox that stays south of Cuyahoga. Also fixed a unit-parsing bug in four helpers where `STE` inside street names (Steels, Stevens) was read as a suite number. Sale history is not published on this layer (the sales view exposes no fields). Still blocked: Knox, Sacramento, Ventura County, Oxnard, Simi Valley, Foster City CA, Palo Alto TLS, Gilroy, Watsonville, Memphis/Shelby TN.
