// Looks up a yard from its address: the lot outline from public county records and the newest
// public domain aerial photo of it. The leading underscore keeps Vercel from serving this file.

const ARCGIS = "https://services.arcgis.com/UHg8l1wC48WQyDSO/arcgis/rest/services";
const PHOTOS = "https://planetarycomputer.microsoft.com/api";

/** The lot outlines we search. Text fields are padded with spaces in some of them. */
const COUNTIES = [
  {
    towns: ["EL DORADO HILLS", "CAMERON PARK", "SHINGLE SPRINGS", "RESCUE", "PLACERVILLE"],
    url: `${ARCGIS}/Parcels/FeatureServer/1/query`,
    // Every street the crew can reach. The rest of the county runs to Lake Tahoe.
    box: "-121.16,38.58,-120.86,38.80",
    where: (number, name) => `ADDR_STR_NBR = ${number} AND ADDR_STR_NAME LIKE '${name}%'`,
    fields: "PRCL_ADDR",
    street: (row) => row.PRCL_ADDR,
  },
  {
    towns: ["FOLSOM", "SACRAMENTO", "ORANGEVALE", "FAIR OAKS", "CITRUS HEIGHTS", "RANCHO CORDOVA", "CARMICHAEL"],
    url: "https://services1.arcgis.com/5NARefyPVtAeuJPU/arcgis/rest/services/Parcels/FeatureServer/0/query",
    where: (number, name) => `STREET_NBR = '${number}' AND STREET_NAM LIKE '${name}%'`,
    fields: "STREET_NBR,STREET_NAM,CITY,ZIP",
    street: (row) => `${row.STREET_NBR} ${row.STREET_NAM}`,
    place: (row) => `${row.CITY} ${row.ZIP}`,
  },
  {
    towns: ["GRANITE BAY", "ROSEVILLE", "ROCKLIN", "LOOMIS", "LINCOLN"],
    url: "https://services9.arcgis.com/NENkjkswKTzMfG3A/arcgis/rest/services/County_Parcels_-_Public_View/FeatureServer/0/query",
    where: (number, name) => `FormattedSitus1 LIKE '${number} ${name}%'`,
    fields: "FormattedSitus1,FormattedSitus2",
    street: (row) => row.FormattedSitus1,
    place: (row) => row.FormattedSitus2,
  },
];
const TOWNS = COUNTIES.flatMap((county) => county.towns);

const STREET_TYPES = {
  AVENUE: "AVE", AV: "AVE", BOULEVARD: "BLVD", BL: "BLVD", BVLD: "BLVD", BLV: "BLVD", CIRCLE: "CIR", CR: "CIR", COURT: "CT",
  DRIVE: "DR", HIGHWAY: "HWY", LANE: "LN", LOOP: "LOOP", LP: "LOOP", PARKWAY: "PKWY", PKY: "PKWY",
  PLACE: "PL", STR: "ST", PLAZA: "PLZ", POINT: "PT", ROAD: "RD", RUN: "RUN", SQUARE: "SQ", STREET: "ST",
  TERRACE: "TER", TERR: "TER", TRAIL: "TRL", TR: "TRL", WAY: "WAY", WY: "WAY",
};
const TYPES = new Set(Object.values(STREET_TYPES));

