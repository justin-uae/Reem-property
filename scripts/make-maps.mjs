// Draws one directions map per journey in the content file.
// Run after changing journeys: node scripts/make-maps.mjs reem-island
// Map data: OpenStreetMap via OpenFreeMap. Routes: OSRM. Keep the credit shown on the map.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";

const site = process.argv[2] ?? "reem-island";
const content = JSON.parse(readFileSync(`content/${site}.json`, "utf8"));
mkdirSync("public/images/maps", { recursive: true });

const W = 1200;
const H = 800;
const T = 512;
// Room kept clear around the route.
const PAD = { x: 190, top: 170, bottom: 150 };

const project = ([lon, lat], z) => {
  const s = T * 2 ** z;
  const r = (lat * Math.PI) / 180;
  return [((lon + 180) / 360) * s, ((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * s];
};

const tiles = (await (await fetch("https://tiles.openfreemap.org/planet")).json()).tiles[0];
const cache = new Map();
async function tile(z, x, y) {
  const url = tiles.replace("{z}", z).replace("{x}", x).replace("{y}", y);
  if (!cache.has(url)) {
    const r = await fetch(url);
    cache.set(url, r.ok ? new VectorTile(new PbfReader(new Uint8Array(await r.arrayBuffer()))) : null);
  }
  return cache.get(url);
}

/** Drops points closer than a pixel, which the eye cannot see. */
const thin = (points, min) => {
  const out = [points[0]];
  for (const p of points.slice(1, -1)) {
    const q = out.at(-1);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= min) out.push(p);
  }
  out.push(points.at(-1));
  return out;
};
const d = (points, close) => {
  let s = "";
  let px;
  let py;
  points.forEach(([x, y], i) => {
    const X = Math.round(x * 2) / 2;
    const Y = Math.round(y * 2) / 2;
    s += i === 0 ? `M${X} ${Y}` : `l${X - px} ${Y - py}`;
    [px, py] = [X, Y];
  });
  return s + (close ? "z" : "");
};
const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

for (const [n, journey] of content.transport.journeys.entries()) {
  const [a, b] = [journey.fromPoint, journey.toPoint].map(([lat, lon]) => `${lon},${lat}`);
  const answer = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${a};${b}?overview=full&geometries=geojson`)).json();
  if (answer.code !== "Ok") throw new Error(`No route for ${journey.from} to ${journey.to}: ${answer.code}`);
  const line = answer.routes[0].geometry.coordinates;

  const unit = line.map((c) => project(c, 0));
  const xs = unit.map((p) => p[0]);
  const ys = unit.map((p) => p[1]);
  const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  const fit = Math.min((W - PAD.x * 2) / (box.x1 - box.x0), (H - PAD.top - PAD.bottom) / (box.y1 - box.y0));
  const zoom = Math.min(Math.log2(fit), 14.6);
  const z = Math.min(14, Math.max(0, Math.round(zoom)));
  const k = 2 ** (zoom - z);
  const s = 2 ** zoom;
  const ox = ((box.x0 + box.x1) / 2) * s - W / 2;
  const oy = ((box.y0 + box.y1) / 2) * s - (PAD.top + (H - PAD.top - PAD.bottom) / 2);
  const size = T * k;

  const water = [];
  const green = [];
  const roads = { minor: [], main: [], highway: [] };
  const labels = [];
  for (let x = Math.floor(ox / size); x * size < ox + W; x++)
    for (let y = Math.floor(oy / size); y * size < oy + H; y++) {
      const t = await tile(z, x, y);
      if (!t) continue;
      const each = (layer, visit) => {
        const l = t.layers[layer];
        for (let i = 0; l && i < l.length; i++) {
          const f = l.feature(i);
          visit(
            f,
            f.loadGeometry().map((ring) => ring.map((p) => [x * size - ox + (p.x / f.extent) * size, y * size - oy + (p.y / f.extent) * size])),
          );
        }
      };
      const inside = (r) => r.some(([px, py]) => px > -40 && px < W + 40 && py > -40 && py < H + 40);
      const lake = [];
      each("water", (_, rings) => lake.push(rings.map((r) => d(thin(r, 1.5), true)).join("")));
      if (lake.length) water.push(`<path d="${lake.join("")}"/>`);
      const park = (f, rings) => {
        if (["park", "grass", "wood", "wetland", "golf_course", "nature_reserve", "national_park"].includes(f.properties.class))
          green.push(`<path d="${rings.filter(inside).map((r) => d(thin(r, 2.5), true)).join("")}"/>`);
      };
      each("landcover", park);
      each("park", park);
      each("transportation", (f, rings) => {
        const c = f.properties.class;
        const kind = ["motorway", "trunk"].includes(c) ? "highway" : ["primary", "secondary"].includes(c) ? "main" : ["tertiary", "minor"].includes(c) && zoom > 13.3 ? "minor" : null;
        if (kind) roads[kind].push(...rings.filter(inside).map((r) => d(thin(r, kind === "minor" ? 4 : 2), false)));
      });
      each("place", (f, rings) => {
        const name = f.properties["name:en"] ?? f.properties["name:latin"];
        const [px, py] = rings[0][0];
        if (name && /^[\x20-\x7e]+$/.test(name) && !/street/i.test(name) && !labels.some((l) => l.name === name) && ["city", "town", "suburb", "quarter", "neighbourhood", "island"].includes(f.properties.class))
          labels.push({ name, px, py, rank: f.properties.rank ?? 99, big: f.properties.class === "city" });
      });
    }

  const route = thin(line.map((c) => { const [x, y] = project(c, 0); return [x * s - ox, y * s - oy]; }), 2);
  const [start, end] = [route[0], route.at(-1)];

  // Keep labels apart, off the edges, and away from the ends of the route.
  const taken = [...[start, end].map(([px, py]) => [px - 220, py - 120, px + 220, py + 80]), [0, 0, 520, 150]]; // last: the time shown over the map
  const near = (px, py, w) => route.some(([rx, ry]) => Math.abs(rx - px) < w / 2 + 10 && Math.abs(ry - py) < 22);
  const text = labels
    .sort((p, q) => p.rank - q.rank)
    .filter(({ name, px, py }) => {
      const w = name.length * 12 + 24;
      const r = [px - w / 2, py - 22, px + w / 2, py + 14];
      if (r[0] < 20 || r[2] > W - 20 || r[1] < 30 || r[3] > H - 60 || near(px, py, w)) return false;
      if (taken.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) return false;
      taken.push(r);
      return true;
    })
    .slice(0, 9)
    .map(({ name, px, py, big }) => `<text x="${px.toFixed(0)}" y="${py.toFixed(0)}" font-size="${big ? 27 : 23}"${big ? ' font-weight="700"' : ""}>${escape(name)}</text>`)
    .join("");

  const name = (t, [px, py], dy) => `<text class="p" x="${Math.min(W - t.length * 9.2 - 75, Math.max(t.length * 9.2 + 75, px)).toFixed(0)}" y="${(py + dy).toFixed(0)}">${escape(t)}</text>`;
  // How much of the route a label at this height would cover.
  const clear = ([px, py], dy) => route.filter(([rx, ry]) => Math.abs(rx - px) < 200 && Math.abs(ry - (py + dy - 10)) < 30).length;
  const path = d(route, false);
  // Each road path is drawn twice, once as its outline and once as its fill.
  const roadSet = (kind, colour, width, casing) =>
    roads[kind].length
      ? `<defs><path id="${kind}" d="${roads[kind].join("")}"/></defs><use href="#${kind}" style="stroke:${casing};stroke-width:${width + 2}px"/><use href="#${kind}" style="stroke:${colour};stroke-width:${width}px"/>`
      : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><style>text{font-family:Roboto,"Segoe UI",Arial,sans-serif;fill:#5f6b7a;text-anchor:middle;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}.p{font-size:34px;font-weight:700;fill:#202124;stroke-width:8px}</style><rect width="${W}" height="${H}" fill="#f5f4f1"/><g fill="#cdeccf">${green.filter((p) => p.length > 14).join("")}</g><g fill="#9bdcf0" fill-rule="evenodd">${water.join("")}</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${roadSet("minor", "#fff", 3, "#e3e5e9")}${roadSet("main", "#fff", 6, "#cfd5dd")}${roadSet("highway", "#b9c6d8", 7, "#93a5bd")}</g>${text}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${path}" stroke="#1547a8" stroke-width="15"/><path d="${path}" stroke="#1a73e8" stroke-width="10"/></g><circle cx="${start[0].toFixed(1)}" cy="${start[1].toFixed(1)}" r="13" fill="#fff" stroke="#202124" stroke-width="5"/><g transform="translate(${end[0].toFixed(1)} ${end[1].toFixed(1)})"><path d="M0 0C-5-17-22-27-22-46a22 22 0 1 1 44 0C22-27 5-17 0 0Z" fill="#ea4335" stroke="#b31412" stroke-width="2"/><circle cy="-46" r="8.500" fill="#b31412"/></g>${name(journey.from, start, start[1] > end[1] ? 58 : -32)}${name(journey.to, end, clear(end, -88) <= clear(end, 46) ? -88 : 46)}</svg>`;
  const file = `public/images/maps/${site}-${n + 1}.svg`;
  writeFileSync(file, svg);
  console.log(file, Math.round(svg.length / 1024) + " KB", "zoom", zoom.toFixed(1));
}
