const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, sm = x => { x = cl(x); return x * x * (3 - 2 * x); };

/* ---------- המסע: שער לכל תחום, ואחריו כל העבודות שלו יחד ---------- */
const P = 1000, BW = 480, BH = 408, ALL = GROUPS.flatMap(g => g.items.map(p => ({ ...p, g }))), world = $("#world");
const STOPS = [...GROUPS, { id: "light", name: "תאורה", dream: "חלמתי שהחושך הוא במה" }, { id: "all", name: "הכול", dream: "ואז הכול הסתדר" }];
const img = p => p.img ? `<img src="../images/${p.img}.jpg" alt="">` : `<em>${p.d}</em>`;
const tile = p => { const i = ALL.indexOf(p); return `<button class="tile" data-i="${i}" aria-label="${p.t}, ${p.g.name}">${img(p)}<span>${p.t}</span></button>`; };
/* חפצים רגילים שמרחפים בדרך */
const THINGS = [
  "M15,95A75,75 0 0 1 165,95Q140,78 115,95Q90,78 65,95Q40,78 15,95ZM90,20V8M90,88V165Q90,185 72,185Q58,185 57,168",
  "M55,10V190M115,10V190M55,40H115M55,75H115M55,110H115M55,145H115M55,178H115",
  "M10,85L185,15L115,165L85,108ZM85,108L185,15M85,108L88,150L103,137",
  "M120,20A78,78 0 1 0 165,135A66,66 0 0 1 120,20Z",
  "M20,95Q75,35 135,95Q75,155 20,95ZM135,95L178,60V130ZM48,86V90",
  "M40,185V15H140V185M40,15L100,42V200L40,185M88,115V127",
  "M50,10V100H130M50,100V185M130,100V185M50,75H50M50,30H60",
  "M30,60H135V120Q135,165 82,165Q30,165 30,120ZM135,78Q175,78 172,104Q168,130 133,128M60,40Q52,28 60,16M90,40Q82,28 90,16",
  "M55,55A32,32 0 1 0 55.1,55M80,76L175,150M150,130L138,146M166,143L155,158",
  "M20,130H180Q165,165 135,165H60Q32,165 20,130ZM95,118V20L160,118ZM82,118V48L38,118Z"
];
let z = 1500; const add = (html, cls, tag = "div") => { world.insertAdjacentHTML("beforeend", `<${tag} class="it ${cls}">${html}</${tag}>`); return world.lastElementChild; };
for (const s of STOPS) {
  if (s.id !== "all") { s.gz = z; s.gate = { z, el: add(`<h2 id="g-${s.id}" tabindex="-1">${s.name}</h2><p>${s.dream}</p>`, "gate") }; z += 1450; }
  const items = s.items ? ALL.filter(p => p.g === s) : s.id === "all" ? ALL : null;
  if (items) { s.list = items; s.pz = z; s.panel = { z, el: add(items.map(tile).join(""), "panel", "section") }; s.panel.el.setAttribute("aria-label", s.name); s.panel.tiles = [...s.panel.el.children]; z += 1250; }
}
/* מה שקרוב יותר מופיע מלפנים */
const END = z + 900, FIRST = STOPS[0], LAST = STOPS[STOPS.length - 1];
const things = Array.from({ length: 24 }, (_, i) => ({ el: add(`<svg viewBox="0 0 195 205"><path d="${THINGS[i % THINGS.length]}"/></svg>`, "thing"), z: 900 + i * (LAST.pz - 2300) / 24, x: (i % 2 ? 1 : -1) * (.4 + (i * 37 % 10) / 28), y: ((i * 53 % 17) / 17 - .5) * .9, ph: i }));
for (const it of [...things, ...STOPS.flatMap(s => [s.gate, s.panel])]) if (it) it.el.style.zIndex = Math.round(40000 - it.z);
$("#shelf").innerHTML = ALL.filter(p => p.img).slice(0, 12).map(img).join("");
$("#nav").innerHTML = [LAST, ...STOPS.slice(0, -1)].map(s => `<button data-f="${s.id}">${s.name}${s.list ? `<sup>${s.list.length}</sup>` : ""}</button>`).join("");
const navs = [...$("#nav").children]; let shown = ALL;
/* מוצא את הסידור שבו כל הפרויקטים נכנסים למסך בגודל הכי גדול */
function plan(n) {
  const mob = W < 760, top = mob ? 118 : 108, bot = mob ? 84 : 96, aw = W * (mob ? .9 : .9), ah = H - top - bot; let best = { w: 0 };
  for (let c = 1; c <= n; c++) { if (mob && n > 2 && c !== 2) continue; const rows = Math.ceil(n / c), gx = mob ? .1 : .13, gy = .13; let w = aw / (c + gx * (c - 1)); if (!(mob && n > 2)) w = Math.min(w, ah / (rows + gy * (rows - 1)) * BW / BH); w = Math.min(w, 600); if (w > best.w) best = { w, c, rows, gx, gy }; }
  const h = best.w * BH / BW, total = h * (best.rows + best.gy * (best.rows - 1)); return { ...best, h, n, top: total > ah ? top : top + (ah - total) / 2, pan: Math.max(0, total - ah) };
}
function slot(grid, k) { const { c, w, h, gx, gy, rows, n, top } = grid, row = Math.floor(k / c), col = k % c, inRow = row === rows - 1 ? n - c * (rows - 1) : c, full = w * (inRow + gx * (inRow - 1)); return { x: W / 2 + full / 2 - w / 2 - col * w * (1 + gx), y: top + h / 2 + row * h * (1 + gy)}; }