/** "12 Sample Wy." becomes { number: 12, name: "SAMPLE", type: "WAY" }. */
function readStreet(text) {
  const words = String(text ?? "")
    .toUpperCase()
    .replace(/['.]/g, "")
    .replace(/[^A-Z0-9 ]+/g, " ")
    .trim()
    .split(/\s+/);
  const number = Number(words.shift());
  if (!Number.isInteger(number) || number < 1 || number > 99999 || !words[0]) return null;
  const last = STREET_TYPES[words.at(-1)] ?? words.at(-1);
  const type = words.length > 1 && TYPES.has(last) ? last : "";
  return { number, name: (type ? words.slice(0, -1) : words).join(" "), type };
}

function readAddress(text) {
  const clean = String(text ?? "")
    .slice(0, 200)
    .toUpperCase()
    .replace(/^\s*(\d+)\s*,/, "$1 ")
    .replace(/\bEDH\b/g, "EL DORADO HILLS")
    .replace(/\b(?:APT|UNIT|SUITE|STE)\b\.?\s*\w+|#\s*\w+/g, " ");
  const zip = clean.match(/\b(9\d{4})(?:-\d{4})?\s*(?:,?\s*USA)?\s*$/)?.[1] ?? "";
  let rest = clean
    .replace(/,?\s*USA\s*$/, "")
    .replace(/\b9\d{4}(?:-\d{4})?\s*$/, "")
    .replace(/[,\s]+(?:CA|CALIFORNIA)[,\s]*$/, "")
    .replace(/[,\s]+$/, "");
  const town = TOWNS.find((name) => rest.endsWith(name) && /[,\s]/.test(rest.at(-name.length - 1) ?? ""));
  if (town) rest = rest.slice(0, -town.length);
  const street = readStreet(rest.split(",")[0]);
  return street && { ...street, town: town ?? "", zip };
}

async function getJson(url, options) {
  const response = await fetch(url, { signal: AbortSignal.timeout(9000), ...options });
  if (!response.ok) throw new Error(`${new URL(url).host} answered ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(`${new URL(url).host} refused the search`);
  return data;
}

async function searchCounty(county, { number, name, type }) {
  const query = new URLSearchParams({
    f: "geojson",
    where: county.where(number, name),
    outFields: county.fields,
    outSR: "4326",
    resultRecordCount: "25",
  });
  if (county.box) {
    query.set("geometry", county.box);
    query.set("geometryType", "esriGeometryEnvelope");
    query.set("inSR", "4326");
    query.set("spatialRel", "esriSpatialRelIntersects");
  }
  // In the body, so the address stays out of web addresses and the logs that keep them.
  const { features = [] } = await getJson(county.url, { method: "POST", body: query });
  return features.flatMap(({ geometry, properties }) => {
    const street = readStreet(county.street(properties));
    if (!geometry || street?.number !== number || street.name !== name) return [];
    return [{ geometry, type: street.type, sameType: street.type === type, place: county.place?.(properties) ?? "" }];
  });
}

const FEET_PER_DEGREE = 364567;

/** Square feet inside a ring of [longitude, latitude] points. */
function ringArea(ring) {
  const [x0, y0] = ring[0];
  const twice = ring.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = ring[(i + 1) % ring.length];
    return sum + (x - x0) * (nextY - y0) - (nextX - x0) * (y - y0);
  }, 0);
  return (Math.abs(twice) / 2) * FEET_PER_DEGREE ** 2 * Math.cos((y0 * Math.PI) / 180);
}

/** The outline of the one lot at this address, or null when there is none or it could be several. */
async function findLot(address) {
  const nearby = COUNTIES.filter((county) => county.towns.includes(address.town));
  const searches = await Promise.allSettled(
    (nearby.length ? nearby : COUNTIES).map((county) => searchCounty(county, address)),
  );
  let lots = searches.flatMap((search) => (search.status === "fulfilled" ? search.value : []));
  if (!lots.length && searches.some((search) => search.status === "rejected")) {
    throw searches.find((search) => search.status === "rejected").reason;
  }
  const narrow = (test) => {
    const kept = lots.filter(test);
    if (kept.length) lots = kept;
  };
  if (address.type) lots = lots.filter((lot) => lot.sameType || !lot.type);
  if (address.zip) narrow((lot) => lot.place.includes(address.zip));
  if (address.town) narrow((lot) => lot.place.toUpperCase().includes(address.town));
  const rings = lots.map(({ geometry }) =>
    (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates)
      .map((polygon) => polygon[0])
      .sort((a, b) => ringArea(b) - ringArea(a))[0],
  );
  const different = new Map(rings.map((ring) => [JSON.stringify(ring[0]) + ring.length, ring]));
  return different.size === 1 ? [...different.values()][0] : null;
}

/** A 4 by 3 frame around the lot, wide enough that people recognize the street. */
function frame(ring) {
  const xs = ring.map(([x]) => x);
  const ys = ring.map(([, y]) => y);
  const middle = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const shrink = Math.cos((middle[1] * Math.PI) / 180);
  const wide = (Math.max(...xs) - Math.min(...xs)) * shrink;
  const tall = Math.max(...ys) - Math.min(...ys);
  const width = Math.max(wide * 1.4, tall * 1.4 * (4 / 3), 250 / FEET_PER_DEGREE);
  const [halfX, halfY] = [width / shrink / 2, (width * 0.75) / 2];
  return [middle[0] - halfX, middle[1] - halfY, middle[0] + halfX, middle[1] + halfY];
}

async function newestPhoto(box) {
  const center = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  const { features } = await getJson(`${PHOTOS}/stac/v1/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      collections: ["naip"],
      intersects: { type: "Point", coordinates: center },
      sortby: [{ field: "datetime", direction: "desc" }],
      limit: 4,
    }),
  });
  if (!features?.length) throw new Error("No aerial photo here");
  const covers = ({ bbox: b }) => b[0] <= box[0] && b[1] <= box[1] && b[2] >= box[2] && b[3] >= box[3];
  const year = features[0].properties.datetime.slice(0, 4);
  return features.find((item) => item.properties.datetime.startsWith(year) && covers(item)) ?? features[0];
}

