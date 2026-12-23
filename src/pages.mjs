// Writes one walkthrough page per building.
import fs from "node:fs";
const V = "7", site = "https://ankitnathtiwari6.github.io/vinayak-enterprises/";
const pages = { villa: ["Two-storey villa", "Walk through a two-storey family villa in 3D, from the garden gate to the bedrooms."], apartments: ["Nine-storey apartments", "Walk through a nine-storey apartment building in 3D: lobby, lift and a full-floor residence."], office: ["Glass office building", "Walk through a five-storey office building in 3D: reception, workspace, meeting room and roof terrace."] };
for (const [id, [name, desc]] of Object.entries(pages)) fs.writeFileSync(new URL(`../walkthrough/${id}.html`, import.meta.url), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${name}: 3D walkthrough | Vinayak Enterprises</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0d1f28">
<meta property="og:title" content="${name}: 3D walkthrough"><meta property="og:description" content="${desc}"><meta property="og:image" content="${site}img/3d-${id}.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..800&display=swap">
<link rel="stylesheet" href="viewer.css?v=${V}">
</head>
<body data-building="${id}" data-mode="outside">
<canvas id="view" tabindex="0" aria-label="3D model of the ${name.toLowerCase()}"></canvas>
<div id="labels"></div>
<header class="top">
  <a class="back" href="./">&larr;<span> All walkthroughs</span></a>
  <div class="modes"><button data-go="outside">Outside</button><button data-go="cut">Floors</button><button data-go="walk">Walk in</button><button id="tour" aria-pressed="false">Guided tour</button></div>
</header>
<aside class="side"><nav id="rooms" aria-label="Rooms"></nav><div class="mapbox"><svg id="map" role="img" aria-label="Floor plan showing where you are"></svg></div></aside>
<div id="levels" role="group" aria-label="Floors"></div>
<section class="info"><h1 id="where" aria-live="polite">${name}</h1><p id="note">${desc}</p><p class="hint"><span class="mouse">Click the floor to walk, drag to look. Arrow keys work too.</span><span class="touch">Tap the floor to walk. Drag to look.</span></p></section>
<div id="pulse"></div><div id="fade" aria-hidden="true"></div>
<div id="loading" role="status"><p>Building the ${name.toLowerCase()}</p></div>
<noscript><p style="position:fixed;inset:0;z-index:10;background:#fff;padding:40px">The 3D walkthrough needs JavaScript.</p></noscript>
<script type="module" src="app.js?v=${V}"></script>
</body>
</html>
`);
