// 360° photo walkthrough: one full-screen quad, one photograph at a time. No libraries.
// Photos are level equirectangular images; the centre looks along -z of the plan, +x is to the right.
const V = document.documentElement.dataset.v, $ = (s) => document.querySelector(s);
const SPOTS = JSON.parse($("#spots").textContent), EYE = 1.5;
const canvas = $("#view"), pins = $("#pins"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
const fail = (msg) => { $("#loading").hidden = false; $("#loading p").textContent = msg; };
if (!gl) fail("This browser can't show the 360° view. The still pictures are on the main page.");
else start();

function start() {
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE), saver = navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType || "");
  const big = !saver && max >= 5120 && Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio, 2) > 1300 && matchMedia("(pointer:fine)").matches;
  const url = (id, size) => `pano/${id}-${size}.webp?v=${V}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  let prog, U;
  function setup() {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform float mixv,za,zb;uniform vec2 f;uniform vec4 r;
      vec3 look(sampler2D t,float z){vec3 d=normalize(vec3(v*f/z,-1.));d=vec3(d.x,d.y*r.y-d.z*r.x,d.y*r.x+d.z*r.y);d=vec3(d.x*r.w-d.z*r.z,d.y,d.x*r.z+d.z*r.w);
      return texture2D(t,vec2(atan(d.x,-d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.1415927)).rgb;}
      void main(){vec3 c=look(a,za);if(mixv>0.)c=mix(c,look(b,zb),mixv);gl_FragColor=vec4(c,1.);}`));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(["a", "b", "mixv", "za", "zb", "f", "r"].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1);
  }
  setup();

  const small = new Map(), large = new Map(), jobs = new Map(); // id -> { tex, level }
  const photo = (id) => large.get(id) || small.get(id);
  const heavy = new Map(); // large photos still downloading
  const LEVEL = { s: 0, m: 1, l: 2 };
  function load(id, size) {
    const key = id + size; if (jobs.has(key)) return jobs.get(key);
    const job = (async () => {
      const img = new Image(); img.fetchPriority = size === "s" ? "high" : "low";
      if (size !== "s") heavy.set(img, id);
      img.src = url(id, size);
      try { await img.decode(); } finally { heavy.delete(img); }
      if (size !== "s" && id !== here) { jobs.delete(key); return; } // the visitor has already left
      const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      (size === "s" ? small : large).set(id, { tex, level: LEVEL[size] }); draw();
    })();
    jobs.set(key, job); job.catch(() => { if (jobs.get(key) === job) jobs.delete(key); }); return job;
  }
  const full = big ? "l" : "m";
  // Small previews stay; only the room being viewed keeps its large photo in graphics memory.
  function trim() { for (const [id, t] of large) if (id !== here) { gl.deleteTexture(t.tex); large.delete(id); jobs.delete(id + full); } }

  let here = null, next = null, mix = 0, zoom = 1, yaw = 0, pitch = 0, vy = 0, vp = 0, queued = false, busy = false, touched = false, auto = 0;
  const spot = (id) => SPOTS.find((s) => s.id === id), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const heading = (p, q) => Math.atan2(q[0] - p[0], -(q[1] - p[1]));
  let fx = 1, fy = 1;
  function size() {
    const d = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    const wide = w > h, fov = wide ? 88 : 68, t = Math.tan(fov * Math.PI / 360);
    fx = t; fy = t * h / w; const top = Math.tan(46 * Math.PI / 180); if (fy > top) { fx *= top / fy; fy = top; }
    draw();
  }
  function draw() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  function paint() {
    queued = false; const A = photo(here); if (!A) return; const B = next && photo(next);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (B || A).tex);
    gl.uniform1f(U.mixv, B ? mix : 0); gl.uniform1f(U.za, zoom + mix * .55); gl.uniform1f(U.zb, zoom * (.86 + .14 * mix));
    gl.uniform2f(U.f, fx, fy); gl.uniform4f(U.r, Math.sin(pitch), Math.cos(pitch), Math.sin(yaw), Math.cos(yaw));
    gl.drawArrays(gl.TRIANGLES, 0, 3); place();
  }
  function place() {
    const s = spot(here), w = canvas.clientWidth, h = canvas.clientHeight, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (const el of pins.children) {
      const [x, y, z] = el.at, dx = x - s.pos[0], dy = y - EYE, dz = z - s.pos[1];
      const X = dx * cy + dz * sy, Z1 = -dx * sy + dz * cy, Y = dy * cp + Z1 * sp, Z = -dy * sp + Z1 * cp;
      const ok = Z < -.05, px = ok ? (X / -Z / fx * zoom * .5 + .5) * w : 0, py = ok ? (.5 - Y / -Z / fy * zoom * .5) * h : 0;
      el.hidden = busy || !ok || px < -40 || px > w + 40 || py < 40 || py > h - 20;
      el.style.transform = `translate(${px}px,${py}px)`;
    }
    $("#cone")?.setAttribute("transform", `translate(${s.pos[0]} ${s.pos[1]}) rotate(${yaw * 180 / Math.PI})`);
  }
  function arrive(id) {
    here = id; const s = spot(id);
    $("#where").textContent = s.name; $("#note").textContent = s.note;
    document.querySelectorAll("#rooms button").forEach((b) => b.dataset.id === id ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    pins.replaceChildren(...s.links.map((l) => { const b = document.createElement("button"); b.at = l.at; b.innerHTML = "<i></i><span></span>"; b.lastChild.textContent = l.label || spot(l.to).name; b.onclick = () => go(l.to); return b; }));
    history.replaceState(null, "", "#" + id); trim(); draw();
    [...s.links.map((l) => l.to), ...SPOTS.map((x) => x.id)].forEach((x) => load(x, "s").catch(() => {})); load(id, full).catch(() => {});
  }
  async function go(id) {
    if (busy || id === here || !spot(id)) return; busy = true; auto++; vy = vp = 0; place();
    const wait = setTimeout(() => document.body.classList.add("waiting"), 250);
    for (const [img, of] of heavy) if (of !== id) { heavy.delete(img); jobs.delete(of + full); img.src = ""; } // stop downloading the room being left
    try { await load(id, "s"); } catch { clearTimeout(wait); document.body.classList.remove("waiting"); busy = false; $("#note").textContent = "That room didn't load. Check your connection and try again."; draw(); return; }
    clearTimeout(wait); document.body.classList.remove("waiting");
    const s = spot(here), t = spot(id), link = s.links.find((l) => l.to === id);
    if (calm || !link) { yaw = heading(t.pos, t.look); pitch = t.pitch || 0; }
    else { const goal = heading(s.pos, [link.at[0], link.at[2]]); await tween(350, turn(goal)); }
    next = id; const y0 = yaw, p0 = pitch, y1 = link ? near(y0, heading(t.pos, t.look)) : y0, p1 = t.pitch || 0;
    await tween(calm ? 1 : 750, (k) => { mix = k; });
    arrive(id); next = null; mix = 0; busy = false; draw();
    const mine = ++auto; // any input from the visitor cancels this last turn
    if (link && !calm && Math.abs(y1 - y0) > .05) await tween(900, (k) => { if (mine === auto) { yaw = y0 + (y1 - y0) * k; pitch = p0 + (p1 - p0) * k; } });
  }
  const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const turn = (goal) => { const y0 = yaw, y1 = near(y0, goal), p0 = pitch; return (k) => { yaw = y0 + (y1 - y0) * k; pitch = p0 * (1 - k); }; };
  const tween = (ms, f) => new Promise((done) => { const t0 = performance.now(); const step = (t) => { const k = clamp((t - t0) / ms, 0, 1); f(k * k * (3 - 2 * k)); draw(); k < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });

  // Drag, pinch, wheel and keys
  const pts = new Map(); let held = false, gap = 0;
  const hint = () => { if (!touched) { touched = true; document.body.classList.add("used"); } };
  canvas.onpointerdown = (e) => { try { canvas.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; auto++; vy = vp = 0; gap = 0; };
  canvas.onpointermove = (e) => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * g / gap, .8, 2.2); gap = g; draw(); return; }
    if (busy) return; const k = 2 * fx / canvas.clientWidth / zoom; vy = -dx * k; vp = dy * k; yaw += vy; pitch = clamp(pitch + vp, -1.2, 1.2); hint(); draw();
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => { pts.delete(e.pointerId); gap = 0; if (!pts.size) { held = false; if (!calm) glide(); } };
  function glide() { if (held || busy || Math.abs(vy) + Math.abs(vp) < .0004) return; yaw += vy; pitch = clamp(pitch + vp, -1.2, 1.2); vy *= .92; vp *= .92; draw(); requestAnimationFrame(glide); }
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * .0012), .8, 2.2); draw(); }, { passive: false });
  canvas.onkeydown = (e) => {
    const k = e.key; if (k === "ArrowLeft") yaw -= .12; else if (k === "ArrowRight") yaw += .12; else if (k === "ArrowUp") pitch = clamp(pitch + .1, -1.2, 1.2); else if (k === "ArrowDown") pitch = clamp(pitch - .1, -1.2, 1.2); else return;
    e.preventDefault(); auto++; hint(); if (!busy) draw();
  };
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { small.clear(); large.clear(); jobs.clear(); setup(); load(here, "s").then(() => load(here, full)); });

  $("#rooms").replaceChildren(...SPOTS.map((s) => { const b = document.createElement("button"); b.textContent = s.name; b.dataset.id = s.id; b.onclick = () => go(s.id); return b; }));
  document.querySelectorAll("#map [data-id]").forEach((d) => d.addEventListener("click", () => go(d.dataset.id)));
  addEventListener("hashchange", () => go(location.hash.slice(1)));
  addEventListener("resize", size); size();
  const first = spot(location.hash.slice(1)) || SPOTS[0]; yaw = heading(first.pos, first.look); pitch = first.pitch || 0;
  load(first.id, "s").then(() => { arrive(first.id); $("#loading").hidden = true; }, () => fail("The first room didn't load. Check your connection and refresh the page."));
  window.__pano = { go, state: () => ({ here, busy, yaw, pitch, zoom, level: photo(here)?.level, textures: small.size + large.size }), look: (y, p = 0) => { auto++; yaw = y; pitch = p; draw(); } };
}
