import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Kit } from "./kit.js";
import * as BUILDINGS from "./buildings.js";

const B = BUILDINGS[document.body.dataset.building], $ = (s) => document.querySelector(s);
const EYE = 1.6, calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), canvas = $("#view");

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); }
catch { $("#loading").innerHTML = "<p>This browser can't show 3D. Try a current version of Chrome, Edge, Safari or Firefox.</p>"; throw new Error("WebGL unavailable"); }
let ratio = Math.min(devicePixelRatio, touch ? 1.6 : 2);
renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .08, 500);
scene.fog = new THREE.Fog(0xd4e2ea, 120, 290);

/* sky, painted once and reused for reflections */
{
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d"), s = g.createLinearGradient(0, 0, 0, 1024);
  s.addColorStop(0, "#3f78b4"); s.addColorStop(.3, "#7fb0d6"); s.addColorStop(.47, "#d3e4ee"); s.addColorStop(.5, "#e6ecec"); s.addColorStop(.52, "#b9bfae"); s.addColorStop(1, "#8a8d78"); g.fillStyle = s; g.fillRect(0, 0, 2048, 1024);
  let q = 3; const r = () => (q = q * 16807 % 2147483647) / 2147483647; g.filter = "blur(9px)";
  for (let i = 0; i < 26; i++) { const x = r() * 2048, y = 190 + r() * 250, w = 60 + r() * 150; for (let j = 0; j < 9; j++) { g.fillStyle = `rgba(255,255,255,${.07 + r() * .13})`; g.beginPath(); g.ellipse(x + (r() - .5) * w * 1.8, y + (r() - .5) * 20, w * (.3 + r() * .5), 8 + r() * 16, 0, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
  const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromEquirectangular(t).texture; scene.environmentIntensity = .62;
}
const kit = new Kit(); B.build(kit); kit.finish(scene);
const sun = new THREE.DirectionalLight(0xfff0d8, 3.1); sun.position.set(...B.sun); sun.castShadow = true;
{ const s = Math.max(20, B.tall * .85), c = sun.shadow.camera; Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 130 }); sun.shadow.mapSize.setScalar(touch ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.target.position.set(0, B.tall * .4, 0); scene.add(sun, sun.target); }
scene.add(new THREE.HemisphereLight(0xeaf3ff, 0xb9a88e, .75));
const bulbs = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffe0b8, 0, 7, 1.7); scene.add(l); return l; });

/* ---- movement and route finding ---- */
const levelY = (n) => B.levels.find((l) => l.n === n).y;
const nodes = {}; for (const r of B.rooms) nodes[r.id] = { x: r.pos[0], z: r.pos[1], y: levelY(r.level) }; for (const [k, v] of Object.entries(B.nodes)) nodes[k] = { x: v[0], z: v[1], y: levelY(v[2]) };
const links = {}; for (const id in nodes) links[id] = []; for (const e of B.edges.split(" ")) { const [a, b] = e.split("-"); links[a].push(b); links[b].push(a); }
const free = (x, z, y, r = .2) => !kit.solids.some((s) => s.y0 < y + 1.5 && s.y1 > y + .3 && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r);
const clear = (a, b, r = .2) => { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / .08); for (let i = 0; i <= n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, a.y, r)) return false; return true; };
const isLift = (a, b) => nodes[a].x === nodes[b].x && nodes[a].z === nodes[b].z && nodes[a].y !== nodes[b].y;
function route(from, goal) {
  if (Math.abs(from.y - nodes[goal].y) < .1 && clear(from, nodes[goal])) return [nodes[goal]];
  const dist = {}, prev = {}, open = new Set(Object.keys(nodes)); for (const id in nodes) { const n = nodes[id]; dist[id] = Math.abs(n.y - from.y) < .3 && clear(from, n, .12) ? Math.hypot(n.x - from.x, n.z - from.z) : Infinity; }
  if (Object.values(dist).every((d) => d === Infinity)) return null;
  while (open.size) { let u; for (const id of open) if (!u || dist[id] < dist[u]) u = id; if (dist[u] === Infinity || u === goal) break; open.delete(u); for (const v of links[u]) { const d = dist[u] + Math.hypot(nodes[u].x - nodes[v].x, nodes[u].z - nodes[v].z) + (isLift(u, v) ? 3 : 0); if (d < dist[v]) { dist[v] = d; prev[v] = u; } } }
  if (dist[goal] === Infinity) return null; const ids = [goal]; while (prev[ids[0]]) ids.unshift(prev[ids[0]]);
  return ids.map((id, i) => ({ ...nodes[id], lift: i > 0 && isLift(ids[i - 1], id) }));
}
const P = { x: nodes.gate.x, y: 0, z: nodes.gate.z, yaw: 0, pitch: 0 };
let mode = "outside", walk = null, tour = null, cut = 0, dirty = 3, here = null, turn = null, pan = null;
const yawTo = (x, z) => Math.atan2(-(x - P.x), -(z - P.z)), near = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d; };
const roomOf = (id) => B.rooms.find((r) => r.id === id);
const fade = (label) => new Promise((done) => { $("#fade").textContent = label || ""; $("#fade").classList.add("on"); setTimeout(() => { done(); setTimeout(() => $("#fade").classList.remove("on"), label ? 650 : 120); }, 330); });

