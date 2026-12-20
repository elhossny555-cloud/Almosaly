const R = Math.PI / 180;
const sin = x => Math.sin(x * R), cos = x => Math.cos(x * R), tan = x => Math.tan(x * R);
const asin = x => Math.asin(x) / R, acos = x => Math.acos(x) / R, atan = x => Math.atan(x) / R;

export const METHODS = {
  eg: { label: 'الهيئة المصرية', f: 19.5, i: 17.5 },
  mwl: { label: 'رابطة العالم الإسلامي', f: 18, i: 17 },
  uq: { label: 'أم القرى', f: 18.5, im: 90 },
  kh: { label: 'كراتشي', f: 18, i: 18 },
};

// يرجع Date لكل صلاة في اليوم (y, mo من 0..11, d)
export function times(y, mo, d, lat, lng, tz, method = 'eg') {
  const jd = Date.UTC(y, mo, d, 12) / 864e5 + 2440587.5 - tz / 24, D = jd - 2451545;
  const g = (357.529 + 0.98560028 * D) % 360, q = (280.459 + 0.98564736 * D) % 360;
  const L = (q + 1.915 * sin(g) + 0.02 * sin(2 * g)) % 360, e = 23.439 - 3.6e-7 * D;
  let ra = Math.atan2(cos(e) * sin(L), cos(L)) / R / 15; ra = ((ra % 24) + 24) % 24;
  const eqt = q / 15 - ra, decl = asin(sin(e) * sin(L));
  const noon = 12 + tz - lng / 15 - eqt;
  const T = a => acos((-sin(a) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl))) / 15;
  const ASR = acos((sin(atan(1 / (1 + tan(Math.abs(lat - decl))))) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl))) / 15;
  const m = METHODS[method], mag = noon + T(0.833);
  const h = {
    fajr: noon - T(m.f), sunrise: noon - T(0.833), dhuhr: noon + 0.0167,
    asr: noon + ASR, maghrib: mag, isha: m.im ? mag + m.im / 60 : noon + T(m.i),
  };
  const base = Date.UTC(y, mo, d) - tz * 36e5, out = {};
  for (const k in h) out[k] = new Date(base + h[k] * 36e5);
  return out;
}

// اتجاه القبلة: الزاوية من الشمال الحقيقي (0..360) نحو الكعبة
export function qibla(lat, lng) {
  const f1 = lat * R, f2 = 21.4225 * R, dl = (39.8262 - lng) * R;
  return (Math.atan2(Math.sin(dl), Math.cos(f1) * Math.tan(f2) - Math.sin(f1) * Math.cos(dl)) / R + 360) % 360;
}
