/* Old addresses of the previous (ASP) site, for example
     /Default.aspx?cityFa=تورنتو،کانادا&morecode=azan&cityEn=Toronto,Canada
   are sent with a 301 to the page of the same city. If the city is not found, to the home page.
   The lookup table (en/old-url-map.json) is written by tools/build-pages.js. */
const ORIGIN = 'https://www.azangoo.com';   /* always https and www, in one step */
let MAP = null;

const normEn = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const normFa = (x) => String(x || '').replace(/[\u064a\u0649]/g, '\u06cc').replace(/\u0643/g, '\u06a9').replace(/[\u064b-\u065f\u200c\u200d\s,\u060c\u061b.\-()]/g, '');
const EN_COUNTRY = { usa: 'unitedstates', us: 'unitedstates', america: 'unitedstates', uk: 'unitedkingdom', england: 'unitedkingdom', gb: 'unitedkingdom', uae: 'unitedarabemirates', holland: 'netherlands', ksa: 'saudiarabia' };

async function loadMap(context) {
  if (MAP) return MAP;
  const r = await context.env.ASSETS.fetch(new URL('/en/old-url-map.json', context.request.url));
  if (!r.ok) return null;
  MAP = await r.json();
  return MAP;
}

/* of several cities with the same name: the one whose country matches; otherwise the biggest (the table is sorted by population) */
function pick(map, idxs, countryEn, countryFa) {
  if (!idxs || !idxs.length) return null;
  const ce = EN_COUNTRY[countryEn] || countryEn;
  for (const i of idxs) {
    const c = map.C[i];
    if ((ce && (normEn(c[0]) === ce || c[4] === ce)) || (countryFa && c[3] === countryFa)) return c;
  }
  /* the old address names a country but no city of that name exists there: the caller sends to the country list instead */
  return (ce || countryFa) ? null : map.C[idxs[0]];
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const home = (code) => Response.redirect(ORIGIN + '/', code || 301);
  const cityEnRaw = url.searchParams.get('cityEn') || '';
  const cityFaRaw = url.searchParams.get('cityFa') || '';
  if (!cityEnRaw && !cityFaRaw) return home();
  const map = await loadMap(context);
  if (!map) return home(302);

  /* "Toronto,Canada" → city + country (the country is the part after the last comma) */
  const enParts = cityEnRaw.split(/[,،]/);
  const faParts = cityFaRaw.split(/[,،]/);
  const cityEn = normEn(enParts[0]);
  const countryEn = normEn(enParts.length > 1 ? enParts[enParts.length - 1] : '');
  const cityFa = normFa(faParts[0]);
  const countryFa = normFa(faParts.length > 1 ? faParts[faParts.length - 1] : '');

  const hit = pick(map, map.F[cityFa], countryEn, countryFa) || pick(map, map.E[cityEn], countryEn, countryFa);
  if (!hit) {
    /* city not published: the list of its country if there is one, otherwise the home page */
    const ce = EN_COUNTRY[countryEn] || countryEn;
    const k = map.C.find(c => (ce && (normEn(c[0]) === ce || c[4] === ce)) || (countryFa && c[3] === countryFa));
    const l = cityFaRaw ? 'fa' : 'en';
    return k ? Response.redirect(`${ORIGIN}/${l}/prayer-times/${k[0]}/`, 301) : home();
  }
  const langs = hit[2].split(',');
  const lang = (cityFaRaw && langs.includes('fa')) ? 'fa' : (langs.includes('en') ? 'en' : langs[0]);
  return Response.redirect(`${ORIGIN}/${lang}/prayer-times/${hit[0]}/${hit[1]}/`, 301);
}