/* ---------- עין, עפעפיים ---------- */
$("#lashes").innerHTML = Array.from({ length: 7 }, () => "<line/>").join("");
const lash = [...$("#lashes").children], pt = { x: 0, y: 0, tx: 0, ty: 0 };
function eye(o) { /* o: 1 פקוחה, 0 עצומה */
  const t = mix(215, -30, o), l = 350; $("#eyeTop").setAttribute("d", `M20,180Q300,${t} 580,180`); $("#eyeLow").setAttribute("d", `M20,180Q300,${mix(230, l, o)} 580,180`); $("#eyeClip").setAttribute("d", `M20,180Q300,${t} 580,180Q300,${mix(230, l, o)} 20,180Z`);
  lash.forEach((e, i) => { const u = .2 + i * .1, x = 20 + 560 * u, y = (1 - u) ** 2 * 180 + 2 * u * (1 - u) * t + u * u * 180, a = (u - .5) * 1.7, L = 46, dir = mix(1, -1, o); e.setAttribute("x1", x); e.setAttribute("y1", y); e.setAttribute("x2", x + Math.sin(a) * L); e.setAttribute("y2", y + Math.cos(a) * L * dir); });
  $("#iris").setAttribute("transform", `translate(${300 + pt.x * 95} ${172 + pt.y * 22}) scale(1 ${cl(o * 1.25, .02)})`); $("#iris").style.opacity = cl(o * 4 - .4);
}
function lids(o) {
  const a = 50 - 62 * o, b = 57 - 150 * o, c = 50 + 62 * o, d = 57 + 145 * o;
  $("#lidA").setAttribute("d", `M0,-1H100V${a}Q50,${b} 0,${a}Z`); $("#lidB").setAttribute("d", `M0,101H100V${c - .2}Q50,${d - .2} 0,${c - .2}Z`);
  $("#lids").style.visibility = o > .995 ? "hidden" : "visible";
}

/* ---------- השמיים והקו ---------- */
const cv = $("#sky"), g = cv.getContext("2d"); let W, H, U, dpr;
const stars = Array.from({ length: 420 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 3600, Math.random()]);
const lineAt = q => { const k = cl((END - q) / 2600), s = cl(q / 700); return [(Math.sin(q / 900) * .34 + Math.sin(q / 2300) * .2) * k * s * U, (Math.cos(q / 760) * .2 + .16 * Math.sin(q / 1700)) * k * s * U + (1 - s) * .5 * H]; };
function sky(cam, ox, oy, now, dim) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2, H / 2); g.fillStyle = "#fff";
  for (const [x, y, sz, r] of stars) { const d = ((sz - cam * .8) % 3600 + 3600) % 3600, s = P / (P + d - 700); if (s <= 0 || s > 4) continue; g.globalAlpha = cl(1 - d / 3600) * .8; const q = (1 + r * 2.4) * s; g.fillRect(x * W * 1.1 * s, y * H * 1.1 * s, q, q); }
  g.strokeStyle = "#fff"; g.lineCap = "round"; let prev = null;
  for (let q = Math.min(END, cam + 5200); q > cam - 560; q -= 45) {
    if (q < 0) break; const [x, y] = lineAt(q), s = P / (P + q - cam), X = (x - ox) * s, Y = (y - oy) * s;
    if (prev) { g.globalAlpha = cl((cam + 5200 - q) / 1800) * dim; g.lineWidth = cl(5 * s, .8, 11); g.beginPath(); g.moveTo(...prev); g.lineTo(X, Y); g.stroke(); } prev = [X, Y];
  }
  const s = P / Math.max(30, P + END - cam), k = Math.max(9, 130 * s) * (calm ? 1 : 1 + Math.sin(now / 500) * .05);
  g.globalAlpha = cl((dim - .3) / .7); g.fillStyle = "#f4846e"; g.beginPath(); g.roundRect(-ox * s - k / 2, -oy * s - k / 2, k, k, k * .12); g.fill();
}