async function photoOf(item, box) {
  const response = await fetch(
    `${PHOTOS}/data/v1/item/bbox/${box.map((n) => n.toFixed(6)).join(",")}/960x720.jpg?` +
      `collection=naip&item=${encodeURIComponent(item.id)}&assets=image&asset_bidx=image%7C1,2,3&resampling=cubic&reproject=cubic`,
    { signal: AbortSignal.timeout(9000) },
  );
  if (!response.ok) throw new Error(`Photo answered ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  return `data:image/jpeg;base64,${bytes.toString("base64")}`;
}

/** The share of the lot covered by living plants, which reflect far more infrared than red light. */
async function greenShare(item, ring) {
  const query = new URLSearchParams({
    collection: "naip",
    item: item.id,
    assets: "image",
    expression: "(image_b4-image_b1)/(image_b4+image_b1)>0.12",
    max_size: "512",
  });
  const data = await getJson(`${PHOTOS}/data/v1/item/statistics?${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "Feature",
      properties: {},
      geometry: { type: "Polygon", coordinates: [ring] },
    }),
  });
  const mean = Object.values(data.properties?.statistics ?? {})[0]?.mean;
  return mean >= 0 && mean <= 1 ? mean : null;
}

/** Null when the address can't be matched to one lot. Throws when a source is down. */
async function lookUpYard(text) {
  const address = readAddress(text);
  if (!address) return null;
  const ring = await findLot(address);
  if (!ring) return null;
  const lot = ringArea(ring);
  const box = frame(ring);
  const item = await newestPhoto(box);
  const [photo, green] = await Promise.all([
    photoOf(item, box),
    greenShare(item, ring).catch((err) => {
      console.error("[yard] green area failed:", err.message);
      return null;
    }),
  ]);
  return {
    photo,
    outline: ring.map(([x, y]) => [
      Number((((x - box[0]) / (box[2] - box[0])) * 100).toFixed(2)),
      Number((((box[3] - y) / (box[3] - box[1])) * 75).toFixed(2)),
    ]),
    lotSqFt: Math.round(lot / 100) * 100,
    greenSqFt: green === null ? null : Math.round((lot * green) / 100) * 100,
  };
}

module.exports = { lookUpYard, readAddress };
