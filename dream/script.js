const $ = s => document.querySelector(s), NS = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, mix = (a, b, t) => a + (b - a) * t;
const room = id => ROOMS.find(r => r.id === id), full = r => r.stage || r.stills || r.works.length > 0;

$("#main").insertAdjacentHTML("beforeend", SCENES.map(s => { const r = room(s.id); return `
<section class="scene" id="s-${s.id}"><div class="pin">
  <div class="flood"></div>
  <svg viewBox="0 0 600 600" aria-hidden="true"></svg>
  <div class="say">
    <p class="real">${s.real}</p><h2><span>${s.dream}</span></h2>
    <button class="stop" aria-label="להפוך לחלום"></button>
  </div>
  <div class="what"><h3>${r.name}</h3><p>${r.lead}</p><a class="go" href="#${full(r) ? s.id : "contact"}">${r.stage ? "להדליק את הבמה" : r.stills ? "להפקות" : full(r) ? "לעבודות" : "דברו איתי"}</a></div>
</div></section>`; }).join(""));

/* ---------- קו שהופך לקו ---------- */
const PTS = 140, probe = document.createElementNS(NS, "path");
function points(src) {
  const o = typeof src === "string" ? { d: src, x: 0, y: 0, s: 1 } : src; probe.setAttribute("d", o.d);
  const L = probe.getTotalLength(), a = new Float32Array(PTS * 2);
  for (let i = 0; i < PTS; i++) { const p = probe.getPointAtLength(L * i / (PTS - 1)); a[i * 2] = p.x * o.s + o.x; a[i * 2 + 1] = p.y * o.s + o.y; }
  return a;
}
const scenes = SCENES.map(s => {
  const el = $("#s-" + s.id), svg = el.querySelector("svg"), g = svg.appendChild(document.createElementNS(NS, "g"));
  const lines = s.lines.map(([a, b, fa = "none", fb = "none"]) => { const p = g.appendChild(document.createElementNS(NS, "path")); p.setAttribute("stroke-linejoin", "round"); return { p, a: points(a), b: points(b), fa, fb }; });
  return { el, g, lines, stop: el.querySelector(".stop"), last: -1 };
});
function draw(s, m) {
  if (Math.abs(m - s.last) < .0005) return; s.last = m;
  s.lines.forEach((l, k) => {
    const t = ease(m * 1.35 - k / s.lines.length * .35), swirl = Math.sin(t * Math.PI) * 34; let d = "";
    for (let i = 0; i < PTS; i++) { const w = i / PTS * 6.28 + k; d += (i ? "L" : "M") + (mix(l.a[i * 2], l.b[i * 2], t) + Math.cos(w) * swirl).toFixed(1) + "," + (mix(l.a[i * 2 + 1], l.b[i * 2 + 1], t) + Math.sin(w) * swirl).toFixed(1); }
    l.p.setAttribute("d", d); l.p.setAttribute("stroke-width", mix(4, 7, t));
    l.p.setAttribute("fill", t < .5 ? l.fa : l.fb); l.p.setAttribute("fill-opacity", l.fa === l.fb ? 1 : Math.abs(t * 2 - 1));
  });
}

