// Concept buildings. x = left/right, z = front (+) / back (-), metres.
import { furnish, stairs, R } from "./furniture.js";
import { rnd } from "./kit.js";
const PI = Math.PI;
const room = (id, name, level, rect, pos, look, note) => ({ id, name, level, rect, pos, look, note });

function street(k, z) { // grass, pavement and road
  k.order = 0; k.y = 0;
  k.rect(-160, -160, 160, z, -.12, .1, "grass"); k.rect(-160, z, 160, z + 2.4, -.1, .1, "paver"); k.rect(-160, z + 2.4, 160, z + 10, -.14, .1, "road"); k.rect(-160, z + 10, 160, z + 12.4, -.1, .1, "paver"); k.rect(-160, z + 12.4, 160, 160, -.12, .1, "grass");
  for (let x = -60; x < 60; x += 5) k.rect(x, z + 6.1, x + 2.4, z + 6.25, -.035, .006, "linen");
}
function skyline(k, r0, seedN = 26) { for (let i = 0; i < seedN; i++) { const a = i / seedN * PI * 2 + .1, r = rnd(r0, r0 + 40), h = rnd(10, 40), w = rnd(12, 22); k.at(Math.cos(a) * r, 0, Math.sin(a) * r, a, () => { k.box(w, h, w * .8, "city", 0, 0, 0); for (let y = 2; y < h - 1; y += 3) k.box(w + .08, 1.3, w * .8 + .08, "darkglass", 0, y, 0); }); } }

