# Vinayak Enterprises website

Static site served by GitHub Pages from `main`. No build step.

To add contact details, edit the `CONTACT` line at the top of `main.js`. Once a WhatsApp number or email is set, the enquiry form sends to it.

## 3D walkthroughs

`walkthrough/` holds one page per building. The models are defined as plain floor-plan data in `src/buildings.js`; `src/build.sh` rebuilds `walkthrough/app.js` (needs `npm i three esbuild`), and `node src/pages.mjs` regenerates the pages.
