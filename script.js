const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FONT = '"Noto Sans Hebrew"';

/* ---------- פרקים ---------- */
$("#chapters").insertAdjacentHTML("beforeend", ROOMS.map(r => `
<section class="chapter" id="ch-${r.id}" data-shape="${r.id}" style="--c:${r.color}"><div class="pin">
  <h2>${r.name}</h2><p class="line">${r.line}</p>
  ${r.works.length ? `<ul>${r.works.map(w => `<li>${w.t}</li>`).join("")}</ul>` : ""}
  <a class="go" href="#${r.id}">${r.stage ? "להדליק את הבמה" : "לתיק העבודות"}</a>
</div></section>`).join("") + `
<section class="end" id="contact" data-shape="dot">
  <h2>הנקודה הבאה<br>שלכם</h2><a href="mailto:noagk10@gmail.com">noagk10@gmail.com</a>
</section>`);
const secs = [...document.querySelectorAll("[data-shape]")];
$("#rail").innerHTML = ROOMS.map(r => `<a href="#ch-${r.id}" style="--c:${r.color}"><span>${r.name}</span></a>`).join("");
const rail = [...$("#rail").children];

/* ---------- צורות: מציירים כל צורה ודוגמים ממנה נקודות ---------- */
const S = 600, off = Object.assign(document.createElement("canvas"), { width: S, height: S });
const o = off.getContext("2d", { willReadFrequently: true });
const poly = (p, fill) => { o.beginPath(); p.forEach(([x, y], i) => i ? o.lineTo(x, y) : o.moveTo(x, y)); o.closePath(); fill ? o.fill() : o.stroke(); };
const DRAW = {
  name() { o.font = `extra-condensed 900 470px ${FONT}`; o.textAlign = "center"; o.textBaseline = "alphabetic"; o.fillText("נעה", 300, 455); },
  web() {
    o.lineWidth = 7; o.strokeRect(30, 90, 540, 400); o.fillRect(30, 90, 540, 46);
    o.clearRect(50, 106, 14, 14); o.clearRect(76, 106, 14, 14);
    o.lineWidth = 3; o.strokeRect(70, 180, 200, 130); for (let i = 0; i < 4; i++) o.fillRect(70, 345 + i * 28, 200 - i * 34, 5);
    o.save(); o.translate(285, 215); o.scale(1.5, 1.5);
    o.globalCompositeOperation = "destination-out"; o.lineWidth = 24; const a = [[0, 0], [0, 190], [45, 148], [76, 220], [108, 206], [77, 136], [138, 136]]; poly(a); 
    o.globalCompositeOperation = "source-over"; poly(a, true); o.restore();
  },
  systems() {
    for (let i = 3; i >= 0; i--) { const y = 150 + i * 92, p = [[300, y - 120], [560, y], [300, y + 120], [40, y]];
      o.globalCompositeOperation = "destination-out"; poly(p, true); o.globalCompositeOperation = "source-over";
      if (i === 0) { poly(p, true); } else { o.lineWidth = 8; poly(p); o.lineWidth = 2; for (let k = 1; k < 5; k++) { const t = k / 5; o.beginPath(); o.moveTo(40 + 260 * t, y + 120 * t); o.lineTo(300 + 260 * t, y - 120 + 120 * t); o.stroke(); } } }
  },
  video() {
    o.translate(300, 300); o.beginPath(); o.arc(0, 0, 280, 0, 7); o.fill();
    o.globalCompositeOperation = "destination-out"; const n = 7, r = 100, P = i => [r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n)];
    o.beginPath(); for (let i = 0; i < n; i++) o.lineTo(...P(i)); o.fill(); o.lineWidth = 11;
    for (let i = 0; i < n; i++) { const [a, b] = P(i), [c, d] = P(i + 1), k = 2.75; o.beginPath(); o.moveTo(a, b); o.lineTo(a + (c - a) * k, b + (d - b) * k); o.stroke(); }
    o.lineWidth = 7; o.beginPath(); o.arc(0, 0, 252, 0, 7); o.stroke();
  },
  music() { for (let i = 0; i < 25; i++) { const h = 40 + 250 * Math.abs(Math.sin(i * .55) * Math.cos(i * .21 + .5)) + 90 * Math.exp(-((i - 12) ** 2) / 20); o.fillRect(12 + i * 23.5, 300 - h, 11, h * 2); } },
  graphics() {
    o.font = `900 610px ${FONT}`; o.textAlign = "center"; o.lineWidth = 9; o.strokeText("א", 300, 505);
    o.lineWidth = 3; o.beginPath(); o.moveTo(20, 60); o.bezierCurveTo(200, 0, 400, 640, 580, 545); o.stroke();
    for (const [x, y] of [[20, 60], [580, 545], [300, 311], [180, 70], [420, 552]]) o.fillRect(x - 13, y - 13, 26, 26);
  },
  light() {
    o.fillRect(262, 0, 76, 62); const g = [[272, 74], [328, 74], [575, 520], [25, 520]]; poly(g, true);
    o.globalCompositeOperation = "destination-out"; for (let y = 80; y < 520; y += 9) o.fillRect(0, y, 600, 1 + (y / 520) * 6);
    o.globalCompositeOperation = "source-over"; o.beginPath(); o.ellipse(300, 530, 285, 48, 0, 0, 7); o.fill();
  },
  dot() { o.beginPath(); o.arc(300, 300, 290, 0, 7); o.fill(); }
};
function sample(name, n) {
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, S, S);
  o.fillStyle = o.strokeStyle = "#fff"; o.lineJoin = "round"; o.save(); DRAW[name](); o.restore();
  const d = o.getImageData(0, 0, S, S).data, hit = [], out = new Float32Array(n * 2);
  for (let i = 3; i < d.length; i += 4) if (d[i] > 128) hit.push(i >> 2);
  for (let i = 0; i < n; i++) { const k = hit[Math.random() * hit.length | 0] || 0; out[i * 2] = (k % S + Math.random()) / S - .5; out[i * 2 + 1] = ((k / S | 0) + Math.random()) / S - .5; }
  return out;
}