export const villa = {
  name: "Two-storey villa", orbit: { target: [-1, 2.6, 0], from: [-17, 8.5, 22] }, sun: [-16, 21, 19], tall: 8,
  levels: [{ n: 0, y: 0, name: "Ground floor", box: [-8, -5.5, 8, 5.5] }, { n: 1, y: 3.2, name: "First floor", box: [-6, -5.5, 8, 7.2] }],
  rooms: [
    room("gate", "Front garden", 0, null, [.6, 13], [.6, 0], "Arrive through the garden, with the first floor reaching out overhead."),
    room("foyer", "Entrance hall", 0, [-1, -.5, 3, 5.5], [.6, 3.4], [.9, -.5], "A tall front door opens to the stair and a clear view through the house."),
    room("living", "Living room", 0, [-8, -.5, -1, 5.5], [-2.6, .9], [-6, 4.6], "Full-height glass on two sides, opening straight to the pool terrace."),
    room("dining", "Dining", 0, [-8, -5.5, -3.5, -.5], [-4.2, -.6], [-6.2, -3.8], "Open to the living room and kitchen, so nobody cooks alone."),
    room("kitchen", "Kitchen", 0, [-3.5, -5.5, 1.5, -.5], [-3, -1.3], [-.2, -4.6], "A marble island with seating, facing the garden window."),
    room("terrace", "Pool terrace", 0, null, [-9.3, 6.3], [-13, -2], "Timber deck, loungers and an eight-metre pool."),
    room("guest", "Guest bedroom", 0, [3, -.5, 8, 5.5], [3.9, .5], [7, 3.6], "Ground-floor bedroom with its own bathroom, good for parents or visitors."),
    room("gbath", "Guest bathroom", 0, [3, -2.6, 8, -.5], [6.45, -1.1], [3.8, -2], "Walk-in shower and a warm timber vanity."),
    room("study", "Study", 0, [3, -5.5, 8, -2.6], [4, -3.95], [7.4, -4.6], "A quiet room at the back, away from the living areas."),
    room("landing", "Landing", 1, [-1, -2, 3, 5.5], [.5, .1], [.4, 5], "Daylight from the front window falls down the stair."),
    room("master", "Main bedroom", 1, [-6, -.5, -1, 5.5], [-1.9, .75], [-5, 3.8], "Faces the pool, with a private balcony."),
    room("balcony", "Balcony", 1, [-6, 5.5, -1, 7.2], [-2, 6.35], [-9, 14], "Look out over the garden and the street."),
    room("mbath", "Main bathroom", 1, [-6, -5.5, -3, -.5], [-4.55, -1.2], [-4.6, -5], "Freestanding bath under the window, with twin basins."),
    room("kids", "Children's room", 1, [-3, -5.5, 3, -2], [.65, -2.7], [-1.6, -5], "Two beds, a shared desk and plenty of storage."),
    room("bed2", "Second bedroom", 1, [3, -.5, 8, 5.5], [3.9, .5], [7, 3.6], "Morning light and a full wall of wardrobes."),
    room("lounge", "Family lounge", 1, [3, -5.5, 8, -.5], [3.8, -1.3], [7, -4.4], "An upstairs living room for films, homework and lazy weekends."),
  ],
  nodes: { porch: [.6, 7.4, 0], hall: [.5, .05, 0], pass: [2.25, .05, 0], corr: [2.25, -3.95, 0], sbase: [1.3, 5, 0], s0: [2.45, 5.02, 0], s1: [2.45, .25, 1], lw: [-7, 1.2, 0], lw2: [-7, 3.7, 0], t1: [-9.4, 3.7, 0], gb: [6.45, .3, 0], ml: [-.3, .65, 1], mb: [-4.55, .35, 1], mg: [-2, 4.6, 1], kd: [.65, -1.3, 1], bl: [2.4, -1.3, 1], bd: [2.3, .05, 1] },
  edges: "gate-porch porch-foyer foyer-hall hall-living living-dining living-kitchen dining-kitchen living-lw lw-lw2 lw2-t1 t1-terrace hall-pass pass-guest guest-gb gb-gbath pass-corr corr-study foyer-sbase sbase-s0 s0-s1 s1-bd bd-landing landing-ml ml-master master-mb mb-mbath master-mg mg-balcony landing-kd kd-kids landing-bl kd-bl bl-lounge bd-bed2",
  tour: "gate foyer living terrace dining kitchen guest gbath study landing master balcony mbath kids bed2 lounge",
  build(k) {
    const F = furnish(k), E = { t: .24, ext: "white" }, T = { t: .24, ext: "clad" };
    street(k, 17);
    k.rect(-1.2, 5.6, 2.4, 17, -.03, .035, "paver"); k.rect(4, 5.6, 8.2, 17, -.03, .035, "concrete");
    k.rect(-16.5, -6, -8.1, 7.5, -.03, .04, "deck"); k.rect(-15.2, -4.4, -10.8, 3.4, -.01, .035, "tile"); k.rect(-15, -4.2, -11, 3.2, .015, .025, "water"); k.solid(4.4, 7.8, -13, -.5, 1);
    F.lounger(-13.6, 5.4, R * 2); F.lounger(-12.2, 5.4, R * 2); F.planter(-16.1, 0, .6, 9, .5);
    k.hedge(-19, 15.6, -1.8, 16.4); k.hedge(9, 15.6, 19, 16.4); k.hedge(-19.4, -14, -18.6, 16.4, 1.5); k.hedge(18.6, -14, 19.4, 16.4, 1.5); k.hedge(-19, -14.6, 19, -13.8, 1.8);
    for (const [x, z, h, r] of [[-17.4, -8.5, 7, 2.2], [14, 10, 6.4, 2.3], [15.5, -6, 8.5, 3], [-14.5, -11, 8, 2.8], [2, -11.5, 7, 2.5], [11.8, -11, 6, 2], [-26, 24, 9, 3], [24, 32, 9, 3], [-34, 6, 10, 3.4], [30, -8, 10, 3.4], [-8, -28, 11, 3.6], [14, -26, 11, 3.6], [-28, -20, 10, 3.6]]) k.tree(x, z, h, r);
    F.planter(-2.3, 8.2, 1, 4, .4); F.planter(3.2, 8.2, 1, 4, .4);
    // ground floor
    k.order = 0; k.y = 0;
    k.floor(-8, -.5, -1, 5.5, "oak"); k.floor(-8, -5.5, -3.5, -.5, "oak"); k.floor(-3.5, -5.5, 1.5, -.5, "marble"); k.floor(-1, -.5, 3, 5.5, "marble"); k.floor(1.5, -5.5, 3, -.5, "marble"); k.floor(3, -.5, 8, 5.5, "oak"); k.floor(3, -2.6, 8, -.5, "slate"); k.floor(3, -5.5, 8, -2.6, "oak");
    k.wall(-8, 5.5, 8, 5.5, [[-7.6, -1.5, 0, 2.65, "glaze"], [0, 1.2, 0, 2.5, "gap"], [1.45, 1.85, 0, 2.5, "glaze"], [3.8, 7.2, .6, 2.5, "win"]], { ...E, out: 1 });
    k.at(1.2, 0, 5.62, 0, () => k.box(.05, 2.4, 1.05, "walnut", 0, .02, -.6));
    k.wall(-8, -5.5, -8, 5.5, [[-4.9, -1.2, 0, 2.65, "glaze"], [0, 3, 0, 2.65, "glaze"], [3, 4.4, 0, 2.65, "gap"], [4.4, 5.1, 0, 2.65, "glaze"]], { ...E, out: -1 });
    k.wall(-8, -5.5, 8, -5.5, [[-7, -4.6, .5, 2.5, "win"], [-2.6, .6, 1.02, 1.5, "win"], [1.75, 2.75, .9, 2.4, "win"], [4, 7, .8, 2.4, "win"]], { ...E, out: -1 });
    k.wall(8, -5.5, 8, 5.5, [[-4.8, -3.4, .9, 2.4, "win"], [-1.9, -1.2, 1.5, 2.4, "win"], [.3, 1.6, .6, 2.5, "win"]], { ...E, out: 1, ext: "stone" });
    k.wall(-1, 2.2, -1, 5.5); k.wall(-1, -.5, 1.5, -.5); k.wall(1.5, -5.5, 1.5, -.5);
    k.wall(3, -5.5, 3, 5.5, [[-4.4, -3.5, 0, 2.2, "door"], [-.4, .5, 0, 2.2, "door"]]);
    k.wall(3, -.5, 8, -.5, [[6, 6.9, 0, 2.2, "door"]]); k.wall(3, -2.6, 8, -2.6);
    F.rug(-4.4, 3.7, 3.6, 3); F.sofa(-5.8, 3.9, R, 2.6); F.coffee(-4.1, 3.9, R); F.tv(-1.32, 3.9, -R); F.arm(-3.9, 5, PI * .92); F.plant(-1.6, 2.7, 1.7); F.curtain(-7.7, 5.2, 0);
    F.dining(-6, -3.3, R, 3); F.pendant(-6, -3.3, 1.9, 3, .6, R); F.art(-7.86, 1.4, -5.05, R, .5, .7); F.plant(-4.1, -5, 1.5);
    F.counter(-1.6, -5.05, 0, 3.6, { upper: false }); F.fridge(.75, -5, 0); F.wardrobe(1.1, -3.1, -R, 1.2); F.island(-.9, -2.9, 0, 2.3); F.pendant(-.9, -2.9, 1.95);
    F.art(.25, 1, -.42, 0, 1.5, 1.2, "accent"); F.art(-.93, 1.3, 4, R, 1.1, 1.3, "clay"); F.plant(-.55, 5, 1.6); F.art(2.25, 1.3, -5.36, 0, .8, .5);
    F.rug(5.8, 3, 2.6, 3); F.bed(6.8, 3, -R, 1.7, "accent"); F.side(7.6, 1.75, -R); F.side(7.6, 4.25, -R); F.wardrobe(4.6, 5.05, PI, 1.1); F.art(7.85, 1.5, 3, -R, 1.4, .7);
    F.shower(3.8, -1.55, R, 1.8, 1.2); F.basin(5.4, -2.28, 0, 1.2); F.wc(7.5, -2.15, 0);
    F.desk(6.6, -4.9, 0, 1.8); F.task(6.6, -4.1, PI); F.shelf(7.7, -3.9, -R, 1.8); F.arm(4.3, -5, .6, "navy"); F.plant(3.4, -3.1, 1.2);
    for (const [x, z] of [[-6, 1.2], [-3, 3.6], [-6, -1.5], [-2, -1.4], [.6, 2.6], [2.3, -2.4], [5.4, 2.4], [5.6, -1.5], [5.4, -3.9]]) k.lamp(x, z, 2.9);
    stairs(k, 1.96, 2.92, 4.6, .6, 0, 3.2); k.y = 0;
    // slab over ground floor, open above the stair
    k.order = .5; const hole = (y, h, m) => { k.rect(-8.1, -5.6, 1.9, 5.6, y, h, m); k.rect(1.9, -5.6, 3, .6, y, h, m); k.rect(1.9, 4.6, 3, 5.6, y, h, m); k.rect(3, -5.6, 8.1, 5.6, y, h, m); };
    hole(2.9, .03, "ceil"); hole(2.93, .26, "concrete"); k.rect(-6.6, 5.6, -.8, 7.4, 2.9, .29, "white"); k.rect(-.8, 5.6, 2.8, 6.9, 2.9, .22, "dark");
    k.rect(-8.3, -5.7, -8.1, 5.7, 2.9, .4, "white"); k.rect(-8.3, 5.6, -6.6, 5.8, 2.9, .4, "white"); k.rect(2.8, 5.6, 8.2, 5.8, 2.9, .3, "white");
    // first floor
    k.order = 1; k.y = 3.2;
    k.floor(-1, -2, 1.9, 5.5, "oak"); k.floor(1.9, -2, 3, .6, "oak", false); k.floor(1.9, 4.6, 3, 5.5, "oak", false); k.floor(-3, -2, -1, -.5, "oak", false); k.floor(-6, -.5, -1, 5.5, "oak"); k.floor(-6, -5.5, -3, -.5, "marble"); k.floor(-3, -5.5, 3, -2, "carpet"); k.floor(3, -.5, 8, 5.5, "oak"); k.floor(3, -5.5, 8, -.5, "carpet"); k.floor(-6.6, 5.62, -.8, 7.4, "deck", false);
    k.wall(-6, 5.5, 8, 5.5, [[-5.6, -2.7, 0, 2.6, "glaze"], [-2.7, -1.35, 0, 2.6, "gap"], [-.5, 1.7, .4, 2.6, "win"], [3.8, 7.2, .5, 2.5, "win"]], { ...T, out: 1 });
    k.wall(-6, -5.5, -6, 5.5, [[-4.6, -3, 1, 2.4, "win"], [.2, 1.2, .5, 2.5, "win"], [4.4, 5.1, .5, 2.5, "win"]], { ...T, out: -1 });
    k.wall(-6, -5.5, 8, -5.5, [[-5.4, -3.7, .9, 2.4, "win"], [-1.6, 1.6, .8, 2.4, "win"], [4, 7.2, .6, 2.5, "win"]], { ...T, out: -1 });
    k.wall(8, -5.5, 8, 5.5, [[-4, -2, .6, 2.5, "win"], [.3, 1.6, .5, 2.5, "win"]], { ...T, out: 1 });
    k.wall(-1, -.5, -1, 5.5, [[.2, 1.1, 0, 2.2, "door"]], { swing: -1 }); k.wall(-6, -.5, -1, -.5, [[-5, -4.1, 0, 2.2, "door"]], { swing: -1 }); k.wall(-3, -5.5, -3, -.5);
    k.wall(-3, -2, 3, -2, [[.2, 1.1, 0, 2.2, "door"]]); k.wall(3, -5.5, 3, 5.5, [[-1.9, -.7, 0, 2.4, "gap"], [-.4, .5, 0, 2.2, "door"]]); k.wall(3, -.5, 8, -.5);
    k.rail(1.9, .6, 1.9, 4.6); k.rail(1.9, 4.6, 3, 4.6); k.rail(-6.5, 7.3, -.9, 7.3); k.rail(-6.5, 5.7, -6.5, 7.3); k.rail(-.9, 5.7, -.9, 7.3);
    F.rug(-4.3, 2.9, 2.9, 3.2); F.bed(-4.85, 2.9, R, 1.9); F.side(-5.7, 1.55, R); F.side(-5.7, 4.25, R); F.art(-5.85, 1.45, 2.9, R, 1.6, .8, "clay"); F.wardrobe(-2.6, -.12, 0, 1.4); F.arm(-3.3, 4.9, PI * .85, "fabric"); F.curtain(-5.7, 5.25); F.plant(-1.45, 3.4, 1.4);
    F.arm(-4.6, 6.4, .3, "grey"); F.plant(-6, 6.7, 1.2);
    F.tub(-4.6, -4.8, 0); F.basin(-3.32, -3, -R, 1.6); F.shower(-5.3, -2.95, R, 1.5, 1.2); F.wc(-5.6, -1.1, R);
    F.bed(-2.2, -4.35, 0, 1, "mustard"); F.bed(-.5, -4.35, 0, 1, "accent"); F.side(-1.35, -5.15, 0); F.desk(1.8, -5, 0, 1.6); F.task(1.8, -4.3, PI, "mustard"); F.shelf(2.7, -3, -R, 1.5, 1.5); F.rug(-1.2, -2.8, 2.4, 1); F.wardrobe(-1.9, -2.38, PI, 1.6);
    F.bed(6.8, 3, -R, 1.7, "mustard"); F.side(7.6, 1.75, -R); F.side(7.6, 4.25, -R); F.rug(5.8, 3, 2.4, 3); F.wardrobe(5.4, -.12, 0, 2.6); F.art(7.85, 1.5, 3, -R, 1.4, .7, "accent"); F.arm(3.7, 4.9, PI * .8, "navy");
    F.sofa(7.4, -3, -R, 2.6, "grey", "mustard"); F.tv(3.32, -4, R, 1.8); F.coffee(5.9, -3, R); F.rug(5.7, -3, 3, 2.6); F.shelf(5.6, -.76, PI, 2); F.plant(7.5, -5, 1.6);
    F.art(-.88, 1.3, 3.4, R, 1.3, .9); F.arm(-.4, 4.8, PI * .8, "clay");
    for (const [x, z] of [[.5, 1.4], [-3.4, 2], [-4.5, -2.8], [0, -3.6], [5.4, 2.4], [5.4, -3], [.8, -1.2]]) k.lamp(x, z, 6.1);
    // roof
    k.order = 1.5; k.rect(-6.1, -5.6, 8.1, 5.6, 6.1, .03, "ceil"); k.rect(-7, -6.3, 8.8, 7.6, 6.13, .1, "clad"); k.rect(-7.05, -6.35, 8.85, 7.65, 6.23, .3, "white"); k.rect(-6.8, -6.1, 8.6, 7.4, 6.53, .02, "concrete"); k.rect(1, -4, 5.5, -1, 6.55, .35, "dark"); for (let i = 0; i < 4; i++) k.rect(-5 + i * 1.5, -4, -3.7 + i * 1.5, -1.8, 6.7, .05, "screen");
    k.rect(-6.9, 7.2, -6.7, 7.4, 3.2, 2.95, "dark"); k.y = 0;
  },
};

