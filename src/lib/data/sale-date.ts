/**
 * Normalize county sale/deed date strings to ISO `YYYY-MM-DD` (or `YYYY-MM` when
 * only the month is known). Public GIS layers publish dates as Oracle-style
 * `01-DEC-84`, `12/1/1984`, epoch milliseconds, `19841201`, or full ISO timestamps.
 * Unparseable input returns null so callers never show a malformed label.
 */

const MONTHS: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  SEPT: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
  JANUARY: 1,
  FEBRUARY: 2,
  MARCH: 3,
  APRIL: 4,
  JUNE: 6,
  JULY: 7,
  AUGUST: 8,
  SEPTEMBER: 9,
  OCTOBER: 10,
  NOVEMBER: 11,
  DECEMBER: 12,
};

const MIN_YEAR = 1900;

function maxYear(): number {
  return new Date().getUTCFullYear() + 1;
}

/**
 * Two-digit years (Oracle DD-MON-YY): a deed cannot be dated in the future, so
 * take 20yy unless that is past next year, otherwise 19yy (84 → 1984, 05 → 2005).
 */
function expandYear(y: number, digits: number): number {
  if (digits >= 4) return y;
  return 2000 + y > maxYear() ? 1900 + y : 2000 + y;
}

function iso(y: number, m: number, d: number | null): string | null {
  if (!Number.isFinite(y) || y < MIN_YEAR || y > maxYear()) return null;
  if (!Number.isFinite(m) || m < 1 || m > 12) return null;
  const mm = String(m).padStart(2, "0");
  if (d == null) return `${y}-${mm}`;
  if (!Number.isFinite(d) || d < 1) return null;
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (d > dim) return null;
  return `${y}-${mm}-${String(d).padStart(2, "0")}`;
}

export function normalizeSaleDate(raw: unknown): string | null {
  if (raw == null) return null;

  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw <= 0) return null;
    // Esri epoch milliseconds; tolerate epoch seconds.
    const ms = raw > 1e11 ? raw : raw * 1000;
    const dt = new Date(ms);
    return iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) return null;
    return iso(raw.getUTCFullYear(), raw.getUTCMonth() + 1, raw.getUTCDate());
  }

  const s = String(raw).trim();
  if (!s || /^(null|n\/a|none|0|0000-00-00)$/i.test(s)) return null;

  // Year only (some CAMA extracts publish just the sale year)
  if (/^\d{4}$/.test(s)) {
    const y = +s;
    return y >= MIN_YEAR && y <= maxYear() ? s : null;
  }

  // Already ISO date or timestamp: 1984-12-01, 1984-12-01T00:00:00Z, 1984-12-01 00:00:00
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/);
  if (m) return iso(+m[1], +m[2], +m[3]);

  // ISO year-month only: 1984-12
  m = s.match(/^(\d{4})-(\d{1,2})$/);
  if (m) return iso(+m[1], +m[2], null);

  // Oracle style: 01-DEC-84, 1-Dec-1984, 01 DEC 1984, 01/DEC/84
  m = s.match(/^(\d{1,2})[-\s/.]([A-Za-z]{3,9})\.?[-\s/.,]*(\d{2}|\d{4})$/);
  if (m) {
    const mon = MONTHS[m[2].toUpperCase()];
    if (mon) return iso(expandYear(+m[3], m[3].length), mon, +m[1]);
  }

  // Month name first: Dec 1, 1984 / December 01 1984
  m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{2}|\d{4})$/);
  if (m) {
    const mon = MONTHS[m[1].toUpperCase()];
    if (mon) return iso(expandYear(+m[3], m[3].length), mon, +m[2]);
  }

  // Month-year: DEC-84, Dec 1984
  m = s.match(/^([A-Za-z]{3,9})\.?[-\s/](\d{2}|\d{4})$/);
  if (m) {
    const mon = MONTHS[m[1].toUpperCase()];
    if (mon) return iso(expandYear(+m[2], m[2].length), mon, null);
  }

  // US numeric: 12/1/1984, 12-01-84, 12.1.1984 (month first, as county GIS publish)
  m = s.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2}|\d{4})(?:[T\s].*)?$/);
  if (m) {
    const a = +m[1];
    const b = +m[2];
    const y = expandYear(+m[3], m[3].length);
    // Month-first; swap only when the first field cannot be a month.
    return a <= 12 ? iso(y, a, b) : iso(y, b, a);
  }

  // Year first with slashes: 1984/12/01
  m = s.match(/^(\d{4})[/.](\d{1,2})[/.](\d{1,2})$/);
  if (m) return iso(+m[1], +m[2], +m[3]);

  // Compact: 19841201
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return iso(+m[1], +m[2], +m[3]);

  // Numeric string epoch (ms or s)
  if (/^\d{9,13}$/.test(s)) return normalizeSaleDate(Number(s));

  // Anything else already starting with a plausible ISO date after trimming noise
  m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return iso(+m[1], +m[2], +m[3]);

  return null;
}