/* ---------- גלילה ---------- */
const hero = $("#top"), heroPin = $("#heroPin"), slot = $("#slot"), mem = $("#mem");
let born = performance.now();
function heroFrame() {
  const H = innerHeight, Wd = heroPin.clientWidth, p = cl(scrollY / (hero.offsetHeight - H));
  const s = ease(p / .34), z = ease((p - .4) / .36), fs = parseFloat(getComputedStyle(slot).fontSize);
  const right = slot.parentElement.getBoundingClientRect(), maxW = Math.max(1, slot.getBoundingClientRect().right - Wd * .06) / fs;
  slot.style.width = mix(.539, Math.max(.539, Math.min(maxW, 5)), s) + "em";
  const r = slot.getBoundingClientRect(), t = fs * .15 * (1 + z * 1.4), top = heroPin.getBoundingClientRect().top;
  mem.style.cssText = `left:${mix(r.left, -t * 1.5, z)}px;top:${mix(r.top - top, -t * 1.5, z)}px;width:${mix(r.width, Wd + t * 3, z)}px;height:${mix(r.height, H + t * 3, z)}px;border-width:${t * .887}px ${t}px;--fill:${ease((p - .2) / .3)}`;
  $("#logo").style.opacity = $("#slogan").style.opacity = 1 - cl((p - .45) / .2);
  const q = ease((p - .72) / .12); $("#through").style.cssText = `opacity:${q};transform:translateY(${(1 - q) * 40}px)`;
}
const mark = $(".top a");
function frame(now) {
  heroFrame(); const H = innerHeight; mark.classList.toggle("hide", scrollY < hero.offsetHeight * .4);
  for (const s of scenes) {
    const b = s.el.getBoundingClientRect(); if (b.bottom < -50 || b.top > H + 50) continue;
    let p = cl(-b.top / (b.height - H)), m = cl((p - .12) / .46); if (calm) m = m > .4 ? 1 : 0;
    draw(s, m); const e = ease(m), st = s.el.style;
    if (!s.o || s.w !== innerWidth || s.h !== H) { const c = s.stop.getBoundingClientRect(), pin = s.el.firstElementChild.getBoundingClientRect(); s.o = 1; s.w = innerWidth; s.h = H; st.setProperty("--x", c.left + c.width / 2 - pin.left + "px"); st.setProperty("--y", c.top + c.height / 2 - pin.top + "px"); }
    st.setProperty("--r", ease((m - .1) / .75) * 150 + "vmax"); st.setProperty("--m", e); st.setProperty("--w", ease((m - .68) / .32));
    s.el.classList.toggle("dream", m > .55); s.stop.setAttribute("aria-label", m > .55 ? "לחזור למציאות" : "להפוך לחלום");
    if (!calm) s.g.setAttribute("transform", `translate(0 ${Math.sin(now / 1100) * 11 * e}) rotate(${Math.sin(now / 1700) * 2.6 * e} 300 300)`);
  }
}
function loop(now) { if ($("#case").hidden || !$("#case").classList.contains("open")) frame(now); requestAnimationFrame(loop); }
const goTo = (s, k) => scrollTo({ top: s.el.offsetTop + (s.el.offsetHeight - innerHeight) * k, behavior: calm ? "auto" : "smooth" });
scenes.forEach(s => s.stop.onclick = () => goTo(s, s.el.classList.contains("dream") ? 0 : .8));

