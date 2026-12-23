// CONTACT DETAILS: fill these in and the site starts using them everywhere.
// phone: "+91 98765 43210"   whatsapp: "919876543210" (digits only)   email: "office@example.com"
const CONTACT = { phone: "", whatsapp: "", email: "", address: "" };

const direct = document.getElementById("direct");
const row = (label, text, href) => {
  const p = document.createElement("p"), b = document.createElement("b");
  b.textContent = label;
  const v = document.createElement(href ? "a" : "span");
  v.textContent = text;
  if (href) v.href = href;
  p.append(b, v);
  direct.append(p);
};
if (CONTACT.phone) row("Phone", CONTACT.phone, "tel:" + CONTACT.phone.replace(/[^+\d]/g, ""));
if (CONTACT.email) row("Email", CONTACT.email, "mailto:" + CONTACT.email);
const dock = document.getElementById("dock");
const quick = (label, href) => { const a = document.createElement("a"); a.className = "btn plain"; a.href = href; a.textContent = label; dock.prepend(a); };
if (CONTACT.whatsapp) quick("WhatsApp", "https://wa.me/" + CONTACT.whatsapp);
if (CONTACT.phone) quick("Call", "tel:" + CONTACT.phone.replace(/[^+\d]/g, ""));
if (CONTACT.address) row("Office", CONTACT.address);

const canSend = CONTACT.whatsapp || CONTACT.email;
const go = document.getElementById("go"), msg = document.getElementById("msg");
if (!canSend) {
  go.textContent = "Copy project brief";
  msg.textContent = "Our phone and email will be listed here shortly. Until then, you can prepare your brief and copy it.";
}
document.getElementById("brief").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = ["Project enquiry for Vinayak Enterprises", "Name: " + f.get("name"), f.get("org") && "Organisation: " + f.get("org"),
    "Work: " + f.get("type"), "Location: " + f.get("place"), "", f.get("about")].filter((x) => x || x === "").join("\n");
  if (CONTACT.whatsapp) {
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    msg.textContent = "WhatsApp should now be open with your brief. Press send there to reach us.";
  } else if (CONTACT.email) {
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Project enquiry: " + f.get("type"))}&body=${encodeURIComponent(text)}`;
    msg.textContent = "Your email app should now be open with the brief. Press send there to reach us.";
  } else {
    try { await navigator.clipboard.writeText(text); msg.textContent = "Brief copied. It has not been sent to us yet."; }
    catch { msg.textContent = "Your browser blocked copying. Please select and copy the text from the form."; }
  }
});

