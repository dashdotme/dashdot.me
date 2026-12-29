// Requests per page over the last 30 days, from Cloudflare's zone analytics:
//   { "/flow-state/": 120, ... }
// Used to rank the links at the bottom of the home page. Nothing is added to
// the pages themselves.
//
// Needs two build variables:
//   ANALYTICS_TOKEN    API token that can only read analytics
//   ANALYTICS_ZONE_ID  zone ID for dashdot.me
// Without them, or if Cloudflare can't be reached, this is {} and the build
// carries on.
const API = "https://api.cloudflare.com/client/v4/graphql";
const DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

async function query(token, zone, body) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: `{ viewer { zones(filter: { zoneTag: ${JSON.stringify(zone)} }) { ${body} } } }` }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Cloudflare answered ${res.status}`);
  const { data, errors } = await res.json();
  if (errors?.length) throw new Error(errors[0].message);
  const found = data?.viewer?.zones?.[0];
  if (!found) throw new Error("zone not found");
  return found;
}

async function fetchViews(token, zone) {
  // each plan limits how far back, and how wide, one query can look
  const { settings } = await query(token, zone, "settings { httpRequestsAdaptiveGroups { maxDuration notOlderThan } }");
  const { maxDuration, notOlderThan } = settings.httpRequestsAdaptiveGroups;
  const width = Math.max(Math.min(maxDuration * 1000, DAYS * DAY), DAY / 2);
  const end = Date.now();
  // stay a minute inside the limit, so the oldest query isn't refused
  const start = end - Math.min(DAYS * DAY, notOlderThan * 1000 - 60000);

  const windows = [];
  for (let to = end; to > start; to -= width) windows.push([Math.max(start, to - width), to]);

  const views = {};
  for (let i = 0; i < windows.length; i += 5) {
    const zones = await Promise.all(windows.slice(i, i + 5).map(([from, to]) => query(token, zone, `
      httpRequestsAdaptiveGroups(
        filter: { datetime_geq: "${new Date(from).toISOString()}", datetime_lt: "${new Date(to).toISOString()}", requestSource: "eyeball" }
        limit: 1000
        orderBy: [count_DESC]
      ) { count dimensions { clientRequestPath } }`)));
    for (const { httpRequestsAdaptiveGroups: rows } of zones) {
      for (const { count, dimensions } of rows) {
        const path = dimensions.clientRequestPath;
        views[path] = (views[path] || 0) + count;
      }
    }
  }
  return views;
}

let cached;

export default function () {
  const { ANALYTICS_TOKEN: token, ANALYTICS_ZONE_ID: zone } = process.env;
  if (!token || !zone) return {};
  // one fetch per run, so --serve doesn't ask again on every save
  cached ||= fetchViews(token, zone).catch((error) => {
    console.warn(`[views] ${error.message}; ordering by date instead.`);
    return {};
  });
  return cached;
}