/* ---------- תיק עבודות ---------- */
const box_ = $("#case"), site = $("#site");
const by = c => c ? `<p class="by">${c}</p>` : "";
const work = (w, c) => {
  const go = w.link ? `href="${w.link}" target="_blank" rel="noopener"` : "", film = w.link?.includes("youtube"), tri = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 10L88 50L22 90Z"/></svg>`, pic = w.img ? `<img src="../images/${w.img}.jpg" alt="${film ? "תמונה מתוך" : w.img.startsWith("graphic") ? "עיצוב" : "צילום מסך"}: ${w.t}">${film ? `<b class="play">${tri}</b>` : ""}` : tri, cls = `shot${w.img ? "" : " plain"}`;
  return `<article class="work">${w.video ? `<div class="shot"><video controls preload="none" playsinline poster="../images/${w.img}.jpg" src="../videos/${w.video}.mp4" aria-label="${w.t}"></video></div>` : go ? `<a class="${cls}" ${go} tabindex="-1" aria-hidden="true">${pic}</a>` : `<div class="${cls}">${pic}</div>`}
  <div><h3>${w.t}</h3><p>${w.d}</p>${by(c)}${go ? `<a class="live" ${go}>${w.go || (film ? "לצפייה בסרטון" : "לאתר החי")}</a>` : ""}</div></article>`;
};
const works = (l, c) => !l.length ? "" : `<div class="works${l.length === 1 ? " one" : ""}${l.some(w => w.video) ? " film" : ""}" style="${l.length === 3 ? "--n:var(--three,3)" : ""}">${l.map(w => work(w, c)).join("")}</div>`;
const star = (w, c) => `<section class="star"><div class="screen"><video preload="none" playsinline poster="../images/${w.img}.jpg" src="../videos/${w.video}.mp4" aria-label="${w.t}"></video><button class="start" aria-label="לצפייה: ${w.t}"><b class="play"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 10L88 50L22 90Z"/></svg></b></button></div><h3>${w.t}</h3><p>${w.d}</p>${by(c)}</section>`;
/* כל בקשה לתוכן "לנשים בלבד" נפתחת כמייל מוכן לנעה */
const mail = (subject, body) => `mailto:noagk10@gmail.com?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}`;
const women = l => `<section class="women"><h3>לנשים בלבד</h3><p>את הסרטונים האלה אני שולחת לנשים, בפנייה אישית.</p><ul>${l.map(w => `<li><b>${w.t}</b>${w.d ? `<span>${w.d}</span>` : ""}<a href="${mail(`בקשת צפייה: ${w.t}`, `שלום נעה, אשמח לצפות בסרטון "${w.t}"`)}" aria-label="לבקשת צפייה: ${w.t}">לבקשת צפייה</a></li>`).join("")}</ul></section>`;
const says = ([a, b, c]) => `<section class="says"><p>${a}</p><p><b>${b}</b> <b class="mine">${c}</b></p></section>`;
const still = (f, t) => f.startsWith("lock-") ? `<a class="lock" href="${mail(`בקשה לתמונות: ${t}`, `שלום נעה, אשמח לראות את התמונות מתוך "${t}"`)}" aria-label="${t}: לנשים בלבד, בקשו ממני בפרטי"><img src="../images/${f}.jpg" alt="" loading="lazy"><span><b>לנשים בלבד</b>בקשו ממני בפרטי</span></a>` : `<img src="../images/${f}.jpg" alt="מתוך: ${t}" loading="lazy">`;
const stills = r => `<section class="stills"><div>${r.stills.map(([f, t]) => still(f, t)).join("")}</div></section>${r.also ? `<section class="also"><h3>הפקות שהשתתפתי בהן</h3>${r.also.map(w => `<h4>${w.t}<span>${w.d}</span></h4><div style="--k:${w.s.length}">${w.s.map(f => still(f, w.t)).join("")}</div>`).join("")}</section>` : ""}<section class="more"><p>${r.more.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}</p></section>`;
const stage = () => `<div class="stage">${[2, 1, 0, -1, -2].map((a, i) => `<button class="lamp${i % 2 ? "" : " on"}" style="--a:${a * 9}deg" aria-pressed="${i % 2 === 0}" aria-label="פנס ${i + 1}"></button>`).join("")}</div>`;
let from = null, was = 0;
function route() {
  const i = SCENES.findIndex(s => "#" + s.id === location.hash && full(room(s.id)));
  if (i < 0) {
    if (box_.hidden) return;
    box_.querySelectorAll("video").forEach(v => v.pause());
    box_.classList.remove("open"); site.inert = false; document.documentElement.style.overflow = "";
    scrollTo({ top: scenes[was].el.offsetTop + (scenes[was].el.offsetHeight - innerHeight) * .8, behavior: "instant" });
    setTimeout(() => { if (!box_.classList.contains("open")) box_.hidden = true; }, calm ? 0 : 650);
    from?.focus({ preventScroll: true }); return;
  }
  was = i; const r = room(SCENES[i].id), n = [...SCENES.slice(i + 1), ...SCENES.slice(0, i)].find(s => full(room(s.id))); from = scenes[i].el.querySelector(".go");
  box_.innerHTML = `<header class="bar"><a class="back" href="#back">חזרה לחלום</a><a href="#${n.id}">הבא: ${room(n.id).name}</a></header>
    <div class="head"><h2 id="caseTitle" tabindex="-1">${r.name}</h2><p class="lead">${r.lead}</p></div>${r.says ? says(r.says) : ""}${r.works.filter(w => w.star).map(w => star(w, r.credit)).join("")}${r.stage ? stage() : works(r.works.filter(w => !w.star), r.credit)}${r.stills ? stills(r) : ""}${r.women ? women(r.women) : ""}
    <footer><a href="https://wa.me/972548569820" target="_blank" rel="noopener">יש לכם חלום? דברו איתי</a><a href="cv.html">קורות חיים</a><a href="#${n.id}">הבא: ${room(n.id).name}</a></footer>`;
  box_.hidden = false; box_.scrollTop = 0; box_.offsetWidth; box_.classList.add("open"); site.inert = true; document.documentElement.style.overflow = "hidden";
  $("#caseTitle").focus({ preventScroll: true });
}
box_.onclick = e => { const b = e.target.closest(".start"); if (b) { const v = b.previousElementSibling; v.controls = true; v.play(); v.focus({ preventScroll: true }); b.remove(); } const l = e.target.closest(".lamp"); if (l) l.setAttribute("aria-pressed", l.classList.toggle("on")); };
addEventListener("keydown", e => { if (e.key === "Escape" && !box_.hidden) location.hash = "back"; });
addEventListener("hashchange", route);
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(() => { document.body.classList.add("on"); route(); requestAnimationFrame(loop); });