/* ---------- ציר הזמן ---------- */
const trip = $("#trip"), night = $("#night"), wake = $("#wake"), real = $("#real"), torch = $("#torch"), hush = $("#hush"), murmur = $("#murmur");
let T = {}, keys = [];
function layout() {
  W = $("#pin").clientWidth; H = innerHeight; U = Math.min(W, H * 1.5); dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
  T = { shutA: H * .15, shutB: H * 1.25, openA: H * 1.7, openB: H * 2.6 }; let y = H * 2, cam = 0; keys = [[y, 0]];
  const go = (to, f) => { y += (to - cam) * f; cam = to; keys.push([y, cam]); }, stay = n => { y += n; keys.push([y, cam]); };
  for (const s of STOPS) {
    if (s.gate) { go(s.gz - 330, .42); s.gy = y; stay(H * (s.panel ? .12 : .7)); }
    if (s.panel) {
      const pl = s.plan = plan(s.list.length); s.panel.tiles.forEach((t, i) => { const c = slot(pl, i); t.style.cssText = `left:${c.x - pl.w / 2}px;top:${c.y - pl.h / 2}px;width:${pl.w}px;height:${pl.h}px;font-size:${pl.w / 48}px`; });
      s.panel.el.style.width = W + "px"; s.panel.el.style.height = H + "px"; go(s.pz, .5); s.ya = y; stay(Math.max(H * (s === LAST ? .9 : .65), pl.pan * 1.15)); s.yb = y;
    }
  }
  go(END - 60, .5); T.land = y; T.poster = y + H * .5; T.end = T.poster + H * .7; trip.style.height = T.end + H + "px";
}
function camAt(y) { if (y <= keys[0][0]) return 0; for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const [a, c] = keys[i - 1], [b, d] = keys[i]; return mix(c, d, sm((y - a) / (b - a || 1))); } return keys[keys.length - 1][1]; }
let m = { x: 0, y: 0 }, tm = { x: 0, y: 0 };
const vis = (it, on) => { if (it.on !== on) { it.on = on; it.el.style.visibility = on ? "visible" : "hidden"; } return on; };
function frame(now) {
  const y = cl(scrollY, 0, T.end);
  pt.x += (tm.x - pt.x) * .12; pt.y += (tm.y - pt.y) * .12; m.x += (tm.x - m.x) * .05; m.y += (tm.y - m.y) * .05;
  let a = (y - T.shutA) / (T.shutB - T.shutA), o;
  if (y < T.openA) o = a <= 0 ? 1 : a < .4 ? mix(1, .42, sm(a / .4)) : a < .58 ? mix(.42, .72, sm((a - .4) / .18)) : mix(.72, 0, sm((a - .58) / .42));
  else o = sm((y - T.openA) / (T.openB - T.openA));
  lids(o); const awake = y < (T.shutB + T.openA) / 2, blink = calm ? 1 : cl(Math.abs((now / 1000) % 4.2 - .12) / .12);
  if (awake) eye(Math.min(cl(a <= 0 ? 1 : o), blink));
  hush.style.opacity = sm((y - T.shutB) / (H * .12)) * (1 - sm((y - T.openA + H * .08) / (H * .2)));
  real.style.visibility = awake ? "visible" : "hidden"; night.style.display = awake ? "none" : "";
  let rest = 0, at = null;
  if (!awake) {
    const cam = camAt(y); for (const s of STOPS) if (s.panel) { const r = 1 - cl(Math.abs(s.pz - cam) / 420); if (r > rest) { rest = r; at = s; } }
    const [lx, ly] = lineAt(cam + 300), f = 1 - sm(rest), px = m.x * W * .05 * mix(.12, 1, f), py = m.y * H * .05 * mix(.12, 1, f), ox = lx * .3 * f + px, oy = ly * .3 * f + py; sky(cam, ox, oy, now, mix(.3, 1, f));
    for (const s of STOPS) {
      if (s.gate) { const d = s.gz - cam; if (vis(s.gate, d < 1500 && d > -340)) { s.gate.el.style.opacity = Math.min(cl((1500 - d) / 600), cl((d + 330) / 260)) * f; s.gate.el.style.transform = `translate(-50%,-50%) translate3d(${-ox}px,${-oy}px,${-d}px)`; } }
      if (s.panel) { const d = s.pz - cam, pan = s.plan.pan * cl((y - s.ya) / (s.yb - s.ya)); if (vis(s.panel, d < 1150 && d > -430)) { const al = Math.min(cl((1150 - d) / 500), cl((d + 430) / 380)); s.panel.el.style.opacity = al; s.panel.el.classList.toggle("off", Math.abs(d) > 260); s.panel.el.style.transform = `translate3d(${-W / 2 - px}px,${-H / 2 - py - pan}px,${-d}px)`; } }
    }
    for (const t of things) { const d = t.z - cam; if (vis(t, d < 3400 && d > -450)) { t.el.style.opacity = Math.min(cl((3400 - d) / 1100), cl((d + 440) / 300)) * mix(.12, 1, f); t.el.style.transform = `translate(-50%,-50%) translate3d(${t.x * Math.max(W, 700) - ox}px,${t.y * H - oy + (calm ? 0 : Math.sin(now / 1400 + t.ph) * 14)}px,${-d}px)`; } }
    const L = STOPS.find(s => s.id === "light").gz, k = Math.min(sm((cam - L + 1100) / 450), 1 - sm((cam - L - 60) / 300)); torch.style.opacity = k;
    if (k > 0) { const auto = matchMedia("(hover:none)").matches || !tm.seen; torch.style.setProperty("--x", 50 + (auto ? Math.sin(now / 1100) * 32 : tm.x * 50) + "%"); torch.style.setProperty("--y", 50 + (auto ? Math.sin(now / 800) * 10 : tm.y * 50) + "%"); }
    let cur = STOPS[0]; for (const s of STOPS) if (cam > (s.gz ?? s.pz) - 1000) cur = s; navs.forEach(n => n.dataset.f === cur.id ? n.setAttribute("aria-current", "true") : n.removeAttribute("aria-current"));
    if (at) { if (murmur.textContent !== at.dream) murmur.textContent = at.dream; shown = at.list; }
  }
  murmur.style.opacity = sm((rest - .5) * 2); document.body.classList.toggle("tidy", rest > .5);
  document.body.classList.toggle("dreaming", !awake && y < T.land + H * .1); document.body.classList.toggle("shut", o < .3);
  /* הנקודה הופכת לזריחה */
  const w = sm((y - T.land - H * .1) / (H * .45)); wake.style.visibility = w > 0 ? "visible" : "hidden"; wake.style.setProperty("--p", sm((y - T.land - H * .4) / (H * .35)));
  const hs = 60 * (1 - w); wake.style.clipPath = `inset(${(H / 2 - hs) * (1 - w)}px ${(W / 2 - hs) * (1 - w)}px)`;
  document.body.classList.toggle("warm", (o < .8 && o >= .3) || w > .75);
  const min = Math.round(480 * cl((y - T.shutB) / (T.poster - T.shutB))), h = (22 + Math.floor(min / 60)) % 24;
  $("#hh").textContent = String(h).padStart(2, "0"); $("#mm").textContent = String(min % 60).padStart(2, "0");
}
const to = (y, how) => scrollTo({ top: y, behavior: calm ? "auto" : how || "smooth" });
function glide(y, ms) {
  if (calm) return to(y); const a = scrollY, t0 = performance.now(); let stop = false; const halt = () => stop = true;
  ["wheel", "touchstart", "keydown"].forEach(e => addEventListener(e, halt, { once: true, passive: true }));
  (function st(n) { if (stop) return; const k = cl((n - t0) / ms); scrollTo(0, mix(a, y, k)); if (k < 1) requestAnimationFrame(st); })(t0);
}
$("#shut").onclick = () => glide(FIRST.gy, 5200);
$("#up").onclick = () => $("#contact").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
/* התפריט קופץ ישר אל העבודות */
function show(id) { const s = STOPS.find(s => s.id === id); if (!s) return; to((s.ya ?? s.gy) + 4, "instant"); history.replaceState(null, "", "#" + id); }
$("#nav").onclick = e => { const b = e.target.closest("button"); if (b) show(b.dataset.f); };
world.addEventListener("focusin", e => { const t = e.target.closest(".tile"); if (!t || !t.matches(":focus-visible")) return; const s = STOPS.find(s => s.panel?.el.contains(t)); if (s?.plan.pan) to(s.ya + (s.yb - s.ya) * cl((t.offsetTop + t.offsetHeight / 2 - H / 2) / s.plan.pan), "instant"); });

