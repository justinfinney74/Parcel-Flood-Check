/** CMPDD and a few county hosts present incomplete TLS chains; allow opt-in insecure GET. */
export async function fetchArcGisJson<T>(
  url: string,
  opts?: { insecureTls?: boolean },
): Promise<T> {
  if (opts?.insecureTls) {
    const https = await import("node:https");
    return new Promise<T>((resolve, reject) => {
      const req = https.get(
        url,
        { rejectUnauthorized: false, headers: { Accept: "application/json" } },
        (res) => {
          const chunks: Buffer[] = [];
          res.on("data", (c) => chunks.push(c as Buffer));
          res.on("end", () => {
            try {
              resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")) as T);
            } catch (e) {
              reject(e);
            }
          });
        },
      );
      req.on("error", reject);
    });
  }
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function queryArcGisPoint<T extends Record<string, unknown>>(
  url: string,
  lat: number,
  lng: number,
  opts?: { insecureTls?: boolean },
): Promise<T | null> {
  // Some state-plane layers miss exact 4326 point intersects; retry with a small buffer.
  const attempts: Array<Record<string, string>> = [
    {},
    { distance: "250", units: "esriSRUnit_Meter" },
    { distance: "2000", units: "esriSRUnit_Meter" },
  ];

  for (const extra of attempts) {
    const endpoint = new URL(url);
    endpoint.searchParams.set("geometry", `${lng},${lat}`);
    endpoint.searchParams.set("geometryType", "esriGeometryPoint");
    endpoint.searchParams.set("inSR", "4326");
    endpoint.searchParams.set("spatialRel", "esriSpatialRelIntersects");
    endpoint.searchParams.set("outFields", "*");
    endpoint.searchParams.set("returnGeometry", "false");
    endpoint.searchParams.set("resultRecordCount", "1");
    endpoint.searchParams.set("f", "json");
    for (const [k, v] of Object.entries(extra)) {
      endpoint.searchParams.set(k, v);
    }

    try {
      const json = await fetchArcGisJson<{
        error?: { message?: string };
        features?: Array<{ attributes: T }>;
      }>(endpoint.toString(), opts);
      if (json.error?.message) {
        if (Object.keys(extra).length > 0) continue;
        throw new Error(json.error.message);
      }
      const attrs = json.features?.[0]?.attributes;
      // Florida Health / FDOR extracts often return a blank ROW polygon on
      // street-center points (OWN_NAME/PHY_ADDR1 spaces, JV 0). Skip those so
      // the envelope fallback can recover a valued neighbor or situs match.
      if (attrs && !isBlankArcGisPlaceholder(attrs)) return attrs;
    } catch (e) {
      if (Object.keys(extra).length > 0) continue;
      throw e;
    }
  }

  // Envelope fallback — Florida Health MapServers and some AGO extracts miss point
  // hits on street-center geocodes but return parcels for a tight envelope.
  for (const delta of [0.0004, 0.0008, 0.0015]) {
    for (const withJvOrder of [true, false]) {
      const endpoint = new URL(url);
      endpoint.searchParams.set(
        "geometry",
        `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`,
      );
      endpoint.searchParams.set("geometryType", "esriGeometryEnvelope");
      endpoint.searchParams.set("inSR", "4326");
      endpoint.searchParams.set("spatialRel", "esriSpatialRelIntersects");
      endpoint.searchParams.set("outFields", "*");
      endpoint.searchParams.set("returnGeometry", "false");
      endpoint.searchParams.set("resultRecordCount", "5");
      if (withJvOrder) endpoint.searchParams.set("orderByFields", "JV DESC");
      endpoint.searchParams.set("f", "json");
      try {
        const json = await fetchArcGisJson<{
          error?: { message?: string };
          features?: Array<{ attributes: T }>;
        }>(endpoint.toString(), opts);
        if (json.error?.message) continue;
        const feats = (json.features ?? []).filter((f) => {
          const phy = f.attributes.PHY_ADDR1 ?? f.attributes.SITUS ?? f.attributes.ADDRESS;
          const own = f.attributes.OWN_NAME ?? f.attributes.OWNER_NAME ?? f.attributes.NAME;
          const jv = f.attributes.JV;
          const hasPhy = phy != null && String(phy).trim().length > 1;
          const hasOwn = own != null && String(own).trim().length > 1;
          const hasJv = typeof jv === "number" ? jv > 0 : Number(jv) > 0;
          // Skip blank ROW / placeholder polygons that street-center envelopes often hit.
          return hasPhy || hasOwn || hasJv;
        });
        if (feats.length === 0) continue;
        const valued = feats.find((f) => {
          const jv = f.attributes.JV;
          return typeof jv === "number" ? jv > 0 : Number(jv) > 0;
        });
        return (valued ?? feats[0]).attributes;
      } catch {
        continue;
      }
    }
  }

  return null;
}

/** True when a spatial hit is an empty FDOR/Health placeholder rather than a parcel. */
function isBlankArcGisPlaceholder(attrs: Record<string, unknown>): boolean {
  const identityKeys = [
    "PHY_ADDR1",
    "SITUS",
    "ADDRESS",
    "OWN_NAME",
    "OWNER_NAME",
    "NAME",
    "JV",
  ];
  const hasIdentityKey = identityKeys.some((k) =>
    Object.prototype.hasOwnProperty.call(attrs, k),
  );
  if (!hasIdentityKey) return false;
  const phy = attrs.PHY_ADDR1 ?? attrs.SITUS ?? attrs.ADDRESS;
  const own = attrs.OWN_NAME ?? attrs.OWNER_NAME ?? attrs.NAME;
  const jv = attrs.JV;
  const hasPhy = phy != null && String(phy).trim().length > 1;
  const hasOwn = own != null && String(own).trim().length > 1;
  const hasJv = typeof jv === "number" ? jv > 0 : Number(jv) > 0;
  return !(hasPhy || hasOwn || hasJv);
}

export function readAttr(
  attrs: Record<string, unknown> | null | undefined,
  field: string | undefined,
): string | number | null {
  if (!attrs || !field) return null;
  const v = attrs[field];
  if (v == null || v === "") return null;
  if (typeof v === "string" || typeof v === "number") return v;
  return String(v);
}