/* ---------- מנוע הנקודות ---------- */
const cv = $("#dots"), c = cv.getContext("2d");
const N = innerWidth < 760 ? 5500 : 14000;
const rnd = Float32Array.from({ length: N }, Math.random), push = new Float32Array(N * 2);
const mouse = { x: -9999, y: -9999 };
const BONE = [240, 237, 230], hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cols = secs.map(s => { const r = ROOMS.find(r => r.id === s.dataset.shape); return r ? hex(r.color) : BONE; });
let W, H, dpr, shapes, boxes, mids, t0 = 0, spin = 0;

function layout() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = document.documentElement.clientWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const m = W < 760;
  boxes = secs.map(s => {
    const k = s.dataset.shape;
    if (k === "name") { const z = m ? W * .88 : Math.min(H * 1.02, W * .72); return { x: W / 2, y: m ? H * .36 : H * .37, w: m ? z : z * 1.25, h: z }; }
    if (k === "dot") { const z = m ? 60 : 84; return { x: W / 2, y: H * .24, w: z, h: z }; }
    const z = m ? Math.min(W * .78, H * .42) : Math.min(W * .38, H * .74); return { x: m ? W / 2 : W * .275, y: m ? H * .31 : H * .51, w: z, h: z };
  });
  mids = secs.map(s => Math.max(0, s.offsetTop + s.offsetHeight / 2 - H / 2));
}
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

function frame(now) {
  const y = scrollY; let i = 0; while (i < mids.length - 2 && y > mids[i + 1]) i++;
  let p = Math.min(1, Math.max(0, (y - mids[i]) / (mids[i + 1] - mids[i])));
  p = calm ? Math.round(p) : Math.min(1, Math.max(0, (p - .22) / .56));
  const T = calm ? 0 : now / 1000, A = shapes[i], B = shapes[i + 1], a = boxes[i], b = boxes[i + 1];
  const intro = calm ? 1 : Math.min(1, (now - t0) / 2600), ka = secs[i].dataset.shape, kb = secs[i + 1].dataset.shape;
  const cur = p < .5 ? i : i + 1;
  rail.forEach((r, k) => r.toggleAttribute("aria-current", k + 1 === cur));
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  c.fillStyle = `rgb(${cols[i].map((v, k) => p < .5 ? v + (BONE[k] - v) * p * 2 | 0 : BONE[k] + (cols[i + 1][k] - BONE[k]) * (p * 2 - 1) | 0)})`;
  const ca = Math.cos(T * .12), sa = Math.sin(T * .12);
  const live = (k, x, y, j) => {
    if (k === "video") return [x * ca - y * sa, x * sa + y * ca];
    if (k === "music") return [x, y * (.62 + .38 * Math.sin(T * 2.6 + Math.floor((x + .5) * 25.5) * .8))];
    if (k === "light") return [x + Math.sin(T * .7) * .13 * (y + .5), y];
    if (k === "systems") return [x, y + Math.sin(T * 1.2 + Math.floor((y + .5) * 4)) * .012];
    return [x, y];
  };
  const small = W < 760 ? 1.3 : 1.55;
  for (let j = 0; j < N; j++) {
    const r = rnd[j], q = ease(p * 1.6 - r * .6);
    let [x1, y1] = live(ka, A[j * 2], A[j * 2 + 1], j), x = a.x + x1 * a.w, yy = a.y + y1 * a.h;
    if (q > 0) { const [x2, y2] = live(kb, B[j * 2], B[j * 2 + 1], j); x += (b.x + x2 * b.w - x) * q; yy += (b.y + y2 * b.h - yy) * q;
      const arc = Math.sin(q * Math.PI), an = r * 40; x += Math.cos(an) * arc * W * .13 * rnd[(j + 7) % N]; yy += Math.sin(an) * arc * H * .2 * rnd[(j + 7) % N]; }
    if (intro < 1) { const e = ease((intro - .22) * 1.9 - r * .45); const cx = W / 2 + Math.cos(r * 99) * 9 * Math.sqrt(rnd[(j + 3) % N]), cy = H * .37 + Math.sin(r * 99) * 9 * Math.sqrt(rnd[(j + 3) % N]);
      x = cx + (x - cx) * e + Math.cos(r * 60) * Math.sin(e * Math.PI) * W * .16; yy = cy + (yy - cy) * e + Math.sin(r * 60) * Math.sin(e * Math.PI) * H * .22; }
    if (!calm) {
      const dx = x - mouse.x, dy = yy - mouse.y, d = dx * dx + dy * dy, R = 105;
      let fx = 0, fy = 0; if (d < R * R) { const l = Math.sqrt(d) || 1, f = (1 - l / R) * 75; fx = dx / l * f; fy = dy / l * f; }
      push[j * 2] += (fx - push[j * 2]) * .12; push[j * 2 + 1] += (fy - push[j * 2 + 1]) * .12;
      x += push[j * 2] + Math.sin(T + r * 50) * .9; yy += push[j * 2 + 1] + Math.cos(T * .9 + r * 70) * .9;
    }
    const z = small + rnd[(j + 11) % N] * 1.1; c.fillRect(x, yy, z, z);
  }
}
let paused = false;
function loop(now) { if (!paused) frame(now); if (!calm) requestAnimationFrame(loop); }

