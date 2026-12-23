// Building kit: turns simple plan data into merged, textured geometry plus collision boxes.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

let seed = 7;
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

function canvas(w, h, paint) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  paint(c.getContext("2d"), w, h); return c;
}
function tex(size, metres, paint) {
  const t = new THREE.CanvasTexture(canvas(size, size, paint));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const shade = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
function speck(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } }
const planks = (base, rows, vertical) => (g, w, h) => {
  if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); }
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const cut = rnd(.2, .8) * w;
    for (const [x, len] of [[0, cut], [cut, w - cut]]) {
      g.fillStyle = shade(base, rnd(.84, 1.12)); g.fillRect(x, r * rh, len, rh);
      for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(40,20,5,${rnd(.02, .09)})`; g.fillRect(x, r * rh + rnd(0, rh), len, rnd(1, 2.5)); }
      g.fillStyle = "rgba(25,14,5,.45)"; g.fillRect(x, r * rh, 1.5, rh);
    }
    g.fillStyle = "rgba(25,14,5,.45)"; g.fillRect(0, r * rh, w, 1.5);
  }
};
const tiles = (base, n, grout) => (g, w, h) => {
  g.fillStyle = grout; g.fillRect(0, 0, w, h); const s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade(base, rnd(.95, 1.04)); g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); }
  speck(g, w, h, 900, .025);
};
const noise = (base, a = .035, n = 5000) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speck(g, w, h, n, a); };

export function materials() {
  const M = {}, S = (n, o) => (M[n] = Object.assign(new THREE.MeshStandardMaterial({ roughness: .85, ...o }), { name: n }));
  S("wall", { color: 0xf3f0ea, roughness: .95 }); S("ceil", { color: 0xffffff, roughness: 1, emissive: 0xf4f7ff, emissiveIntensity: .2 });
  S("accent", { color: 0x5d7680, roughness: .95 }); S("clay", { color: 0xb98b6d, roughness: .95 });
  S("white", { map: tex(512, 3, noise("#efeeea", .02)) }); S("stone", { map: tex(512, 2.4, tiles("#8d8f8c", 4, "#6b6d6b")) });
  S("concrete", { map: tex(512, 3, noise("#b9bab6", .05, 9000)) }); S("dark", { color: 0x22292d, roughness: .5, metalness: .4 });
  S("clad", { map: tex(512, 1.6, planks("#a9713f", 12, true)), roughness: .7 }); S("oak", { map: tex(1024, 2.6, planks("#c39a6b", 14)), roughness: .5 });
  S("walnut", { map: tex(512, 1.6, planks("#7a4f30", 5)), roughness: .5 }); S("wood", { map: tex(512, 1.4, planks("#c8a377", 4)), roughness: .55 });
  S("marble", { map: tex(1024, 2.4, (g, w, h) => { tiles("#ebe8e2", 2, "#cfccc5")(g, w, h); for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(120,115,110,${rnd(.05, .2)})`; g.lineWidth = rnd(.6, 2.5); g.beginPath(); let x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += rnd(-20, 110), y += rnd(-60, 90)); g.stroke(); } }), roughness: .22 });
  S("tile", { map: tex(512, 1.2, tiles("#d5dcdc", 4, "#aab4b5")), roughness: .3 }); S("slate", { map: tex(512, 2.4, tiles("#5f686b", 4, "#454c4f")), roughness: .5 });
  S("carpet", { map: tex(512, 2, noise("#76848a", .1, 16000)), roughness: 1 }); S("deck", { map: tex(512, 1.8, planks("#9b7650", 12)), roughness: .75 });
  S("paver", { map: tex(512, 2.4, tiles("#bdbab2", 6, "#98958d")) }); S("grass", { map: tex(1024, 9, (g, w, h) => { g.fillStyle = "#6c8a48"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { g.fillStyle = `hsla(${rnd(72, 100)},${rnd(28, 45)}%,${rnd(24, 48)}%,.5)`; g.fillRect(rnd(0, w), rnd(0, h), 2, rnd(2, 6)); } }), roughness: 1 });
  S("road", { map: tex(512, 5, noise("#54585a", .07, 12000)), roughness: 1 });
  S("fabric", { map: tex(256, .8, noise("#d9d3c7", .06, 5000)), roughness: 1 }); S("grey", { map: tex(256, .8, noise("#7d878b", .07, 5000)), roughness: 1 });
  S("navy", { map: tex(256, .8, noise("#2c4655", .07, 5000)), roughness: 1 }); S("mustard", { map: tex(256, .8, noise("#d99b2b", .06, 5000)), roughness: 1 });
  S("linen", { map: tex(256, 1, noise("#f4f1ea", .03, 4000)), roughness: 1 }); S("leather", { color: 0x8a5230, roughness: .55 });
  S("rug", { map: tex(512, 1.6, (g, w, h) => { noise("#cfc6b6", .06, 9000)(g, w, h); g.strokeStyle = "rgba(70,80,85,.35)"; g.lineWidth = 7; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4 + w, h); g.moveTo(i * w / 4 + w, 0); g.lineTo(i * w / 4, h); g.stroke(); } }), roughness: 1 });
  S("steel", { color: 0xc4cacc, roughness: .28, metalness: .9 }); S("brass", { color: 0xc79a4b, roughness: .35, metalness: .85 });
  S("ceramic", { color: 0xffffff, roughness: .15 }); S("screen", { color: 0x0b1115, roughness: .12, metalness: .3 });
  S("mirror", { color: 0xe6eef0, roughness: .03, metalness: 1 }); S("leaf", { color: 0x55763d, roughness: 1 }); S("leaf2", { color: 0x6d8d49, roughness: 1 }); S("leaf3", { color: 0x436335, roughness: 1 });
  S("bark", { color: 0x6b5442, roughness: 1 }); S("pot", { color: 0xd9d5cc }); S("city", { color: 0xc3ccd0, roughness: 1 });
  S("glow", { color: 0xfff1d6, emissive: 0xffe2b0, emissiveIntensity: 2.2 });
  S("glass", { color: 0xcfe3ea, roughness: .04, metalness: .1, transparent: true, opacity: .17, depthWrite: false, side: THREE.DoubleSide });
  S("darkglass", { color: 0x3d5866, roughness: .07, metalness: .85 });
  S("water", { color: 0x2fa3b8, roughness: .06, metalness: .25, transparent: true, opacity: .86 });
  const soft = new THREE.CanvasTexture(canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, "rgba(0,0,0,.62)"); r.addColorStop(.6, "rgba(0,0,0,.34)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  const edge = new THREE.CanvasTexture(canvas(256, 256, (g) => { for (let i = 0; i < 34; i++) { g.strokeStyle = `rgba(20,16,12,${.3 * (1 - i / 34) ** 2})`; g.lineWidth = 1.05; g.strokeRect(i + .5, i + .5, 255 - 2 * i, 255 - 2 * i); } }));
  const flat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  M.soft = flat(soft); M.soft.name = "soft"; M.edge = flat(edge); M.edge.name = "edge";
  return M;
}