const apH = 3.2, AP = 4, apY = AP * apH;
export const apartments = {
  name: "Nine-storey apartments", orbit: { target: [0, 13, 0], from: [-32, 21, 40] }, sun: [-30, 44, 34], tall: 32,
  levels: [{ n: 0, y: 0, name: "Lobby", box: [-9, -7, 9, 7] }, { n: AP, y: apY, name: "Fifth-floor residence", box: [-9, -7, 9, 8.7] }],
  rooms: [
    room("gate", "Street entrance", 0, null, [0, 17], [0, 6], "Nine storeys with deep balconies, seen from the street."),
    room("lobby", "Entrance lobby", 0, [-9, 0, 9, 7], [0, 4.4], [-4.4, .4], "A glazed, double-aspect lobby with a staffed desk and seating."),
    room("lift0", "Lift lobby", 0, [-3, -2.5, 3, 0], [0, -.7], [0, -4], "Take the lift to the fifth floor."),
    room("foyer", "Private foyer", AP, [-3, -2.5, 3, 0], [0, -1.4], [0, 4], "The lift opens into the residence's own entrance hall."),
    room("living", "Living room", AP, [-9, 0, 0, 7], [-1.7, 1], [-7.2, 4.6], "A nine-metre room with glass from wall to wall."),
    room("balcony", "Balcony", AP, [-9, 7, 0, 8.7], [-4.5, 7.9], [-14, 30], "Deep enough for a table, high enough for the breeze."),
    room("dining", "Dining", AP, [0, 0, 4.5, 7], [.9, 1.1], [2.6, 5], "Sits between living room and kitchen, with its own window."),
    room("kitchen", "Kitchen", AP, [4.5, 0, 9, 7], [4.7, 2], [8.4, 2.2], "Working wall, full-size island and space for a second cook."),
    room("master", "Main bedroom", AP, [-9, -7, -3, 0], [-4.2, -1.25], [-7.6, -4.4], "Six by seven metres, with fitted wardrobes."),
    room("mbath", "Main bathroom", AP, [-3, -7, -1, -2.5], [-2.35, -4.35], [-1.3, -6.7], "Shower, vanity and stone floor, off the main bedroom."),
    room("bed2", "Twin bedroom", AP, [3, -7, 9, 0], [3.8, -1.25], [7.6, -4.4], "Room for two, with a study corner by the window."),
    room("bath2", "Second bathroom", AP, [1, -7, 3, -2.5], [2.35, -4.35], [1.3, -6.7], "Mirrors the main bathroom to keep the services compact."),
  ],
  nodes: { door: [0, 8.8, 0], l0: [0, -3.5, 0], l1: [0, -3.5, AP], fo: [0, .8, AP], lb: [-4.5, 1.1, AP], lb2: [-4.5, 6.2, AP], fl: [-2.3, -1.25, AP], fr: [2.3, -1.25, AP], mb: [-4.2, -5.05, AP], bb: [3.9, -5.05, AP], mb2: [-2.35, -5.05, AP], bb2: [2.35, -5.05, AP] },
  edges: "gate-door door-lobby lobby-lift0 lift0-l0 l0-l1 l1-foyer foyer-fo fo-living fo-dining dining-kitchen living-lb lb-lb2 lb2-balcony foyer-fl fl-master master-mb mb-mb2 mb2-mbath foyer-fr fr-bed2 bed2-bb bb-bb2 bb2-bath2",
  lift: ["l0", "l1", "Lift to the fifth floor"],
  tour: "gate lobby lift0 foyer living balcony dining kitchen master mbath bed2 bath2",
  build(k) {
    const F = furnish(k), E = { t: .24, ext: "white" };
    street(k, 20); skyline(k, 112, 34);
    k.rect(-11, 7, 11, 20, -.03, .035, "paver"); F.planter(-7, 14, 5, 1.6, .5); F.planter(7, 14, 5, 1.6, .5); F.planter(-6, 10.3, 6, 1, .45); F.planter(6, 10.3, 6, 1, .45);
    for (const [x, z, h, r] of [[-14, 14, 8, 2.6], [14, 14, 8, 2.6], [-18, 2, 9, 3], [18, 3, 9, 3], [-16, -10, 10, 3.2], [17, -9, 9, 3], [0, -16, 9, 3], [-8, -17, 8, 2.6], [9, -16, 8, 2.8], [-24, 16, 8, 2.6], [25, 16, 8, 2.6], [-36, 36, 9, 3], [8, 37, 9, 3], [32, 38, 9, 3], [-12, 38, 8, 2.7]]) k.tree(x, z, h, r);
    k.hedge(-20, -21, 20, -20.2, 1.6);
    const shell = (f) => {
      const real = f === AP, G = real ? "glaze" : "dark", W = real ? "win" : "dark";
      k.wall(-9, 7, 9, 7, f ? [[-8.6, -5.2, 0, 2.65, G], [-5.2, -3.8, 0, 2.65, real ? "gap" : G], [-3.8, -.4, 0, 2.65, G], [.6, 4, 0, 2.65, G], [5, 8.5, 0, 2.65, G]] : [[-8.6, -1.1, 0, 2.7, "glaze"], [-1.1, 1.1, 0, 2.7, "gap"], [1.1, 8.6, 0, 2.7, "glaze"]], { ...E, out: 1, ext: f ? "white" : "stone" });
      for (const s of [-1, 1]) k.wall(9 * s, -7, 9 * s, 7, f ? [[-6, -2, .6, 2.5, W], [1.6, 6, .5, 2.6, W]] : [[1, 6.4, 0, 2.7, "glaze"]], { ...E, out: s, ext: f ? "white" : "stone" });
      k.wall(-9, -7, 9, -7, [[-8, -4.4, .6, 2.5, f && !real ? "dark" : "win"], [-2.5, -1.6, 1.5, 2.4, f && !real ? "dark" : "win"], [1.6, 2.5, 1.5, 2.4, f && !real ? "dark" : "win"], [4.4, 8, .6, 2.5, f && !real ? "dark" : "win"]], { ...E, out: -1, ext: f ? "white" : "stone" });
    };
    for (let f = 0; f < 9; f++) {
      k.order = f; k.y = f * apH; shell(f);
      if (f) { // balconies and timber privacy screens
        k.rect(-9.12, 7.1, .1, 8.8, k.y - .3, .32, "white"); k.rail(-9, 8.72, 0, 8.72); k.rail(-9.05, 7.2, -9.05, 8.7); k.box(.1, 2.9, 1.65, "clad", .05, k.y, 7.95);
        if (f % 2) { k.rect(4.7, 7.1, 9.12, 8.4, k.y - .3, .32, "white"); k.rail(4.7, 8.32, 9.05, 8.32); k.rail(4.75, 7.2, 4.75, 8.3); k.rail(9.05, 7.2, 9.05, 8.3); }
        for (let i = 0; i < 5; i++) k.box(.05, 2.62, .16, "clad", 4.12 + i * .17, k.y, 7.2);
      }
      k.order = f + .5; k.rect(-9.12, -7.12, 9.12, 7.12, k.y + 2.9, .03, "ceil"); k.rect(-9.14, -7.14, 9.14, 7.14, k.y + 2.93, .26, "white");
    }
    k.order = 8.6; k.y = 28.8; k.rect(-9.14, -7.14, 9.14, -6.9, 28.7, 1, "white"); k.rect(-9.14, 6.9, 9.14, 7.14, 28.7, 1, "white"); k.rect(-9.14, -7, -8.9, 7, 28.7, 1, "white"); k.rect(8.9, -7, 9.14, 7, 28.7, 1, "white"); k.rect(-3, -6, 3, -1, 28.7, 2.6, "clad"); k.cyl(1.2, 1.2, 2, "concrete", 6, 28.8, -4);
    for (let i = 0; i < 5; i++) k.rect(-8 + i * 1, 0, -7.2 + i * 1, 5, 29.2, .06, "screen");
    const core = (doors) => { k.wall(-3, -7, -3, 0, doors ? [[-5.5, -4.6, 0, 2.2, "door"], [-1.7, -.8, 0, 2.2, "door"]] : [], { swing: -1 }); k.wall(3, -7, 3, 0, doors ? [[-5.5, -4.6, 0, 2.2, "door"], [-1.7, -.8, 0, 2.2, "door"]] : []); k.wall(-3, -2.5, 3, -2.5, [[-.8, .8, 0, 2.3, "gap"]], { trim: "steel" }); k.wall(-1, -7, -1, -2.5, [], { int: "wall" }); k.wall(1, -7, 1, -2.5); k.wall(-1, -4.5, 1, -4.5); k.rect(-.93, -4.42, .93, -4.38, k.y, 2.6, "mirror"); for (const s of [-1, 1]) k.box(.03, 1, 1.7, "steel", s * .92, k.y, -3.5); k.floor(-1, -4.5, 1, -2.5, "slate"); };
    // lobby
    k.order = 0; k.y = 0; core(false); k.wall(-9, 0, -3, 0); k.wall(3, 0, 9, 0);
    k.floor(-9, 0, 9, 7, "marble"); k.floor(-3, -2.5, 3, 0, "marble"); k.floor(-9, -7, -3, 0, "concrete"); k.floor(3, -7, 9, 0, "concrete"); k.floor(-3, -7, -1, -2.5, "concrete"); k.floor(1, -7, 3, -2.5, "concrete"); k.floor(-1, -7, 1, -4.5, "concrete"); k.rect(-2.4, 7.2, 2.4, 9.4, 2.85, .16, "dark");
    k.rect(-8.8, .07, -3.1, .12, 0, 2.9, "clad"); F.reception(-5.2, 1.5, 0, 3.4); F.pendant(-5.2, 1.7, 2, 4, .8); F.rug(5.4, 3.5, 5, 3.6); F.sofa(5.4, 1.5, 0, 2.8, "grey", "mustard"); F.arm(3.8, 5, PI * .85, "navy"); F.arm(6.9, 5, -PI * .85, "navy"); F.coffee(5.4, 3.3, 0); F.plant(-8.3, 6.2, 2.2); F.plant(8.3, 6.2, 2.2); F.plant(8.3, .7, 1.9); F.art(5.4, 1.4, .09, 0, 2.6, 1.1); F.plant(-2.6, -.4, 1.4); F.plant(2.6, -.4, 1.4);
    for (const x of [-6, -2, 2, 6]) for (const z of [1.6, 5]) k.lamp(x, z, 2.9); k.lamp(0, -1.2, 2.9); k.lamp(0, -3.5, 2.75);
    // residence
    k.order = AP; k.y = apY; core(true);
    k.floor(-9, 0, 9, 7, "oak"); k.floor(-3, -2.5, 3, 0, "marble"); k.floor(-9, -7, -3, 0, "oak"); k.floor(3, -7, 9, 0, "oak"); k.floor(-3, -7, -1, -2.5, "slate"); k.floor(1, -7, 3, -2.5, "slate"); k.floor(-9, 7.12, 0, 8.7, "deck", false);
    k.wall(-9, 0, 9, 0, [[-1.1, 1.1, 0, 2.5, "gap"]]);
    F.rug(-7, 2.7, 3.6, 3.2); F.tv(-7, .4, 0, 2.4); F.sofa(-7, 4.5, PI, 2.8); F.coffee(-7, 2.8); F.arm(-1.5, 5.4, -PI * .7, "mustard"); F.plant(-.6, 6.3, 1.8); F.shelf(-2.6, .28, 0, 1.8); F.art(-4.7, 1.3, .08, 0, .9, 1.1, "clay"); F.curtain(-8.5, 6.75); F.curtain(-.5, 6.75); F.plant(-8.4, 6.2, 1.5);
    F.dining(2.3, 4.2, R, 3); F.pendant(2.3, 4.2, 1.95, 3, .6, R); F.art(2.6, 1.3, .08, 0, 1.4, .9);
    F.counter(6.8, .4, 0, 3.4); F.fridge(8.45, 1.2 + .2, -R); F.island(6.7, 3.6, 0, 2.4); F.pendant(6.7, 3.5, 1.95); F.plant(8.4, 6.2, 1.6); F.wardrobe(8.6, 4.9 - .1, -R, 1.2);
    F.bed(-6.6, -1.15, PI, 1.9); F.side(-7.9, -.35, PI); F.side(-5.3, -.35, PI); F.rug(-6.6, -2.1, 3.2, 2.6); F.wardrobe(-3.4, -2.85, -R, 1.9); F.art(-6.6, 1.5, -.08, PI, 1.6, .8, "clay"); F.arm(-7.8, -5.9, .6, "fabric"); F.desk(-5.2, -6.45, 0, 1.5); F.task(-5.2, -5.8, PI); F.plant(-8.4, -4.4, 1.5);
    F.basin(-1.32, -6, -R, 1.4); F.shower(-2, -3.1, PI, 1.7, 1); F.wc(-2.55, -6.5, 0); F.basin(1.32, -6, R, 1.4); F.shower(2, -3.1, PI, 1.7, 1); F.wc(2.55, -6.5, 0);
    F.bed(5.6, -1.15, PI, 1.1, "mustard"); F.bed(7.7, -1.15, PI, 1.1, "accent"); F.side(6.65, -.35, PI); F.rug(6.6, -2.8, 3.6, 1.6); F.desk(7.4, -6.45, 0, 1.6); F.task(7.4, -5.8, PI, "mustard"); F.shelf(3.3, -3, R, 1.8, 1.6); F.art(6.65, 1.5, -.08, PI, 1.5, .7); F.plant(5.4, -6.4, 1.5);
    F.dining(-7.4, 7.92, 0, 1); F.plant(-.5, 8.2, 1.4); F.plant(-8.6, 8.3, .9);
    for (const [x, z] of [[-7, 2.6], [-2.4, 3], [2.3, 1.4], [6.7, 1.8], [0, -1.2], [0, -3.5], [-6, -3.5], [6, -3.5], [-2, -5], [2, -5]]) k.lamp(x, z, apY + (z === -3.5 && x === 0 ? 2.75 : 2.9));
    k.y = 0;
  },
};