/* ---------- תיק עבודות של כל תחום ---------- */
const box = $("#case"), site = $("#site");
const work = w => `<article class="work${w.img ? "" : " plain"}">${w.img ? `<img src="images/${w.img}.jpg" alt="צילום מסך: ${w.t}">` : ""}
  <div><h3>${w.t}</h3><p>${w.d}</p>${w.link ? `<a href="${w.link}" target="_blank" rel="noopener">${w.link.includes("youtube") ? "לצפייה בסרטון" : "לאתר החי"}</a>` : ""}</div></article>`;
const stage = () => `<div class="stage">${["#ff5a4a", "#ffc83d", "#4fe0a8", "#5aa9ff", "#d67bff"].map((l, i) =>
  `<button class="lamp${i % 2 ? "" : " on"}" style="--l:${l};--a:${(2 - i) * 9}deg" aria-pressed="${i % 2 === 0}" aria-label="פנס ${i + 1}"></button>`).join("")}</div>`;
let from = null;
function route() {
  const i = ROOMS.findIndex(r => "#" + r.id === location.hash), r = ROOMS[i];
  if (!r) {
    if (box.hidden) return;
    box.classList.remove("open"); site.inert = false; paused = false; document.documentElement.style.overflow = "";
    setTimeout(() => { if (!box.classList.contains("open")) box.hidden = true; }, calm ? 0 : 700);
    from?.focus({ preventScroll: true }); return;
  }
  const n = ROOMS[(i + 1) % ROOMS.length], b = boxes[i + 1];
  from = $(`#ch-${r.id} .go`);
  box.style.cssText = `--c:${r.color};--x:${b.x}px;--y:${b.y}px`;
  box.innerHTML = `<header><a class="back" href="#ch-${r.id}">חזרה</a></header>
    <h2 id="caseTitle" tabindex="-1">${r.name}</h2><p class="lead">${r.lead}</p>
    ${r.stage ? stage() : r.works.map(work).join("")}
    <footer><a href="mailto:noagk10@gmail.com">רוצים כזה? noagk10@gmail.com</a><a href="#${n.id}">התיק הבא: ${n.name}</a></footer>`;
  box.hidden = false; box.scrollTop = 0; box.offsetWidth; box.classList.add("open");
  site.inert = true; document.documentElement.style.overflow = "hidden";
  setTimeout(() => { if (box.classList.contains("open")) paused = true; }, 900);
  $("#caseTitle").focus({ preventScroll: true });
}
box.onclick = e => { const l = e.target.closest(".lamp"); if (l) l.setAttribute("aria-pressed", l.classList.toggle("on")); };
addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) location.hash = box.querySelector(".back").hash; });
addEventListener("hashchange", route);
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; } });
document.addEventListener("pointerleave", () => mouse.x = mouse.y = -9999);

/* ---------- התחלה ---------- */
const fonts = Promise.all([document.fonts.load(`extra-condensed 900 100px ${FONT}`, "נעה"), document.fonts.load(`900 100px ${FONT}`, "א")]).catch(() => {});
Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).then(() => {
  layout(); shapes = secs.map(s => sample(s.dataset.shape, N));
  t0 = performance.now(); route(); requestAnimationFrame(loop);
  addEventListener("resize", () => { layout(); if (calm) frame(0); });
  if (calm) addEventListener("scroll", () => frame(0), { passive: true });
});
