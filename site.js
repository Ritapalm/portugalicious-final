{
// Paste the "Links" tab's Google Sheet's "Publish to web" CSV link here. Leave empty to use links.json.
const SHEET_CSV_URL = "";
const NAMES = {"fun-facts":"Fun Facts","food":"Chefs & Foodies","explore":"Explore","local":"Live Like a Local","books":"Book","favourites":"Rita's pick"};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl = u => /^(https?:\/\/|#|\/)/.test(u || "") ? u : "#";
const toast = msg => { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role","status"); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3500); };

const btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
if (btn) btn.addEventListener("click", () => { const o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
for (const a of document.querySelectorAll("[data-soon]")) a.addEventListener("click", e => { e.preventDefault(); toast("Coming soon!"); });

function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i+1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i+1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
  return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
}
async function getLinks() {
  if (SHEET_CSV_URL) { try { const r = await fetch(SHEET_CSV_URL); if (r.ok) return parseCSV(await r.text()); } catch (e) {} }
  try { const r = await fetch("links.json"); if (r.ok) return await r.json(); } catch (e) {}
  return [];
}
const TONE = {"fun-facts":["#9fb8d6","#3d6696","#1d3557"],"food":["#f4d27a","#c98a3a","#7a4a22"],"explore":["#a9c08a","#5e7d45","#2f4a2c"],"local":["#d6b48f","#8b5e3c","#3b2a20"],"books":["#7fa6c2","#2f5f86","#14283d"],"favourites":["#e8d9c4","#b89b78","#6d5a48"]};
const thumb = (cat, img) => { if (img) return `<img class="thumb" src="${esc(img)}" alt="" loading="lazy" style="width:100%;object-fit:cover;display:block">`; const t = TONE[cat] || ["#c9c4ba","#8f9aa0","#4b555c"]; return `<div class="ph thumb" aria-hidden="true" style="background:radial-gradient(120% 90% at 20% 15%,${t[0]} 0%,transparent 55%),linear-gradient(160deg,${t[0]} 0%,${t[1]} 55%,${t[2]} 100%)"><span>Photo</span></div>`; };
const card = (cat, title, text, url, label, button, img) => `<article class="${button ? "item" : "post"}">${thumb(cat, img)}<div class="body"><span class="label">${esc(label)}</span><h3>${button ? esc(title) : `<a href="${esc(safeUrl(url))}">${esc(title)}</a>`}</h3><p>${esc(text)}</p>${button ? `<a class="btn" href="${esc(safeUrl(url))}" rel="sponsored noopener" target="_blank">${esc(button)}</a>` : ""}</div></article>`;

const linkBoxes = document.querySelectorAll("[data-links]");
if (linkBoxes.length) getLinks().then(list => {
  for (const box of linkBoxes) {
    const s = box.dataset.links, items = list.filter(x => (x.section || "").toLowerCase() === s && ["", "live", "sample"].includes((x.status || "").toLowerCase()));
    box.innerHTML = items.length ? items.map(x => card(s, x.name, x.description, x.url, NAMES[s], x.button || "See it")).join("") : `<p class="empty">New picks coming soon.</p>`;
  }
});

const postBoxes = document.querySelectorAll("[data-posts]");
if (postBoxes.length) fetch("posts.json").then(r => r.ok ? r.json() : []).catch(() => []).then(posts => {
  for (const box of postBoxes) {
    const show = f => { const p = f === "all" ? posts : posts.filter(x => x.cat === f); box.innerHTML = p.length ? p.map(x => card(x.cat, x.title, x.summary, x.url, NAMES[x.cat] || "", "", x.image)).join("") : `<p class="empty">First posts coming soon.</p>`; };
    show(box.dataset.posts);
    if (box.hasAttribute("data-filterable")) for (const c of document.querySelectorAll(".chip")) c.addEventListener("click", () => {
      for (const o of document.querySelectorAll(".chip")) o.setAttribute("aria-pressed", o === c);
      show(c.dataset.f);
    });
  }
});
const tiles = document.querySelectorAll(".mosaic [data-cat]");
if (tiles.length) fetch("posts.json").then(r => r.ok ? r.json() : []).catch(() => []).then(posts => {
  for (const tile of tiles) {
    const p = posts.find(x => x.cat === tile.dataset.cat); if (!p) continue;
    tile.querySelector(".cap").innerHTML = `<span class="kicker">${esc(NAMES[p.cat])}</span><h3 class="t">${esc(p.title)}</h3>`;
    if (p.url && p.url !== "#") tile.href = safeUrl(p.url);
    if (p.image) { const ph = tile.querySelector(".ph"); ph.style.background = `center/cover url("${encodeURI(p.image)}")`; ph.querySelector("span")?.remove(); }
  }
});
}