const orbit = new OrbitControls(cam, canvas); Object.assign(orbit, { enableDamping: true, dampingFactor: .07, maxPolarAngle: 1.5, minDistance: 6, maxDistance: 92, enablePan: false, autoRotateSpeed: .55 });
orbit.addEventListener("start", () => { orbit.autoRotate = false; });

function layers(max) { for (const [o, g] of kit.groups) g.visible = o <= max; renderer.shadowMap.needsUpdate = true; dirty = 4; }
function setMode(m, opt = {}) {
  mode = m; walk = null; if (m !== "walk") stopTour(); document.body.dataset.mode = m;
  document.querySelectorAll("[data-go]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.go === m));
  orbit.enabled = m !== "walk"; const portrait = innerWidth < innerHeight, far = portrait ? (m === "cut" ? 1.75 : B.tall > 10 ? 1.5 : 2.15) : 1;
  if (m === "outside") { layers(999); const [t, f] = [B.orbit.target, B.orbit.from]; orbit.target.set(...t); cam.position.set(t[0] + (f[0] - t[0]) * far, t[1] + (f[1] - t[1]) * far, t[2] + (f[2] - t[2]) * far); orbit.autoRotate = !calm.matches; }
  if (m === "cut") { const l = B.levels.find((l) => l.n === (opt.level ?? cut)) || B.levels[0]; cut = l.n; layers(l.n); orbit.autoRotate = false; orbit.target.set((l.box[0] + l.box[2]) / 2, l.y + .5, (l.box[1] + l.box[3]) / 2); cam.position.set(orbit.target.x + 3, l.y + 19 * far, orbit.target.z + 14.5 * far); }
  if (m === "walk") { layers(999); }
  resize(); panel(); dirty = 4;
}
function place(id) { const r = roomOf(id); Object.assign(P, nodes[id]); P.yaw = yawTo(...r.look); P.pitch = -.06; }
async function goTo(id, keep) {
  if (!keep) stopTour(); const r = roomOf(id); turn = null;
  if (mode !== "walk") { await fade(); setMode("walk"); place(id); arrive(r); return; }
  const path = route(P, id);
  if (!path || calm.matches) { await fade(); place(id); arrive(r); return; }
  start(path, r);
}
function start(path, r) { const pts = [{ x: P.x, y: P.y, z: P.z }, ...path]; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); walk = { pts, i: 1, room: r, speed: 0, max: clamp(len / 5.5, 1.9, 3.6), wait: false }; turn = null; }
function arrive(r) { if (r) { const y = near(P.yaw, yawTo(...r.look)); turn = { yaw: y, pitch: -.06 }; } if (tour) { tour.hold = performance.now() + (r && r.id === "gate" ? 1800 : 4200); pan = { from: null }; } dirty = 4; }
function startTour() { tour = { list: B.tour.split(" "), n: 0, hold: 0 }; $("#tour").textContent = "Stop tour"; $("#tour").setAttribute("aria-pressed", "true"); const begin = () => { place("gate"); arrive(roomOf("gate")); }; if (mode !== "walk") fade().then(() => { setMode("walk"); begin(); }); else fade().then(begin); }
function stopTour() { if (!tour) return; tour = null; pan = null; $("#tour").textContent = "Guided tour"; $("#tour").setAttribute("aria-pressed", "false"); }

