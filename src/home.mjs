// Writes walkthrough/home.html, the 360° photo walkthrough. Positions are [x, z] in metres on the villa plan.
import fs from "node:fs";
const V = "5", site = "https://ankitnathtiwari6.github.io/vinayak-enterprises/", desc = "Look around a concept family villa in 360°: front garden, living room, kitchen, guest bedroom and bathroom.";
const spots = [
  { id: "gate", name: "Front garden", pos: [.6, 11.8], look: [.6, 0], pitch: .1, note: "White render and timber cladding, with a paved path to the door.", links: [{ to: "living", at: [.6, 1.2, 5.6], label: "Go inside" }] },
  { id: "living", name: "Living room", pos: [-3, 1.9], look: [-6.4, 3.4], note: "Full-height glass on two sides, open to the garden and pool.", links: [{ to: "kitchen", at: [-2.5, .9, -1.9] }, { to: "guest", at: [3, 1.1, .05] }, { to: "gate", at: [-2.2, 1.3, 5.5] }] },
  { id: "kitchen", name: "Kitchen", pos: [-2.7, -1.6], look: [-.4, -3.9], note: "A stone-topped island beside the dining table.", links: [{ to: "living", at: [-3, .9, 1.9] }] },
  { id: "guest", name: "Guest bedroom", pos: [4.3, 1.4], look: [7, 3.8], note: "A ground-floor bedroom with its own bathroom.", links: [{ to: "gbath", at: [6.45, 1.1, -.5] }, { to: "living", at: [3, 1.1, .05] }] },
  { id: "gbath", name: "Guest bathroom", pos: [6.45, -1.1], look: [3.8, -1.7], note: "Walk-in shower, wall-hung vanity and a tiled wall.", links: [{ to: "guest", at: [6.3, 1.2, 1] }] },
];
const rect = (a, b, c, d, cls = "room") => `<rect class="${cls}" x="${a}" y="${b}" width="${c - a}" height="${d - b}"/>`;
const map = [rect(-8, 5.5, 8, 13.4, "garden"), rect(-8, -.5, -1, 5.5), rect(-8, -5.5, 1.5, -.5), rect(-1, -.5, 3, 5.5), rect(1.5, -5.5, 3, -.5), rect(3, -.5, 8, 5.5), rect(3, -2.6, 8, -.5), rect(3, -5.5, 8, -2.6)].join("")
  + `<g id="cone"><path d="M0 0L-1.7-2.9A3.4 3.4 0 0 1 1.7-2.9Z"/></g>` + spots.map((s) => `<circle class="stop" data-id="${s.id}" cx="${s.pos[0]}" cy="${s.pos[1]}" r=".62"><title>${s.name}</title></circle>`).join("");
fs.writeFileSync(new URL("../walkthrough/home.html", import.meta.url), `<!DOCTYPE html>
<html lang="en" data-v="${V}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Family villa: 360° walkthrough | Vinayak Enterprises</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0d1f28">
<meta property="og:title" content="Family villa: 360° walkthrough"><meta property="og:description" content="${desc}"><meta property="og:image" content="${site}img/360-villa.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${site}walkthrough/home.html">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..800&display=swap">
<link rel="stylesheet" href="viewer.css?v=6"><link rel="stylesheet" href="pano.css?v=${V}">
</head>
<body>
<canvas id="view" tabindex="0" aria-label="360° view. Use the arrow keys to look around."></canvas>
<div id="pins"></div>
<header class="top"><a class="back" href="./">&larr;<span> All walkthroughs</span></a><div class="modes"><a class="model" href="villa.html">All rooms in 3D</a></div></header>
<aside class="side"><nav id="rooms" aria-label="Rooms"></nav><div class="mapbox"><svg id="map" viewBox="-8.3 -5.8 16.6 19.5" role="img" aria-label="Floor plan showing where you are">${map}</svg></div></aside>
<section class="info"><h1 id="where" aria-live="polite">Family villa</h1><p id="note">${desc}</p><p class="hint"><span class="mouse">Drag to look around. Click a white circle to move.</span><span class="touch">Drag to look around. Tap a white circle to move.</span></p></section>
<div id="loading" role="status"><p>Opening the villa</p></div>
<noscript><p style="position:fixed;inset:0;z-index:10;background:#fff;padding:40px">The 360° walkthrough needs JavaScript.</p></noscript>
<script type="application/json" id="spots">${JSON.stringify(spots)}</script>
<script type="module" src="pano.js?v=${V}"></script>
</body>
</html>
`);