const oH = 3.6, OF = 3, oY = OF * oH;
export const office = {
  name: "Glass office building", orbit: { target: [0, 8.5, 0], from: [30, 15, 33] }, sun: [22, 34, 30], tall: 22,
  levels: [{ n: 0, y: 0, name: "Reception", box: [-11, -7, 11, 7] }, { n: OF, y: oY, name: "Fourth-floor office", box: [-11, -7, 11, 7] }, { n: 5, y: 18, name: "Roof terrace", box: [-11, -7, 11, 7] }],
  rooms: [
    room("gate", "Forecourt", 0, null, [0, 17], [0, 6], "Five glazed floors behind slim vertical fins."),
    room("reception", "Reception", 0, [-11, -7, 4, 7], [0, 4], [-4.6, -2.4], "A calm arrival space, with the lift straight ahead."),
    room("cafe", "Staff cafe", 0, [4, -7, 11, 7], [5, .7], [9, -4], "Open to the street on two sides."),
    room("lift3", "Lift lobby", OF, [-5, -7, 4, -3], [0, -3.7], [-5, 3], "Out of the lift, straight into the workspace."),
    room("work", "Open workspace", OF, [-11, -3, 4, 7], [-.4, 2.6], [-8, 2.6], "Sixteen desks, daylight on two sides and no columns in the way."),
    room("meeting", "Meeting room", OF, [4, 1, 11, 7], [4.9, 2.1], [8.6, 4.8], "Glass-fronted boardroom for eight."),
    room("director", "Director's office", OF, [4, -7, 11, 1], [5.1, -3.1], [9, -3.6], "Corner room with a sitting area."),
    room("breakout", "Breakout and pantry", OF, [-11, -7, -5, -3], [-5.4, -4.2], [-9.4, -6], "Coffee, a long counter and somewhere to talk."),
    room("roof", "Roof terrace", 5, [-11, -7, 11, 7], [0, -1.6], [-6, 4], "Planting, a pergola and a view across the city."),
  ],
  nodes: { door: [0, 8.8, 0], rl: [0, -3.4, 0], cf: [2.7, .7, 0], l0: [0, -5.7, 0], l3: [0, -5.7, OF], l5: [0, -5.7, 5], w0: [-.2, -.6, OF], mr: [2.7, 2.1, OF], dr: [2.7, -3.3, OF], r0: [0, -3.4, 5] },
  edges: "gate-door door-reception reception-rl rl-l0 reception-cf cf-cafe l0-l3 l3-lift3 lift3-w0 w0-work work-mr mr-meeting lift3-dr dr-director lift3-breakout l3-l5 l0-l5 l5-r0 r0-roof",
  lift: ["l0", "l3", "Lift"], tour: "gate reception cafe lift3 work meeting director breakout roof",
  build(k) {
    const F = furnish(k), H = { h: 3.3 };
    street(k, 20); skyline(k, 112, 36);
    k.rect(-14, 7, 14, 20, -.03, .035, "paver"); F.planter(-8, 13, 7, 2, .5); F.planter(8, 13, 7, 2, .5);
    for (const [x, z, h, r] of [[-17, 14, 8, 2.6], [17, 14, 8, 2.6], [-19, 0, 9, 3], [20, -2, 9, 3], [-15, -13, 9, 3], [13, -14, 9, 3], [0, -15, 8, 2.7], [-28, 17, 8, 2.6], [29, 17, 8, 2.6], [-9, 37, 9, 3], [15, 38, 9, 3], [-34, 37, 9, 3], [38, 38, 9, 3]]) k.tree(x, z, h, r);
    k.hedge(-22, -20, 22, -19.2, 1.5);
    for (let f = 0; f < 5; f++) {
      k.order = f; k.y = f * oH; const real = f === 0 || f === OF, G = real ? "glaze" : "dark", W = { t: .2, h: 3.3, ext: "dark", int: "dark" };
      k.wall(-11, 7, 11, 7, f ? [[-10.9, 10.9, 0, 3.2, G]] : [[-10.9, -1.3, 0, 3.2, G], [-1.3, 1.3, 0, 2.7, "gap"], [1.3, 10.9, 0, 3.2, G]], { ...W, out: 1 });
      k.wall(-11, -7, 11, -7, [[-10.9, -1.7, .8, 3.2, G], [1.7, 10.9, .8, 3.2, G]], { ...W, out: -1, ext: "concrete", int: "wall" });
      for (const s of [-1, 1]) k.wall(11 * s, -7, 11 * s, 7, [[-6.9, 6.9, 0, 3.2, G]], { ...W, out: s });
      if (f) for (let x = -10.4; x <= 10.5; x += 1.3) k.box(.07, 3.3, .42, "clad", x, k.y, 7.3);
      if (f) for (const s of [-1, 1]) for (let z = -6.4; z <= 6.5; z += 1.6) k.box(.42, 3.3, .07, "clad", s * 11.3, k.y, z);
      for (const x of [-5, 4.6]) if (!real) k.box(.4, 3.3, .4, "concrete", x, k.y, 0);
      k.order = f + .5; k.rect(-11.1, -7.1, 11.1, 7.1, k.y + 3.3, .03, "ceil"); k.rect(-11.6, -7.2, 11.6, 7.6, k.y + 3.33, .25, "white");
    }
    const core = () => { k.wall(-1.5, -7, -1.5, -4.5, [], H); k.wall(1.5, -7, 1.5, -4.5, [], H); k.wall(-1.5, -4.5, 1.5, -4.5, [[-.8, .8, 0, 2.3, "gap"]], { ...H, trim: "steel", int: "slate" }); k.rect(-1.4, -6.85, 1.4, -6.8, k.y, 2.6, "mirror"); k.floor(-1.5, -7, 1.5, -4.5, "slate"); };
    k.order = 0; k.y = 0; core(); k.floor(-11, -7, 4, 7, "marble"); k.floor(4, -7, 11, 7, "oak");
    k.wall(4, -7, 4, 7, [[-6.9, 0, 0, 3.1, "glaze"], [0, 1.4, 0, 2.5, "gap"], [1.4, 6.9, 0, 3.1, "glaze"]], H); k.rect(-2.8, 7.2, 2.8, 9.8, 2.8, .18, "dark");
    k.rect(-8.5, -4.6, -2.4, -4.45, 0, 3.3, "clad"); k.solid(6.1, .2, -5.45, -4.5, 3); F.reception(-5.2, -2.8, 0, 3.8); F.pendant(-5.2, -2.6, 2.1, 4, .9);
    F.rug(-7.6, 3, 4.6, 4); F.sofa(-9.2, 3, R, 2.8, "grey", "mustard"); F.coffee(-7.4, 3, R); F.arm(-5.8, 2.2, -R, "navy"); F.arm(-5.8, 3.8, -R, "navy"); F.plant(-10.2, 6.1, 2.4); F.plant(-10.2, .3, 2.2); F.plant(3.2, 6, 2.2); F.plant(3.2, -5.9, 2);
    F.counter(8, -6.4, 0, 4.5); for (const [x, z] of [[7.2, -2.4], [9.7, -2.4], [7.2, 3.6], [9.7, 3.6]]) F.dining(x, z, 0, 1); F.island(8, -4.2, 0, 3, 4); F.pendant(8, -4.2, 2.1, 4, .7); F.plant(10.3, 6.2, 2); F.plant(4.7, 6.2, 1.8);
    for (const x of [-8, -4, 0, 7.5]) for (const z of [-2, 3]) k.lamp(x, z, 3.3, "panel"); k.lamp(0, -5.6, 2.9);
    k.order = OF; k.y = oY; core(); k.floor(-11, -3, 4, 7, "carpet"); k.floor(-11, -7, -5, -3, "oak"); k.floor(-5, -7, 4, -3, "marble"); k.floor(4, 1, 11, 7, "carpet"); k.floor(4, -7, 11, 1, "oak");
    k.wall(4, 1, 4, 7, [[1.6, 2.6, 0, 2.4, "gap"], [2.6, 6.8, 0, 3.1, "glaze"]], H); k.wall(4, -7, 4, 1, [[-6.8, -3.6, 0, 3.1, "glaze"], [-3.6, -2.6, 0, 2.4, "gap"], [-2.6, .8, 0, 3.1, "glaze"]], H); k.wall(4, 1, 11, 1, [], { ...H, int: "accent" }); k.wall(-11, -3, -6.2, -3, [], { ...H, int: "wall" });
    for (const x of [-8.9, -4.7]) for (const z of [.6, 4.8]) { k.at(x, 0, z, 0, () => { F.desk(-.8, -.4, 0, 1.55); F.desk(.8, -.4, 0, 1.55); F.desk(-.8, .4, PI, 1.55); F.desk(.8, .4, PI, 1.55); }); for (const s of [-.8, .8]) { F.task(x + s, z - 1.05 + 2.1, PI, "grey"); F.task(x + s, z - 1.05, 0, "navy"); } }
    F.plant(3.3, 6.2, 2.2); F.plant(-10.4, 6.4, 1.8); F.plant(1.5, 6.2, 1.8); F.shelf(-8.6, -2.76, 0, 3, 1.3);
    F.meeting(8, 4.3, 0, 3.8); F.pendant(8, 4.3, 2.1, 4, .8); k.rect(6.6, 1.08, 9.4, 1.13, oY + .9, 1.5, "screen"); F.plant(10.3, 6.3, 1.7); F.plant(4.6, 6.3, 1.4);
    F.desk(8.4, -3.4, -R, 2); F.task(9.3, -3.4, -R, "leather"); F.arm(6.2, -5.9, .7, "grey"); F.sofa(7.6, .4, PI, 2.2, "leather", "linen"); F.coffee(7.6, -.9); F.rug(7.6, -.7, 3, 2); F.shelf(8.6, -6.6, 0, 2.6, 1); F.plant(10.3, -6.2, 2); F.plant(10.3, .3, 1.8); F.plant(4.6, -6.2, 1.5);
    F.counter(-8.4, -6.45, 0, 4, { hob: false, upper: false }); F.island(-8.2, -4.7, 0, 2.6, 3); F.fridge(-10.5, -5.3, R); F.plant(-5.4, -6.3, 1.7); F.arm(2.8, -6, -.8, "mustard"); F.plant(3.4, -5, 1.3);
    for (const x of [-9, -5, -1]) for (const z of [0, 4.6]) k.lamp(x, z, oY + 3.3, "panel"); for (const [x, z] of [[7.5, 4.3], [7.5, -3], [-8, -5], [0, -3.7]]) k.lamp(x, z, oY + 3.3, "panel"); k.lamp(0, -5.6, oY + 2.9);
    // roof terrace
    k.order = 5; k.y = 18; k.rect(-11, -7, 11, 7, 17.95, .06, "deck"); const c = { h: 2.8 }; k.wall(-1.5, -7, -1.5, -4.5, [], { ...c, int: "clad" }); k.wall(1.5, -7, 1.5, -4.5, [], { ...c, int: "clad" }); k.wall(-1.5, -7, 1.5, -7, [], { ...c, int: "clad" }); k.wall(-1.5, -4.5, 1.5, -4.5, [[-.8, .8, 0, 2.3, "gap"]], { ...c, int: "clad", trim: "steel" }); k.rect(-1.8, -7.2, 1.8, -4.2, 20.8, .2, "white");
    k.rail(-11, 7.2, 11, 7.2); k.rail(-11, -7, 11, -7); k.rail(-11.1, -7, -11.1, 7.2); k.rail(11.1, -7, 11.1, 7.2);
    for (const x of [-9.6, -3.2]) for (const z of [.4, 5.6]) k.box(.14, 2.6, .14, "clad", x, 18, z); for (let x = -9.6; x <= -3.1; x += .4) k.box(.07, .16, 5.8, "clad", x, 20.6, 3); for (const z of [.4, 5.6]) k.box(6.8, .16, .1, "clad", -6.4, 20.44, z);
    F.rug(-6.4, 3, 5, 3.8); F.sofa(-6.4, 4.7, PI, 2.8, "fabric", "navy"); F.arm(-8.4, 2.8, R, "grey"); F.arm(-4.4, 2.8, -R, "grey"); F.coffee(-6.4, 3); F.meeting(5.5, 3, 0, 3.4); F.planter(0, 6.4, 5, .8, .5); F.planter(8, -5.9, 5, 1, .5); F.planter(-7, -5.9, 7, 1, .5); F.planter(10.2, 1, .8, 7, .5); F.lounger(5, -2.4, R * 2); F.lounger(6.6, -2.4, R * 2);
    k.y = 0;
  },
};
