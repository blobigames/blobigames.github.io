// Blobigames click stats – Cloudflare Worker
// Counts game clicks by game, weekday and hour (Swiss time).
// Setup: Workers & Pages > Create Worker > paste this file,
// then Settings > Bindings > KV namespace, variable name CLICKS.
//   POST /click?g=<game>  -> count one click (sent by the homepage)
//   GET  /stats           -> table + heatmap of the busiest times
//   GET  /stats?g=<game>  -> heatmap for one game

const TZ = "Europe/Zurich";
const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const ALLOWED_ORIGIN = "https://blobigames.github.io";

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/click") return click(req, url, env);
    if (url.pathname === "/stats") return stats(url, env);
    return new Response("Not found", { status: 404 });
  },
};

async function click(req, url, env) {
  const cors = { "Access-Control-Allow-Origin": ALLOWED_ORIGIN };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const g = (url.searchParams.get("g") || "").toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(g)) return new Response("bad game", { status: 400, headers: cors });
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.find(p => p.type === "weekday").value);
  const h = Number(parts.find(p => p.type === "hour").value);
  // One KV entry per game: a 7x24 grid of counts.
  const key = "g:" + g;
  const grid = (await env.CLICKS.get(key, "json")) || Array.from({ length: 7 }, () => Array(24).fill(0));
  grid[wd][h]++;
  await env.CLICKS.put(key, JSON.stringify(grid));
  return new Response("ok", { headers: cors });
}

async function stats(url, env) {
  const only = url.searchParams.get("g");
  const list = await env.CLICKS.list({ prefix: "g:" });
  const games = [];
  const total = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const k of list.keys) {
    const name = k.name.slice(2);
    const grid = await env.CLICKS.get(k.name, "json");
    const sum = grid.flat().reduce((a, b) => a + b, 0);
    games.push({ name, sum, grid });
    if (!only || only === name) grid.forEach((row, d) => row.forEach((v, h) => (total[d][h] += v)));
  }
  games.sort((a, b) => b.sum - a.sum);
  const max = Math.max(1, ...total.flat());
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const heat = `<table class="h"><tr><th></th>${[...Array(24).keys()].map(h => `<th>${h}</th>`).join("")}</tr>` +
    total.map((row, d) => `<tr><th>${DAYS[d]}</th>${row.map(v => `<td style="background:rgba(37,99,235,${(v / max).toFixed(2)})" title="${DAYS[d]} ${v} Klicks">${v || ""}</td>`).join("")}</tr>`).join("") + "</table>";
  const rows = games.map(x => {
    let bd = 0, bh = 0;
    x.grid.forEach((row, d) => row.forEach((v, h) => { if (v > x.grid[bd][bh]) { bd = d; bh = h; } }));
    return `<tr><td><a href="?g=${encodeURIComponent(x.name)}">${esc(x.name)}</a></td><td>${x.sum}</td><td>${DAYS[bd]} ${bh}–${bh + 1} Uhr</td></tr>`;
  }).join("");
  const html = `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Blobigames Klicks</title><style>body{font:14px system-ui;margin:20px}table{border-collapse:collapse}td,th{padding:3px 6px;text-align:center}
.h td{width:22px;height:22px;border:1px solid #eee;font-size:11px}.l td{text-align:left;border-bottom:1px solid #eee}</style>
<h1>Klicks ${only ? "– " + esc(only) + ' <a href="/stats">(alle)</a>' : "– alle Spiele"}</h1><p>Wochentag × Stunde (Schweizer Zeit)</p>${heat}
<h2>Spiele</h2><table class="l"><tr><th>Spiel</th><th>Klicks</th><th>Beliebteste Zeit</th></tr>${rows}</table></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
