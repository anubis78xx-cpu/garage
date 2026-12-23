/* Exploded views, third set: the remaining useful assemblies of the wiki fiches.
   Views without `car` are shown on both cars. A part may carry desc107 / descpanda and a step
   t107 / tpanda when the text differs (torques known for the 107 only, from c1racing.club).
   `fiche` may list several [page, heading] pairs: the first one found on the car is used. */
(function () {
  "use strict";
  const a = (o, k, d) => (o && o[k] !== undefined ? o[k] : d);
  const cls = o => [a(o, "f", "w"), a(o, "d", false) ? "d" : ""].join(" ");
  const R = (x, y, w, h, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a(o, "rx", 2)}" class="${cls(o)}"/>`;
  const C = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls(o)}"/>`;
  const L = (x1, y1, x2, y2, o) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln ${a(o, "d", false) ? "d" : ""}" style="stroke-width:${a(o, "w", 1.5)}"/>`;
  const P = (d, o) => `<path d="${d}" class="${a(o, "fill", false) ? cls(o) : "ln " + (a(o, "d", false) ? "d" : "")}" style="stroke-width:${a(o, "w", 1.5)}"/>`;
  const Z = (x1, y1, x2, y2, amp, n, o) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), px = -dy / len, py = dx / len;
    let d = `M${x1} ${y1}`;
    for (let i = 1; i < n * 2; i++) { const t = i / (n * 2), s = i % 2 ? amp : -amp; d += ` L${(x1 + dx * t + px * s).toFixed(1)} ${(y1 + dy * t + py * s).toFixed(1)}`; }
    return P(d + ` L${x2} ${y2}`, { w: a(o, "w", 1.6) });
  };
  const T = (x, y, s, o) => `<text x="${x}" y="${y}" class="tx" text-anchor="${a(o, "an", "middle")}">${s}</text>`;
  const HEX = (x, y, r) => `<polygon class="k" points="${[0, 1, 2, 3, 4, 5].map(i => `${(x + r * Math.cos(i * Math.PI / 3)).toFixed(1)},${(y + r * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(" ")}"/>`;
  const BOLT = (x, y, len, vertical) => vertical ? R(x - 6, y - 5, 12, 6, { f: "k" }) + R(x - 2.5, y, 5, len, { f: "g" }) : R(x - 6, y - 6, 6, 12, { f: "k" }) + R(x, y - 2.5, len, 5, { f: "g" });
  const E = window.ECLATES || (window.ECLATES = {});
  const V = (id, o) => { E[id] = o; };
  const copy = (from, id, car, o) => {
    const v = Object.assign(JSON.parse(JSON.stringify(E[from])), { car }, o.title ? { title: o.title } : {}, o.sub ? { sub: o.sub } : {});
    for (const p of v.parts) if (o.parts && o.parts[p.n]) Object.assign(p, o.parts[p.n]);
    if (o.steps) v.steps = o.steps;
    E[id] = v;
  };

  /* ------------------------------------------------------------ handbrake */
  V("frein_main", {
    title: "Frein à main : levier et câbles", sub: "Sous la voiture, de l'avant vers l'arrière", vb: [480, 260],
    parts: [
      { n: 1, name: "Tambours arrière et mâchoires", desc: "Vérifie-les avant de régler : un frein à main mou vient souvent de mâchoires usées.", svg: C(420, 50, 34) + C(420, 210, 34), m: [460, 130], moves: [], fiche: ["freinage", "Tambours"] },
      { n: 2, name: "Levier de frein à main", desc: "Entre les sièges.", desc107: "Entre les sièges, fixé par des vis serrées à 22 Nm.", svg: P("M30 150 L90 100", { w: 6 }) + R(70, 140, 50, 20, { f: "h" }), m: [40, 90], moves: [], fiche: ["freinage", "Frein à main"] },
      { n: 3, name: "Câble avant (tirette)", desc: "Du levier vers le palonnier.", svg: L(110, 150, 230, 130, { w: 2.5 }), m: [170, 160], moves: [[1, 0, 30]], fiche: ["freinage", "Frein à main"] },
      { n: 4, name: "Palonnier et écrou de réglage", desc: "Partage l'effort entre les deux roues. L'écrou se tourne pour rattraper le jeu.", svg: R(226, 110, 14, 40, { f: "g" }) + HEX(220, 130, 7), m: [234, 96], moves: [[2, 0, 50]], fiche: ["freinage", "Frein à main"] },
      { n: 5, name: "Câbles arrière (x2)", desc: "Un par roue, accroché au levier de la mâchoire arrière.", svg: P("M240 118 C 300 100, 340 60, 400 55", { w: 2 }) + P("M240 142 C 300 160, 340 200, 400 205", { w: 2 }), m: [330, 130], moves: [[3, 40, 0]], fiche: ["freinage", "Frein à main"] },
    ],
    steps: [
      { t: "Câble avant (3) accroché au levier (2).", p: [3] },
      { t: "Palonnier et écrou (4) en place, écrou desserré.", p: [4] },
      { t: "Câbles arrière (5) accrochés aux mâchoires. Roues levées, serre l'écrou (4) jusqu'à ce que les roues bloquent entre le 3e et le 5e cran. Levier desserré, elles doivent tourner librement.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ bleeding */
  V("purge", {
    title: "Purge des freins", sub: "L'ordre des roues et le matériel", vb: [460, 300],
    parts: [
      { n: 1, name: "Bocal de liquide de frein", desc: "Toujours au-dessus du mini pendant la purge, sinon de l'air entre.", desc107: "Toujours au-dessus du mini. Environ 1 litre de DOT 4 pour une purge complète.", svg: R(200, 20, 60, 40, { rx: 6 }) + L(204, 30, 256, 30, { w: 1 }) + T(230, 52, "MAX"), m: [280, 30], moves: [], fiche: ["freinage", "Purge"] },
      { n: 2, name: "Arrière droit : en premier", desc: "La roue la plus loin du maître-cylindre.", svg: C(370, 250, 26) + T(370, 255, "1"), m: [410, 250], moves: [], fiche: ["freinage", "Purge"] },
      { n: 3, name: "Arrière gauche : en deuxième", desc: "", svg: C(90, 250, 26) + T(90, 255, "2"), m: [50, 250], moves: [], fiche: ["freinage", "Purge"] },
      { n: 4, name: "Avant droit : en troisième", desc: "", svg: C(370, 110, 26) + T(370, 115, "3"), m: [410, 110], moves: [], fiche: ["freinage", "Purge"] },
      { n: 5, name: "Avant gauche : en dernier", desc: "La plus près du maître-cylindre, côté conducteur. Ordre classique, à vérifier dans le manuel.", svg: C(90, 110, 26) + T(90, 115, "4"), m: [50, 110], moves: [], fiche: ["freinage", "Purge"] },
      { n: 6, name: "Tuyau transparent et bocal de récupération", desc: "Sur la vis de purge : on voit les bulles sortir.", svg: P("M370 250 C 400 220, 430 200, 440 160", { w: 2, d: true }) + R(424, 120, 30, 40, { rx: 4 }), m: [440, 104], moves: [[1, 0, -40]] },
    ],
    steps: [
      { t: "Bocal (1) plein. Tuyau (6) sur la vis de purge de l'arrière droit (2). L'aide appuie et tient la pédale, tu ouvres, tu refermes, il relâche. Jusqu'à liquide clair sans bulles.", p: [6, 2] },
      { t: "Même chose à l'arrière gauche (3), puis l'avant droit (4), puis l'avant gauche (5). Surveille le bocal entre chaque roue.", p: [3, 4, 5] },
      { t: "Vis refermées, niveau au maximum, pédale ferme. Ne fais pas travailler l'ABS pendant la purge.", t107: "Vis refermées, niveau au maximum, pédale ferme. Raccords de tuyau rigide : 15 Nm. Ne fais pas travailler l'ABS pendant la purge.", p: [1] },
    ],
  });

  /* ------------------------------------------------------------ brake hose */
  V("flexible", {
    title: "Flexible de frein", sub: "Entre le tuyau rigide et l'étrier", vb: [460, 220],
    parts: [
      { n: 1, name: "Étrier", desc: "Reste sur la voiture.", svg: R(360, 60, 80, 100, { rx: 8, f: "h" }), m: [400, 46], moves: [] },
      { n: 2, name: "Tuyau rigide et son raccord", desc: "Dévissé en premier avec une clé à tuyauter.", desc107: "Dévissé en premier avec une clé à tuyauter de 11 mm. Remontage : 15 Nm.", svg: L(10, 110, 80, 110, { w: 3 }) + HEX(86, 110, 8), m: [40, 90], moves: [], fiche: ["freinage", "Flexibles"] },
      { n: 3, name: "Agrafe du support", desc: "Tient le flexible sur la caisse.", svg: R(96, 96, 8, 28, { f: "k" }), m: [100, 146], moves: [[2, 0, 50]] },
      { n: 4, name: "Flexible de frein", desc: "Neuf s'il est fendu ou gonflé. Jamais vrillé.", svg: P("M104 110 C 180 110, 240 60, 330 100", { w: 6 }), m: [220, 64], moves: [[1, 0, 60]], fiche: ["freinage", "Flexibles"] },
      { n: 5, name: "Vis creuse (banjo) et 2 rondelles cuivre", desc: "Rondelles toujours neuves.", desc107: "Rondelles toujours neuves. Serrage sur l'étrier : 30 Nm.", svg: R(330, 92, 10, 20, { f: "k" }) + R(342, 98, 18, 8, { f: "g" }) + HEX(326, 102, 6), m: [330, 140], moves: [[3, 0, 60]], fiche: ["freinage", "Flexibles"] },
    ],
    steps: [
      { t: "Flexible neuf (4) présenté sans le tordre.", p: [4] },
      { t: "Raccord rigide (2) vissé à la main, agrafe (3) remise.", p: [3] },
      { t: "Vis creuse (5) avec rondelles neuves sur l'étrier, puis serrage des deux raccords. Purge la roue, pédale appuyée : pas de fuite.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ CV boot */
  V("soufflet_cardan", {
    title: "Soufflet de cardan", sub: "Côté roue", vb: [460, 220],
    parts: [
      { n: 1, name: "Arbre de cardan", desc: "Reste en place si on change seulement le soufflet.", svg: R(10, 100, 250, 16, { f: "g" }), m: [40, 86], moves: [] },
      { n: 2, name: "Joint homocinétique (tête de cardan)", desc: "S'il claque en braquant, le cardan complet se change.", svg: C(330, 108, 36) + R(366, 100, 70, 16, { f: "g" }), m: [330, 160], moves: [[1, 90, 0]], fiche: [["direction-et-transmission", "Soufflet de cardan"], ["direction-et-transmission", "Cardan avant et soufflet"]] },
      { n: 3, name: "Petit collier", desc: "Côté arbre.", svg: R(196, 96, 6, 24, { f: "k" }), m: [192, 140], moves: [[3, 0, 50]] },
      { n: 4, name: "Soufflet", desc: "Fendu : graisse projetée. À changer vite avant que le joint ne s'use.", svg: P("M200 100 L230 92 L250 108 L270 84 L290 104 L300 76 L300 140 L290 112 L270 132 L250 108 L230 124 L200 116 Z", { fill: true, f: "w", w: 1.6 }), m: [250, 60], moves: [[2, 0, -60]], fiche: [["direction-et-transmission", "Soufflet de cardan"], ["direction-et-transmission", "Cardan avant et soufflet"]] },
      { n: 5, name: "Graisse du kit", desc: "Toute la graisse du sachet, dans le joint et le soufflet.", svg: C(330, 108, 14, { f: "k" }), m: [380, 60], moves: [[2, 90, 0]] },
      { n: 6, name: "Grand collier", desc: "Côté tête de cardan, serré à la pince.", svg: R(298, 70, 6, 76, { f: "k" }), m: [314, 196], moves: [[4, 0, 60]] },
    ],
    steps: [
      { t: "Petit collier (3) et soufflet neuf (4) enfilés sur l'arbre.", p: [4] },
      { t: "Graisse (5) dans le joint, joint (2) remis sur l'arbre jusqu'au clic du jonc.", p: [2, 5] },
      { t: "Soufflet à sa place, petit collier (3) serré.", p: [3] },
      { t: "Grand collier (6) serré à la pince. Le soufflet ne doit pas être vrillé.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ window regulator */
  V("leve_vitre", {
    title: "Lève-vitre", sub: "Porte vue de l'intérieur, panneau enlevé", vb: [460, 300],
    parts: [
      { n: 1, name: "Caisson de porte", desc: "Reste sur la voiture.", svg: R(20, 60, 300, 220, { rx: 10, f: "h" }), m: [30, 50], moves: [] },
      { n: 2, name: "Vitre", desc: "Calée à mi-hauteur avec un bout de bois pendant le travail.", svg: R(60, 10, 220, 120, { rx: 6 }), m: [170, 24], moves: [[3, 0, -110]], fiche: ["electricite", "Lève-vitre"] },
      { n: 3, name: "Mécanisme (rails et câbles)", desc: "Vissé ou riveté dans la porte. Câble cassé : le mécanisme se change.", svg: L(120, 110, 120, 260, { w: 4 }) + L(220, 110, 220, 260, { w: 4 }) + P("M120 130 L220 240 M120 240 L220 130", { w: 1.5 }), m: [170, 186], moves: [[1, 0, 0]], fiche: ["electricite", "Lève-vitre"] },
      { n: 4, name: "Moteur (vitre électrique) ou manivelle", desc: "Teste-le sur la batterie avant de le changer.", svg: C(170, 240, 22, { f: "g" }), m: [200, 270], moves: [[2, 0, 40]], fiche: ["electricite", "Lève-vitre"] },
      { n: 5, name: "Clips de vitre", desc: "Tiennent la vitre sur le chariot. Ils cassent souvent.", svg: R(150, 122, 12, 10, { f: "k" }) + R(184, 122, 12, 10, { f: "k" }), m: [230, 140], moves: [[4, 0, -30]], fiche: ["electricite", "Lève-vitre"] },
      { n: 6, name: "Membrane étanche", desc: "Recollée avec du ruban étanche, sinon l'eau entre dans l'habitacle.", svg: R(40, 140, 260, 130, { f: "n", d: true }), m: [300, 140], moves: [[5, 300, 0]] },
      { n: 7, name: "Panneau de porte", desc: "Déclipsé avec des leviers en plastique : les clips cassent.", svg: R(40, 60, 280, 230, { rx: 12, f: "n" }), m: [380, 70], moves: [[6, 620, 0]] },
    ],
    steps: [
      { t: "Mécanisme (3) en place, pas encore serré à fond.", p: [3] },
      { t: "Moteur ou manivelle (4) branché.", p: [4] },
      { t: "Vitre (2) descendue sur le chariot.", p: [2] },
      { t: "Clips (5) refermés sur la vitre. Essaie la montée et la descente.", p: [5] },
      { t: "Membrane (6) recollée sur tout le tour.", p: [6] },
      { t: "Panneau (7) reclipsé, poignée et commandes revissées.", p: [7] },
    ],
  });

  /* ------------------------------------------------------------ battery */
  V("batterie", {
    title: "Batterie", sub: "Dans son bac, compartiment moteur", vb: [440, 260],
    parts: [
      { n: 1, name: "Bac de batterie", desc: "Propre et sec. Une batterie qui bouge use les câbles.", svg: R(60, 200, 260, 30, { f: "h" }), m: [50, 214], moves: [] },
      { n: 2, name: "Batterie", desc: "Même taille et même côté des bornes que l'ancienne.", svg: R(80, 90, 220, 110, { rx: 4 }) + T(190, 150, "batterie"), m: [190, 180], moves: [[1, 0, -40]], fiche: ["electricite", "Batterie"] },
      { n: 3, name: "Bride de fixation", desc: "Serrée : la batterie ne doit pas bouger.", svg: R(70, 196, 240, 6, { f: "k" }) + BOLT(330, 180, 30, true), m: [350, 196], moves: [[2, 60, 0]] },
      { n: 4, name: "Cosse plus (rouge) et son cache", desc: "Branchée en premier au remontage.", svg: R(110, 74, 24, 16, { f: "g" }) + P("M122 74 C 122 30, 60 20, 10 20", { w: 4 }) + T(122, 70, "+"), m: [60, 40], moves: [[3, 0, -30]], fiche: ["electricite", "Batterie"] },
      { n: 5, name: "Cosse moins (masse)", desc: "Branchée en dernier, débranchée en premier.", svg: R(250, 74, 24, 16, { f: "g" }) + P("M262 74 C 262 30, 330 20, 430 20", { w: 4 }) + T(262, 70, "−"), m: [380, 40], moves: [[4, 0, -30]], fiche: ["compartiment-moteur", "Masses"] },
    ],
    steps: [
      { t: "Batterie (2) posée dans le bac propre.", p: [2] },
      { t: "Bride (3) serrée.", p: [3] },
      { t: "Cosse plus (4), puis son cache.", p: [4] },
      { t: "Cosse moins (5) en dernier. Refais l'heure et la radio si besoin.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ horn */
  V("klaxon", {
    title: "Klaxon", sub: "Derrière le pare-chocs avant", vb: [420, 220],
    parts: [
      { n: 1, name: "Traverse avant", desc: "Le klaxon se visse sur une patte.", svg: R(20, 40, 380, 30, { f: "h" }), m: [30, 30], moves: [] },
      { n: 2, name: "Klaxon", desc: "Teste-le directement sur la batterie avant de le changer : s'il sonne, cherche le fusible, le relais ou le fil.", svg: C(200, 130, 40) + C(200, 130, 12, { f: "g" }) + R(194, 70, 12, 22, { f: "g" }), m: [250, 170], moves: [[1, 0, 40]], fiche: ["electricite", "Klaxon"] },
      { n: 3, name: "Écrou de fixation", desc: "", svg: HEX(200, 80, 7), m: [228, 84], moves: [[2, 0, 60]] },
      { n: 4, name: "Connecteur", desc: "Bien enfoncé, sans oxydation.", svg: R(150, 120, 18, 14, { f: "k" }) + P("M150 127 C 100 127, 60 150, 20 150", { w: 2 }), m: [80, 170], moves: [[3, -40, 40]], fiche: ["electricite", "Klaxon"] },
    ],
    steps: [
      { t: "Klaxon (2) sur sa patte.", p: [2] },
      { t: "Écrou (3) serré.", p: [3] },
      { t: "Connecteur (4). Essaie le klaxon.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ front indicator / side light */
  V("clignotant_av", {
    title: "Clignotant et veilleuse avant", sub: "Arrière du bloc optique", vb: [420, 220],
    parts: [
      { n: 1, name: "Bloc optique", desc: "", svg: R(10, 30, 160, 160, { rx: 20, f: "h" }) + C(170, 70, 18) + C(170, 150, 18), m: [20, 20], moves: [] },
      { n: 2, name: "Douille de clignotant", desc: "Se tourne d'un quart de tour pour sortir.", svg: R(170, 60, 40, 20, { f: "g" }) + R(210, 64, 10, 12, { f: "k" }), m: [230, 50], moves: [[2, 90, 0]], fiche: [["electricite", "Ampoules de veilleuse"], ["electricite", "Ampoules ("]] },
      { n: 3, name: "Ampoule de clignotant (orange ou à ergots)", desc: "Pousser et tourner. Même modèle que l'ancienne.", svg: C(176, 70, 10), m: [150, 40], moves: [[1, 50, 0]], fiche: [["electricite", "Ampoules de veilleuse"], ["electricite", "Ampoules ("]] },
      { n: 4, name: "Douille et ampoule de veilleuse", desc: "Petite ampoule sans culot, tirée tout droit.", svg: R(170, 140, 40, 20, { f: "g" }) + R(160, 144, 12, 12, { f: "w" }), m: [230, 176], moves: [[3, 90, 0]], fiche: [["electricite", "Ampoules de veilleuse"], ["electricite", "Ampoules ("]] },
    ],
    steps: [
      { t: "Ampoule de clignotant (3) dans sa douille.", p: [3] },
      { t: "Douille (2) remise d'un quart de tour.", p: [2] },
      { t: "Veilleuse (4) remise. Essaie clignotants et feux de position.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ number plate lamp */
  V("immat", {
    title: "Éclairage de plaque", sub: "Au-dessus de la plaque arrière", sub107: "De chaque côté de la plaque arrière", img: "toy-plaque|eper-feux-arriere", vb: [420, 200],
    parts: [
      { n: 1, name: "Hayon ou pare-chocs", desc: "", svg: R(20, 30, 380, 50, { f: "h" }), m: [30, 22], moves: [] },
      { n: 2, name: "Cabochon (verre)", desc: "Se déclipse avec un petit tournevis plat, sans forcer.", svg: R(160, 80, 100, 24, { rx: 4 }), m: [280, 92], moves: [[2, 0, 60]], fiche: [["electricite", "Ampoule d'éclairage"], ["electricite", "Ampoules ("]] },
      { n: 3, name: "Ampoule (navette ou culot verre)", desc: "Tirée tout droit. Même modèle.", svg: R(180, 84, 60, 10, { rx: 5, f: "g" }), m: [210, 130], moves: [[1, 0, 40]], fiche: [["electricite", "Ampoule d'éclairage"], ["electricite", "Ampoules ("]] },
    ],
    steps: [
      { t: "Ampoule neuve (3) dans ses contacts.", p: [3] },
      { t: "Cabochon (2) reclipsé. Allume les feux et vérifie.", p: [2] },
    ],
  });

  /* ------------------------------------------------------------ anti-roll bar bushes */
  V("silentbloc_barre", {
    title: "Silentblocs de barre stabilisatrice", sub: "Sous le berceau avant", vb: [440, 220],
    parts: [
      { n: 1, name: "Berceau", desc: "Les paliers se vissent dessous.", svg: R(20, 20, 400, 40, { f: "h" }), m: [30, 12], moves: [] },
      { n: 2, name: "Barre stabilisatrice", desc: "Reste en place, juste soulagée.", svg: R(10, 110, 420, 14, { f: "g" }), m: [400, 140], moves: [] },
      { n: 3, name: "Silentblocs (paliers caoutchouc)", desc: "Fendus ou durs : claquements. Un peu de graisse silicone à l'intérieur.", svg: R(100, 96, 40, 42, { rx: 8 }) + R(300, 96, 40, 42, { rx: 8 }), m: [200, 90], moves: [[1, 0, 50]], fiche: [["suspension", "Silentblocs de barre"], ["suspension", "Biellettes et silentblocs"]] },
      { n: 4, name: "Brides et vis", desc: "Serrage final voiture sur ses roues.", svg: P("M94 60 V96 Q120 150 146 96 V60", { w: 3 }) + P("M294 60 V96 Q320 150 346 96 V60", { w: 3 }) + BOLT(94, 40, 20, true) + BOLT(146, 40, 20, true), m: [380, 60], moves: [[2, 0, 90]], fiche: [["suspension", "Silentblocs de barre"], ["suspension", "Biellettes et silentblocs"]] },
    ],
    steps: [
      { t: "Silentblocs neufs (3) sur la barre, fente vers l'arrière.", p: [3] },
      { t: "Brides (4) vissées, serrage final roues au sol.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ front wheel bearing */
  V("roulement_av", {
    title: "Roulement de roue avant", sub: "Pivot sorti, sur l'établi", vb: [480, 240],
    parts: [
      { n: 1, name: "Pivot (fusée)", desc: "Sorti de la voiture comme pour le cardan.", svg: R(150, 40, 80, 160, { rx: 10, f: "h" }) + C(190, 120, 34, { f: "w" }), m: [190, 26], moves: [] },
      { n: 2, name: "Roulement", desc: "Toujours à la presse, jamais au marteau. Il ne se réutilise pas.", svg: C(190, 120, 30) + C(190, 120, 18, { f: "g" }), m: [80, 120], moves: [[1, -130, 0]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 3, name: "Circlip", desc: "Bien au fond de sa gorge.", svg: C(190, 120, 33, { f: "n" }) + R(186, 84, 8, 6, { f: "k" }), m: [80, 180], moves: [[2, -110, 60]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 4, name: "Moyeu", desc: "Enfoncé à la presse en tenant la bague intérieure.", svg: R(230, 100, 60, 40, { f: "g" }) + R(290, 80, 14, 80), m: [330, 60], moves: [[3, 90, 0]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 5, name: "Écrou de cardan", desc: "Neuf.", desc107: "Neuf, 216 Nm roues au sol.", svg: HEX(320, 120, 10), m: [400, 120], moves: [[4, 120, 0]], fiche: ["direction-et-transmission", "Cardan"] },
    ],
    steps: [
      { t: "Roulement neuf (2) pressé dans le pivot par la bague extérieure.", p: [2] },
      { t: "Circlip (3) dans sa gorge.", p: [3] },
      { t: "Moyeu (4) pressé en tenant la bague intérieure.", p: [4] },
      { t: "Pivot remonté sur la voiture, cardan engagé, écrou (5) neuf.", t107: "Pivot remonté (boulon sur la jambe 48 Nm), cardan engagé, écrou (5) neuf à 216 Nm roues au sol.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ 107 only, copies of Panda drawings */
  copy("filtre_air_p", "filtre_air_107", "107", { sub: "Boîtier sur le moteur 1.4 HDi", parts: { 2: { desc: "Dans le même sens que l'ancien. Ne jamais rouler sans filtre : le turbo s'abîme." } } });
  copy("habitacle_p", "habitacle_107", "107", { sub: "Derrière la boîte à gants", parts: { 1: { desc: "Se sort à la main, sans outil." } } });
  copy("support_p", "support_107", "107", {
    parts: { 3: { fiche: ["moteur-diesel", "Supports"] }, 4: { fiche: ["moteur-diesel", "Supports"] } },
  });

  /* ------------------------------------------------------------ 107 air flow meter */
  V("debitmetre_107", {
    car: "107", title: "Débitmètre d'air", sub: "Entre le filtre à air et le turbo", vb: [460, 200],
    parts: [
      { n: 1, name: "Boîtier de filtre à air", desc: "", svg: R(10, 50, 110, 100, { rx: 8, f: "h" }), m: [20, 40], moves: [] },
      { n: 2, name: "Débitmètre", desc: "Mesure l'air aspiré. Ne touche jamais le fil chaud à l'intérieur. Nettoyant spécial seulement.", svg: R(120, 76, 90, 48, { rx: 6 }) + R(150, 56, 30, 20, { f: "g" }), m: [165, 150], moves: [[1, 0, 40]], fiche: ["moteur-diesel", "Débitmètre"] },
      { n: 3, name: "Connecteur", desc: "Bien enfoncé. Voyant moteur ou manque de puissance : vérifie-le d'abord.", svg: R(156, 40, 18, 14, { f: "k" }), m: [196, 34], moves: [[2, 0, -30]], fiche: ["moteur-diesel", "Débitmètre"] },
      { n: 4, name: "Durite vers le turbo et colliers", desc: "Une prise d'air ici fausse la mesure.", svg: R(210, 84, 240, 32, { rx: 14, f: "g" }) + R(214, 80, 8, 40, { f: "k" }), m: [330, 70], moves: [[3, 60, 0]] },
    ],
    steps: [
      { t: "Débitmètre (2) sur le boîtier, flèche dans le sens de l'air.", p: [2] },
      { t: "Connecteur (3).", p: [3] },
      { t: "Durite (4) et colliers serrés. Efface les codes défaut si besoin.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ Panda crank sensor */
  V("pmh_p", {
    car: "panda", title: "Capteur PMH (régime moteur)", sub: "Près du volant moteur ou de la poulie", vb: [440, 220],
    parts: [
      { n: 1, name: "Carter et couronne dentée", desc: "Le capteur lit les dents qui passent devant lui.", svg: R(20, 60, 220, 140, { f: "h" }) + C(130, 210, 70, { f: "n", d: true }), m: [30, 50], moves: [] },
      { n: 2, name: "Capteur PMH", desc: "Moteur qui cale ou ne démarre plus, compte-tours qui tombe : souvent lui.", svg: R(120, 30, 20, 60, { rx: 4, f: "g" }), m: [160, 40], moves: [[1, 0, -40]], fiche: ["moteur", "Capteurs courants"] },
      { n: 3, name: "Vis de fixation", desc: "Une seule vis en général.", svg: BOLT(150, 44, 20, true), m: [190, 80], moves: [[2, 40, -60]] },
      { n: 4, name: "Connecteur et câble", desc: "Câble passé loin des pièces chaudes.", svg: P("M130 30 C 130 6, 300 6, 420 20", { w: 2 }) + R(400, 12, 30, 16), m: [330, 40], moves: [[3, 0, -20]], fiche: ["moteur", "Capteurs courants"] },
    ],
    steps: [
      { t: "Capteur (2) enfoncé dans son logement propre.", p: [2] },
      { t: "Vis (3) serrée sans forcer.", p: [3] },
      { t: "Connecteur (4). Efface les codes défaut et démarre.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ Panda hydraulic clutch */
  V("embrayage_hydro_p", {
    car: "panda", title: "Embrayage hydraulique", sub: "Si ta Panda n'a pas de câble", vb: [480, 240],
    parts: [
      { n: 1, name: "Pédale d'embrayage", desc: "", svg: L(40, 20, 40, 200, { w: 5 }) + R(20, 196, 40, 10, { f: "k" }), m: [24, 130], moves: [] },
      { n: 2, name: "Bocal (souvent partagé avec les freins)", desc: "Niveau bas : fuite à chercher.", svg: R(120, 10, 50, 34, { rx: 6 }), m: [190, 20], moves: [], fiche: ["pedales", "Pédale d'embrayage, version hydraulique"] },
      { n: 3, name: "Émetteur (derrière la pédale)", desc: "Fuite sur la moquette côté pédale : c'est lui.", svg: R(60, 60, 70, 30, { rx: 6 }) + L(42, 75, 60, 75, { w: 3 }) + L(145, 44, 110, 60, { w: 2 }), m: [96, 106], moves: [[1, 40, 0]], fiche: ["pedales", "Pédale d'embrayage, version hydraulique"] },
      { n: 4, name: "Tuyau", desc: "Rigide puis souple, vers la boîte.", svg: P("M130 75 C 200 75, 280 140, 360 140", { w: 3 }), m: [250, 96], moves: [[2, 0, 30]] },
      { n: 5, name: "Récepteur et vis de purge", desc: "Sur la boîte. Après toute ouverture : purge comme un frein.", svg: R(360, 120, 80, 40, { rx: 6 }) + R(400, 108, 8, 12, { f: "k" }), m: [400, 186], moves: [[3, 40, 0]], fiche: ["pedales", "Pédale d'embrayage, version hydraulique"] },
    ],
    steps: [
      { t: "Émetteur (3) vissé derrière la pédale, tige accrochée.", p: [3] },
      { t: "Tuyau (4) raccordé.", p: [4] },
      { t: "Récepteur (5) sur la boîte. Remplis le bocal (2), purge par la vis du récepteur jusqu'à ce qu'il n'y ait plus de bulles, pédale ferme.", p: [5] },
    ],
  });
})();