/* ---- interface ---- */
document.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { const m = b.dataset.go; if (m === "walk") { if (mode !== "walk") goTo("gate"); } else fade().then(() => setMode(m)); }));
$("#tour").addEventListener("click", () => (tour ? stopTour() : startTour()));
const list = $("#rooms"), tabs = $("#levels"), map = $("#map"), labels = $("#labels"), btns = {};
for (const l of B.levels) {
  const h = document.createElement("h3"); h.textContent = l.name; list.append(h);
  const t = document.createElement("button"); t.textContent = l.name; t.dataset.level = l.n; t.addEventListener("click", () => fade().then(() => setMode("cut", { level: l.n }))); tabs.append(t);
  for (const r of B.rooms.filter((r) => r.level === l.n)) { const b = document.createElement("button"); b.textContent = r.name; b.addEventListener("click", () => goTo(r.id)); list.append(b); btns[r.id] = b; const s = b.cloneNode(true); s.addEventListener("click", () => goTo(r.id)); labels.append(s); r.tag = s; }
}
let mapLevel = null, dot;
function drawMap(n) {
  if (mapLevel === n) return; mapLevel = n; const l = B.levels.find((l) => l.n === n), [a, b, c, d] = l.box;
  map.setAttribute("viewBox", `${a - .6} ${b - .6} ${c - a + 1.2} ${d - b + 1.2}`); map.replaceChildren(); const S = (t, o) => { const e = document.createElementNS("http://www.w3.org/2000/svg", t); for (const k in o) e.setAttribute(k, o[k]); map.append(e); return e; };
  for (const r of B.rooms) if (r.level === n && r.rect) { const [x0, z0, x1, z1] = r.rect, e = S("rect", { x: x0, y: z0, width: x1 - x0, height: z1 - z0 }); e.dataset.id = r.id; e.addEventListener("click", () => goTo(r.id)); const ti = document.createElementNS("http://www.w3.org/2000/svg", "title"); ti.textContent = r.name; e.append(ti); }
  dot = S("path", { d: "M0 -.75L.5 .5L0 .22L-.5 .5Z", class: "dot" });
}
function panel() {
  tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", mode === "cut" && +b.dataset.level === cut)); here = undefined; caption();
}
function caption() {
  let r = null; if (mode === "walk") { r = B.rooms.find((r) => r.rect && Math.abs(levelY(r.level) - P.y) < .4 && P.x > r.rect[0] && P.x < r.rect[2] && P.z > r.rect[1] && P.z < r.rect[3]) || B.rooms.filter((r) => !r.rect && Math.abs(P.y) < .4).sort((a, b) => Math.hypot(a.pos[0] - P.x, a.pos[1] - P.z) - Math.hypot(b.pos[0] - P.x, b.pos[1] - P.z))[0] || null; if (P.y > .4 && !B.levels.some((l) => Math.abs(l.y - P.y) < .4)) r = here || null; }
  if (r === here) return; here = r; for (const id in btns) btns[id].toggleAttribute("aria-current", r?.id === id); map.querySelectorAll("rect").forEach((e) => e.classList.toggle("on", e.dataset.id === r?.id));
  if (r) btns[r.id].parentElement.scrollTo?.({ left: btns[r.id].offsetLeft - 60, top: btns[r.id].offsetTop - 160, behavior: "smooth" });
  document.body.classList.remove("quiet"); $("#where").textContent = r ? r.name : mode === "cut" ? B.levels.find((l) => l.n === cut).name : B.name; $("#note").textContent = r ? r.note : mode === "cut" ? "The floors above are lifted off. Drag to turn it, or pick a room to step inside." : "Drag to look around the building. " + (matchMedia("(pointer:coarse)").matches ? "Pinch" : "Scroll") + " to come closer.";
}