/* ---------- פתיחת פרויקט ---------- */
const box = $("#open"), site = [$("#top"), $("#trip"), $("#contact")]; let cur = -1, opener = null;
function openTile(i, step) {
  cur = i; const p = ALL[i], list = shown, at = list.indexOf(p);
  if (!step) { const b = opener.getBoundingClientRect(); box.style.setProperty("--from", `inset(${Math.max(0, b.top)}px ${Math.max(0, innerWidth - b.right)}px ${Math.max(0, innerHeight - b.bottom)}px ${Math.max(0, b.left)}px)`); }
  box.innerHTML = `<div class="pic${p.img ? "" : " word"}">${p.img ? `<img src="../images/${p.img}.jpg" alt="צילום מסך: ${p.t}">` : "<i></i>"}</div>
    <div class="txt"><p>${p.g.name}</p><h2 id="oTitle" tabindex="-1">${p.t}</h2><p class="d">${p.d}</p>${p.link ? `<a class="btn" href="${p.link}" target="_blank" rel="noopener">${p.cta || "לאתר החי"}</a>` : ""}</div>
    <div class="ctl"><button data-a="x">חזרה לחלום</button><div><button data-a="-1">הקודם</button><button data-a="1">הבא</button></div><span dir="ltr">${at + 1} / ${list.length}</span></div>`;
  if (!step) { box.hidden = false; box.offsetWidth; box.classList.add("on"); site.forEach(s => s.inert = true); document.documentElement.style.overflow = "hidden"; }
  $("#oTitle").focus({ preventScroll: true });
}
function closeTile() { if (cur < 0) return; box.classList.remove("on"); site.forEach(s => s.inert = false); document.documentElement.style.overflow = ""; opener.focus({ preventScroll: true }); cur = -1; setTimeout(() => { if (cur < 0) box.hidden = true; }, calm ? 0 : 550); }
const move = d => { const k = shown.indexOf(ALL[cur]); openTile(ALL.indexOf(shown[(k + d + shown.length) % shown.length]), true); };
world.addEventListener("click", e => { const b = e.target.closest(".tile"); if (b) { opener = b; openTile(+b.dataset.i); } });
box.onclick = e => { const b = e.target.closest("[data-a]"); if (b) b.dataset.a === "x" ? closeTile() : move(+b.dataset.a); };
addEventListener("keydown", e => { if (cur < 0) return; if (e.key === "Escape") closeTile(); if (e.key === "ArrowLeft") move(1); if (e.key === "ArrowRight") move(-1); });

document.querySelectorAll('a[href="#"]').forEach(a => a.onclick = e => { e.preventDefault(); history.replaceState(null, "", location.pathname + location.search); to(0, "instant"); });
addEventListener("hashchange", () => show(location.hash.slice(1)));
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { tm.x = e.clientX / innerWidth * 2 - 1; tm.y = e.clientY / innerHeight * 2 - 1; tm.seen = true; } });
/* שינוי גודל חלון: נשארים באותה תחנה */
addEventListener("resize", () => {
  const y = scrollY, w = W, i = keys.findIndex(k => k[0] >= y), t = i > 0 ? (y - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0] || 1) : 0, k = y / keys[0][0], over = y - T.land;
  layout(); if (w === W && matchMedia("(hover:none)").matches) return;
  scrollTo({ top: i > 0 ? mix(keys[i - 1][0], keys[i][0], t) : i === 0 ? k * keys[0][0] : T.land + over, behavior: "instant" });
});
const start = location.hash.slice(1); if (start) history.scrollRestoration = "manual";
layout(); if (start) show(start);
(function loop(n) { if (cur < 0 && scrollY < T.end + H) frame(n); requestAnimationFrame(loop); })(performance.now());