export class Kit {
  constructor() { this.M = materials(); this.bins = new Map(); this.solids = []; this.lamps = []; this.stairs = []; this.order = 0; this.m = new THREE.Matrix4(); this.y = 0; }
  put(geo, mat) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(this.m); const key = this.order + "|" + mat;
    if (!this.bins.has(key)) this.bins.set(key, []); this.bins.get(key).push(g); return g;
  }
  at(x, y, z, rot, fn) { const keep = this.m.clone(); this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z)); fn(); this.m.copy(keep); }
  // y is the underside of the box
  box(w, h, d, mat, x = 0, y = 0, z = 0) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) { const [a, b] = dims[i >> 2]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); }
    g.translate(x, y + h / 2, z); return this.put(g, mat);
  }
  soft(w, h, d, mat, x = 0, y = 0, z = 0, r = .06) { const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.05, h / 2.05, d / 2.05)); g.translate(x, y + h / 2, z); return this.put(g, mat); }
  cyl(r1, r2, h, mat, x = 0, y = 0, z = 0, n = 20) { const g = new THREE.CylinderGeometry(r1, r2, h, n); g.translate(x, y + h / 2, z); return this.put(g, mat); }
  ball(r, mat, x, y, z, sy = 1) { const g = new THREE.SphereGeometry(r, 18, 12); g.scale(1, sy, 1); g.translate(x, y, z); return this.put(g, mat); }
  shadow(w, d, x = 0, z = 0) { const g = new THREE.PlaneGeometry(w * 1.35, d * 1.35); g.rotateX(-Math.PI / 2); g.translate(x, .034, z); this.put(g, "soft"); }
  // collision footprint in local coordinates
  solid(w, d, x = 0, z = 0, h = 1.2, y = 0) { const b = new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)).applyMatrix4(this.m); this.solids.push({ x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z, y0: b.min.y, y1: b.max.y }); }
  rect(x0, z0, x1, z1, y, h, mat) { this.box(x1 - x0, h, z1 - z0, mat, (x0 + x1) / 2, y, (z0 + z1) / 2); }
  floor(x0, z0, x1, z1, mat, edge = true) { this.rect(x0, z0, x1, z1, this.y, .025, mat); if (edge) for (const y of [.03]) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, this.y + y, (z0 + z1) / 2); this.put(g, "edge"); } }

  /* Axis-aligned wall from (x1,z1) to (x2,z2). Openings use absolute positions along the wall:
     [from, to, sill, head, kind]  kind: gap | door | win | glaze | dark */
  wall(x1, z1, x2, z2, ops = [], { t = .12, h = 2.9, out = 0, ext = "white", int = "wall", trim = "dark", swing = 1 } = {}) {
    const alongX = z1 === z2, a = Math.min(alongX ? x1 : z1, alongX ? x2 : z2), b = Math.max(alongX ? x1 : z1, alongX ? x2 : z2), c = alongX ? z1 : x1, y = this.y;
    const bx = (s0, s1, y0, y1, th, off, mat) => { if (s1 - s0 < .005 || y1 - y0 < .005) return; const L = s1 - s0, m = (s0 + s1) / 2; alongX ? this.box(L, y1 - y0, th, mat, m, y + y0, c + off) : this.box(th, y1 - y0, L, mat, c + off, y + y0, m); };
    const hit = (s0, s1) => alongX ? this.solid(s1 - s0, t, (s0 + s1) / 2, c, 2, y) : this.solid(t, s1 - s0, c, (s0 + s1) / 2, 2, y);
    const seg = (s0, s1, y0, y1) => {
      if (out) { const e0 = s0 === a ? t / 2 : 0, e1 = s1 === b ? t / 2 : 0; bx(s0 - e0, s1 + e1, y0, y1, t / 2, out * t / 4, ext); bx(s0, s1, y0, y1, t / 2, -out * t / 4, int); }
      else { const e = t / 2 - .003; bx(s0 - (s0 === a ? e : 0), s1 + (s1 === b ? e : 0), y0, y1, t, 0, int); }
      if (y0 < 1 && y1 > .3) hit(s0, s1);
    };
    let s = a;
    for (const [o0, o1, sill, head, kind] of [...ops].sort((p, q) => p[0] - q[0])) {
      seg(s, o0, 0, h); seg(o0, o1, 0, sill); seg(o0, o1, head, h); s = o1; const f = .06, d = t + .05;
      if (kind !== "gap" || trim) { bx(o0, o0 + f, sill, head, d, 0, trim); bx(o1 - f, o1, sill, head, d, 0, trim); bx(o0, o1, head - f, head, d, 0, trim); }
      if (kind === "door") { const w = o1 - o0 - .14, off = swing * (w / 2 + t / 2); alongX ? this.box(.045, head - f - .02, w, "wood", o0 + .1, y + .01, c + off) : this.box(w, head - f - .02, .045, "wood", c + off, y + .01, o0 + .1); }
      if (["win", "glaze", "dark"].includes(kind)) {
        bx(o0, o1, sill, sill + f, d, 0, trim); const n = Math.max(1, Math.round((o1 - o0) / 1.5));
        for (let i = 1; i < n; i++) { const p = o0 + (o1 - o0) * i / n; bx(p - .025, p + .025, sill, head, .08, 0, trim); }
        bx(o0 + f, o1 - f, sill + f, head - f, .02, 0, kind === "dark" ? "darkglass" : "glass"); if (sill < 1) hit(o0, o1);
      }
    }
    seg(s, b, 0, h);
  }
  rail(x1, z1, x2, z2, glass = true) { const X = z1 === z2, L = Math.abs(X ? x2 - x1 : z2 - z1), x = (x1 + x2) / 2, z = (z1 + z2) / 2, y = this.y; const b = (h, t, mat, yy) => X ? this.box(L, h, t, mat, x, y + yy, z) : this.box(t, h, L, mat, x, y + yy, z); if (glass) b(.95, .02, "glass", .06); b(.05, .06, "dark", 1.02); b(.06, .06, "dark", 0); X ? this.solid(L, .08, x, z, 1.1, y) : this.solid(.08, L, x, z, 1.1, y); }
  leaf(len, tilt, rot, y, mat) { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(len * .2, .008, len / 2); g.translate(0, 0, len / 2); g.rotateX(-tilt); g.rotateY(rot); g.translate(0, y, 0); this.put(g, mat); }
  lamp(x, z, y, kind = "disc") { const keep = this.order; this.order += .5; this.at(x, y, z, 0, () => { if (kind === "disc") { this.cyl(.17, .17, .03, "glow", 0, -.03, 0); this.cyl(.2, .2, .04, "dark", 0, -.02, 0); } if (kind === "panel") this.box(1.2, .02, .3, "glow", 0, -.02, 0); }); this.order = keep; this.lamps.push(new THREE.Vector3(x, y - .5, z)); }
  tree(x, z, h = 6, r = 2) { this.at(x, 0, z, rnd(0, 6), () => { this.cyl(.09 * h / 5, .16 * h / 5, h * .55, "bark", 0, 0, 0, 8); for (let i = 0; i < 15; i++) { const g = new THREE.IcosahedronGeometry(rnd(.42, .72) * r * .75, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const n = 1 + .16 * Math.sin(p.getX(k) * 7.3 + p.getY(k) * 5.1 + i) * Math.cos(p.getZ(k) * 6.7); p.setXYZ(k, p.getX(k) * n, p.getY(k) * n, p.getZ(k) * n); } const nn = g.attributes.normal; for (let k = 0; k < p.count; k++) { const l = Math.hypot(p.getX(k), p.getY(k), p.getZ(k)); nn.setXYZ(k, p.getX(k) / l, p.getY(k) / l, p.getZ(k) / l); } const a = rnd(0, 6.28), q = rnd(0, r * .72); g.translate(Math.cos(a) * q, h * rnd(.52, .95), Math.sin(a) * q); this.put(g, ["leaf", "leaf2", "leaf3"][i % 3]); } }); }
  hedge(x0, z0, x1, z1, h = .8) { this.soft(x1 - x0, h, z1 - z0, "leaf3", (x0 + x1) / 2, 0, (z0 + z1) / 2, .14); this.solid(x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2, h); }

  finish(scene) {
    this.groups = new Map();
    for (const [key, list] of this.bins) {
      const [o, mat] = key.split("|"), order = +o; if (!this.groups.has(order)) { const g = new THREE.Group(); this.groups.set(order, g); scene.add(g); }
      const mesh = new THREE.Mesh(mergeGeometries(list), this.M[mat]); const clear = ["glass", "soft", "edge", "water", "glow"].includes(mat);
      mesh.castShadow = !clear; mesh.receiveShadow = !["glass", "soft", "edge", "glow"].includes(mat); if (mat === "glass") mesh.renderOrder = 3; if (mat === "edge" || mat === "soft") mesh.renderOrder = 1;
      this.groups.get(order).add(mesh);
    }
    this.bins.clear();
  }
}