/* look by dragging, move by clicking the floor or with the keyboard */
let drag = null; const keys = new Set(), ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitAt = new THREE.Vector3();
canvas.addEventListener("pointerdown", (e) => { if (mode !== "walk") return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved > 5) { stopTour(); turn = null; const k = touch ? .0052 : .0036; P.yaw += dx * k; P.pitch = clamp(P.pitch + dy * k, -1.2, 1.1); if (walk) walk.free = true; dirty = 2; } });
canvas.addEventListener("pointercancel", () => { drag = null; });
canvas.addEventListener("pointerup", (e) => {
  if (!drag) return; const tap = drag.moved <= 6; drag = null; if (!tap) return; stopTour(); const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); ground.constant = -P.y;
  let dx = ray.ray.direction.x, dz = ray.ray.direction.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const reach = ray.ray.intersectPlane(ground, hitAt) ? Math.min(9, Math.hypot(hitAt.x - P.x, hitAt.z - P.z)) : 5; let d = 0; while (d + .1 <= reach && free(P.x + dx * (d + .1), P.z + dz * (d + .1), P.y, .26)) d += .1;
  if (d > .3) { start([{ x: P.x + dx * d, y: P.y, z: P.z + dz * d }], null); walk.free = true; const el = $("#pulse"); el.style.left = e.clientX + "px"; el.style.top = e.clientY + "px"; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }
});
const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
addEventListener("keydown", (e) => { if (mode !== "walk" || typing(e) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) { keys.add(k); stopTour(); walk = null; turn = null; e.preventDefault(); } });
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());

function heightAt(x, z, y) { for (const s of kit.stairs) if (x > s.x0 - .1 && x < s.x1 + .1) { const t = (z - s.zLow) / (s.zHigh - s.zLow); if (t > 0 && t < 1) return s.y0 + (s.y1 - s.y0) * t; } return B.levels.reduce((b, l) => Math.abs(l.y - y) < Math.abs(b - y) ? l.y : b, 1e9); }
function step(dt) {
  if (walk && !walk.wait) {
    const w = walk, t = w.pts[w.i];
    if (t.lift) { w.wait = true; const label = t.y > P.y ? `Up to ${B.levels.find((l) => l.y === t.y).name.toLowerCase()}` : `Down to ${B.levels.find((l) => l.y === t.y).name.toLowerCase()}`; fade(label).then(() => { if (walk !== w) return; Object.assign(P, { x: t.x, y: t.y, z: t.z }); if (++w.i >= w.pts.length) { walk = null; arrive(w.room); } else { P.yaw = yawTo(w.pts[w.i].x, w.pts[w.i].z); w.wait = false; } dirty = 4; }); return; }
    let left = Math.hypot(t.x - P.x, t.z - P.z); for (let i = w.i + 1; i < w.pts.length && !w.pts[i].lift; i++) left += Math.hypot(w.pts[i].x - w.pts[i - 1].x, w.pts[i].z - w.pts[i - 1].z);
    w.speed = Math.min(w.max, w.speed + dt * 4, Math.max(.35, left * 2.2)); let go = w.speed * dt;
    while (go > 0 && w.i < w.pts.length && !w.pts[w.i].lift) { const q = w.pts[w.i], d = Math.hypot(q.x - P.x, q.z - P.z); if (d <= go + .001) { P.x = q.x; P.z = q.z; go -= d; w.i++; } else { P.x += (q.x - P.x) / d * go; P.z += (q.z - P.z) / d * go; go = 0; } }
    P.y = heightAt(P.x, P.z, P.y);
    if (w.i >= w.pts.length) { walk = null; arrive(w.room); } else if (!w.free) { let a = 1.3, x = P.x, z = P.z; for (let i = w.i; i < w.pts.length && a > 0 && !w.pts[i].lift; i++) { const q = w.pts[i], d = Math.hypot(q.x - x, q.z - z); if (d > a) { x += (q.x - x) / d * a; z += (q.z - z) / d * a; a = 0; } else { x = q.x; z = q.z; a -= d; } } if (Math.hypot(x - P.x, z - P.z) > .25) P.yaw += (near(P.yaw, yawTo(x, z)) - P.yaw) * Math.min(1, dt * 4.2); P.pitch += (-.05 - P.pitch) * Math.min(1, dt * 3); }
    dirty = 2;
  }
  if (keys.size) {
    const f = (keys.has("w") || keys.has("arrowup")) - (keys.has("s") || keys.has("arrowdown")), s = keys.has("d") - keys.has("a"), r = (keys.has("q") || keys.has("arrowleft")) - (keys.has("e") || keys.has("arrowright")); P.yaw += r * dt * 1.7; const n = Math.hypot(f, s) || 1, v = 2.8 * dt / n, sx = Math.sin(P.yaw), cz = Math.cos(P.yaw), mx = (-sx * f + cz * s) * v, mz = (-cz * f - sx * s) * v;
    if (free(P.x + mx, P.z, P.y)) P.x += mx; if (free(P.x, P.z + mz, P.y)) P.z += mz; P.x = clamp(P.x, -30, 30); P.z = clamp(P.z, -13, 19.5); P.y = heightAt(P.x, P.z, P.y); dirty = 2;
  }
  if (turn && !walk) { P.yaw += (turn.yaw - P.yaw) * Math.min(1, dt * 3.2); P.pitch += (turn.pitch - P.pitch) * Math.min(1, dt * 3); if (Math.abs(turn.yaw - P.yaw) < .003) turn = null; dirty = 2; }
  if (tour && !walk && tour.hold) { const now = performance.now(); if (!turn && !calm.matches) { P.yaw += dt * .09; dirty = 2; } if (now > tour.hold) { tour.hold = 0; if (++tour.n >= tour.list.length) stopTour(); else goTo(tour.list[tour.n], true); } }
}
function lights() { const inside = mode === "walk"; const L = inside ? [...kit.lamps].filter((l) => l.y > P.y && l.y < P.y + 3.4).sort((a, b) => a.distanceToSquared(cam.position) - b.distanceToSquared(cam.position)) : []; bulbs.forEach((b, i) => { if (L[i]) { b.position.copy(L[i]); b.intensity = 5.5; } else b.intensity = 0; }); }
function tags() { const w = innerWidth, h = innerHeight, v = new THREE.Vector3(); for (const r of B.rooms) { const show = mode === "cut" && r.level === cut && r.rect; r.tag.hidden = !show; if (!show) continue; v.set((r.rect[0] + r.rect[2]) / 2, levelY(r.level) + 1.2, (r.rect[1] + r.rect[3]) / 2).project(cam); r.tag.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; } }
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = mode === "walk" ? (w < h ? 82 : 68) : 42; if (mode !== "walk" && w > 800 && h > 560) cam.setViewOffset(w, h, -140, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); dirty = 4; }
addEventListener("resize", resize);