const bar = document.getElementById("bar");
const contact = document.getElementById("contact");
const onScroll = () => {
  bar.classList.toggle("on", scrollY > 40);
  // Phone-only button bar: after the building story, until the form itself is in view.
  dock.classList.toggle("on", document.getElementById("story").getBoundingClientRect().bottom < innerHeight * 0.6 && contact.getBoundingClientRect().top > innerHeight * 0.75);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- The story: a building that goes up as you scroll ---------- */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tower = document.getElementById("tower");
const FLOORS = 9, FH = 30, X = 120, W = 180, G = 318; // G = ground level in the drawing
const el = (name, attrs, parent = tower) => {
  const n = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.append(n);
  return n;
};
let outline = `M${X} ${G}V${G - FLOORS * FH}H${X + W}V${G}`;
for (let i = 1; i < FLOORS; i++) outline += `M${X} ${G - i * FH}H${X + W}`;
const lines = el("path", { d: outline, class: "t-line", pathLength: 1 });
el("path", { d: `M10 ${G}H410`, class: "t-ground" });
const base = [0, 1, 2, 3].map((i) => el("path", { d: `M${X + 6 + i * 52} ${G + 22}h12v44h-12z`, class: "t-solid pop" }));
base.push(el("path", { d: `M${X - 14} ${G + 4}h${W + 28}v18h-${W + 28}z`, class: "t-solid pop" }));
const pipes = el("path", { d: `M10 ${G + 52}H${X - 30}V${G + 12}H${X - 14}`, class: "t-pipe", pathLength: 1 });
const frames = [], skins = [], wins = [];
for (let i = 0; i < FLOORS; i++) {
  const y = G - (i + 1) * FH;
  frames.push(el("path", { d: `M${X - 4} ${y}h${W + 8}v5h-${W + 8}zM${X} ${y + 5}h6v25h-6zM${X + 58} ${y + 5}h5v25h-5zM${X + 117} ${y + 5}h5v25h-5zM${X + 174} ${y + 5}h6v25h-6z`, class: "t-solid drop" }));
}
for (let i = 0; i < FLOORS; i++) {
  const y = G - (i + 1) * FH;
  skins.push(el("path", { d: `M${X} ${y + 5}h${W}v25h-${W}z`, class: "t-skin pop" }));
  for (let c = 0; c < 6; c++) {
    const w = el("rect", { x: X + 9 + c * 28, y: y + 9, width: 20, height: 16, class: "t-win" });
    wins.push({ w, floor: i, at: ((i * 7 + c * 11) % 23) / 23 });
  }
}

const story = document.getElementById("story");
const photos = [...story.querySelectorAll(".photos img")];
const chapters = [...story.querySelectorAll(".chapters article")];
const drifting = [...document.querySelectorAll("[data-drift]")];
const rising = document.querySelectorAll(".rise");
const grows = [...document.querySelectorAll(".grow")];
const N = chapters.length;

function draw() {
  const vh = innerHeight, r = story.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    const p = clamp(-r.top / (r.height - vh)) * N; // 0..N, one unit per chapter
    const now = Math.min(N - 1, Math.floor(p + 0.12));
    chapters.forEach((c, i) => c.classList.toggle("now", i === now));
    photos.forEach((img, i) => {
      const t = i ? clamp((p - i + 0.35) / 0.55) : 1; // each photo rises over the last
      img.style.clipPath = `inset(${(1 - t) * 100}% 0 0 0)`;
      img.style.transform = `scale(${1.14 - 0.14 * clamp((p - i + 0.35) / 1.35)})`;
    });
    lines.style.strokeDashoffset = 1 - clamp(0.12 + p / 0.75);
    base.forEach((b, i) => b.classList.toggle("in", p > 1 + i * 0.12));
    pipes.style.strokeDashoffset = 1 - clamp((p - 1.5) / 0.4);
    frames.forEach((f, i) => f.classList.toggle("in", p > 1.95 + (i / FLOORS) * 0.85));
    skins.forEach((s, i) => s.classList.toggle("in", p > 2.95 + (i / FLOORS) * 0.7));
    wins.forEach((o) => { o.w.classList.toggle("in", p > 3 + (o.floor / FLOORS) * 0.7); o.w.classList.toggle("lit", p > 3.95 + o.at * 0.6); });
  }
  // Measured by position: an IntersectionObserver ignores elements that are fully clipped.
  for (const n of rising) if (n.getBoundingClientRect().top < vh * 0.88) n.classList.add("seen");
  for (const d of drifting) {
    const b = d.parentElement.getBoundingClientRect();
    if (b.top < vh && b.bottom > 0) d.style.transform = `translateY(${((b.top + b.height / 2) / vh - 0.5) * -7}%) scale(1.12)`;
  }
  for (const box of grows) {
    const g = box.getBoundingClientRect();
    if (g.top >= vh || g.bottom <= 0) continue;
    const t = clamp(1 - g.top / (vh * 0.85));
    box.querySelector("h2").style.opacity = clamp((t - 0.72) / 0.2);
    box.firstElementChild.style.clipPath = `inset(${(1 - t) * 14}% ${(1 - t) * 22}%)`;
  }
}

let queued = false;
const tick = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; if (!calm.matches) draw(); }); } };
function setMotion() {
  document.documentElement.classList.toggle("move", !calm.matches);
  if (calm.matches) { [...drifting, ...grows.map((g) => g.firstElementChild), ...grows.map((g) => g.querySelector("h2"))].forEach((n) => n.removeAttribute("style")); return; }
  draw();
}
calm.addEventListener("change", setMotion);
addEventListener("scroll", tick, { passive: true });
addEventListener("resize", tick);
setMotion();