let last = performance.now(), slow = 0; const was = new THREE.Matrix4();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), real = now - last; last = now;
  if (mode === "walk") { step(dt); cam.position.set(P.x, P.y + EYE, P.z); cam.rotation.set(P.pitch, P.yaw, 0, "YXZ"); caption(); drawMap(B.levels.reduce((b, l) => Math.abs(l.y - P.y) < Math.abs(b.y - P.y) ? l : b).n); dot.setAttribute("transform", `translate(${P.x} ${P.z}) rotate(${-P.yaw * 180 / Math.PI})`); map.querySelectorAll("rect").forEach((e) => e.classList.toggle("on", e.dataset.id === here?.id)); }
  else orbit.update(dt);
  cam.updateMatrixWorld(); if (!was.equals(cam.matrixWorld)) { was.copy(cam.matrixWorld); dirty = Math.max(dirty, 2); }
  if (dirty > 0) { dirty--; lights(); tags(); renderer.render(scene, cam); if (real > 45) { if (++slow > 25 && ratio > .8) { ratio = Math.max(.75, ratio * .75); renderer.setPixelRatio(ratio); resize(); slow = 0; } } else slow = Math.max(0, slow - 1); }
}
setMode("outside"); renderer.compile(scene, cam); requestAnimationFrame((t) => { frame(t); $("#loading").classList.add("done"); document.body.classList.add("ready"); });
const want = new URLSearchParams(location.search); if (want.get("room") && roomOf(want.get("room"))) goTo(want.get("room")); else if (want.get("view") === "cut") setMode("cut", { level: +(want.get("level") || B.levels[0].n) });

// used by the automated checks
$("#view").addEventListener("pointermove", (e) => { if (e.buttons) document.body.classList.add("quiet"); }); // phones: shrink the caption while looking around
window.__walk = { P, B, goTo, setMode, startTour, get state() { return { mode, walking: !!walk, here: here?.id, x: P.x, y: P.y, z: P.z, tris: renderer.info.render.triangles, calls: renderer.info.render.calls }; }, check() { const bad = []; for (const e of B.edges.split(" ")) { const [a, b] = e.split("-"), p = nodes[a], q = nodes[b]; if (Math.abs(p.y - q.y) > .1) continue; if (!clear(p, q, .18)) bad.push(e); } for (const r of B.rooms) for (const s of B.rooms) if (r !== s && !route(nodes[r.id], s.id)) bad.push(`no route ${r.id}>${s.id}`); return bad; } };
