/* Exploded views for the Fiat Panda 2 (169) 1.2 8V only (car: "panda", ids ending in "_p").
   Same format as eclates.js. Where the part is drawn the same way as on the 107, the 107 view is
   copied and its texts and fiches are changed (copy()). No torque is given when the wiki has none. */
(function () {
  "use strict";
  const a = (o, k, d) => (o && o[k] !== undefined ? o[k] : d);
  const cls = o => [a(o, "f", "w"), a(o, "d", false) ? "d" : ""].join(" ");
  const R = (x, y, w, h, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a(o, "rx", 2)}" class="${cls(o)}"/>`;
  const C = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls(o)}"/>`;
  const L = (x1, y1, x2, y2, o) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln ${a(o, "d", false) ? "d" : ""}" style="stroke-width:${a(o, "w", 1.5)}"/>`;
  const P = (d, o) => `<path d="${d}" class="${a(o, "fill", false) ? cls(o) : "ln " + (a(o, "d", false) ? "d" : "")}" style="stroke-width:${a(o, "w", 1.5)}"/>`;
  const T = (x, y, s, o) => `<text x="${x}" y="${y}" class="tx" text-anchor="${a(o, "an", "middle")}">${s}</text>`;
  const HEX = (x, y, r) => `<polygon class="k" points="${[0, 1, 2, 3, 4, 5].map(i => `${(x + r * Math.cos(i * Math.PI / 3)).toFixed(1)},${(y + r * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(" ")}"/>`;
  const BOLT = (x, y, len, vertical) => vertical ? R(x - 6, y - 5, 12, 6, { f: "k" }) + R(x - 2.5, y, 5, len, { f: "g" }) : R(x - 6, y - 6, 6, 12, { f: "k" }) + R(x, y - 2.5, len, 5, { f: "g" });
  const E = window.ECLATES || (window.ECLATES = {});
  const V = (id, o) => { E[id] = Object.assign({ car: "panda" }, o); };
  // copy a 107 view: o = {title, sub, parts: {n: {name, desc, fiche}}, steps: [...]}
  const copy = (from, id, o) => {
    const src = JSON.parse(JSON.stringify(E[from]));
    const v = Object.assign(src, { car: "panda" }, o.title ? { title: o.title } : {}, o.sub ? { sub: o.sub } : {});
    for (const p of v.parts) if (o.parts && o.parts[p.n]) Object.assign(p, o.parts[p.n]);
    if (o.steps) v.steps = o.steps;
    E[id] = v;
  };

  /* ------------------------------------------------------------ oil change */
  V("vidange_p", {
    title: "Vidange et filtre à huile", sub: "Moteur 1.2 8V vu de face", vb: [440, 300],
    parts: [
      { n: 1, name: "Moteur et carter d'huile", desc: "Huile 5W-40 ACEA C3, norme Fiat 9.55535-S2. Environ 2,8 litres (une source dit 3,5) : finis toujours à la jauge.",
        svg: R(80, 40, 220, 150, { f: "h" }) + R(70, 190, 240, 50, { rx: 8 }) + T(190, 220, "carter"), m: [60, 60], moves: [] },
      { n: 2, name: "Bouchon de vidange et son joint", desc: "En bas du carter. Joint neuf à chaque vidange.",
        svg: R(180, 240, 22, 8) + HEX(191, 254, 7), m: [222, 262], moves: [[1, 0, 30]], fiche: ["entretien", "Vidange"] },
      { n: 3, name: "Filtre à huile", desc: "Joint huilé, vissé à la main seulement.",
        svg: R(310, 120, 46, 64, { rx: 6 }) + R(304, 140, 6, 24, { f: "g" }), m: [376, 116], moves: [[2, 50, 0]], fiche: ["entretien", "Vidange"] },
      { n: 4, name: "Bouchon de remplissage", desc: "Sur le cache-culbuteurs.", svg: R(130, 26, 30, 14, { f: "k" }), m: [110, 14], moves: [[3, 0, -24]], fiche: ["entretien", "Vidange"] },
      { n: 5, name: "Jauge d'huile", desc: "À l'avant du moteur. Niveau voiture à plat, quelques minutes après l'arrêt.",
        svg: L(250, 10, 250, 150, { w: 3 }) + R(242, 2, 16, 10, { f: "g" }), m: [276, 14], moves: [[4, 0, -30]], fiche: ["entretien", "Vidange"] },
    ],
    steps: [
      { t: "Bouchon de vidange (2) avec un joint neuf.", p: [2] },
      { t: "Filtre neuf (3) : joint huilé, vissé à la main.", p: [3] },
      { t: "Verse environ 2,5 litres par le bouchon (4), attends, puis complète petit à petit.", p: [4] },
      { t: "Jauge (5) : niveau au maxi. Démarre, coupe, attends, revérifie.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ spark plugs and coil */
  V("bougies_p", {
    title: "Bougies et bobine d'allumage", sub: "Dessus du moteur 1.2 8V, 4 cylindres", vb: [440, 260],
    parts: [
      { n: 1, name: "Culasse (aluminium)", desc: "Filetage fragile : bougie toujours vissée à la main d'abord, moteur froid.",
        svg: R(20, 150, 400, 90, { f: "h" }) + [70, 170, 270, 370].map(x => R(x - 8, 142, 16, 10)).join(""), m: [30, 140], moves: [] },
      { n: 2, name: "Bougies d'allumage (x4)", desc: "Tous les 30 000 km ou 2 ans. Référence et écartement : carnet ou plaque. Le 1.1 et le 1.2 n'ont pas les mêmes.",
        svg: [70, 170, 270, 370].map(x => R(x - 4, 96, 8, 50, { f: "g" }) + R(x - 7, 84, 14, 14, { f: "w" })).join(""), m: [120, 108], moves: [[1, 0, -30]], fiche: ["entretien", "Bougies"] },
      { n: 3, name: "Fils ou capuchons de bougie", desc: "Remets chacun sur sa bougie : repère-les avant.",
        svg: [70, 170, 270, 370].map(x => L(x, 84, x, 60, { w: 3 })).join(""), m: [300, 64], moves: [[2, 0, -30]], fiche: ["moteur", "Bobine"] },
      { n: 4, name: "Bobine d'allumage", desc: "Ratés, moteur qui tremble, voyant : souvent elle. La 169 et la 312 n'ont pas la même.",
        svg: R(150, 20, 140, 40, { rx: 6 }) + R(200, 8, 40, 12, { f: "g" }), m: [320, 30], moves: [[3, 0, -40]], fiche: ["moteur", "Bobine"] },
    ],
    steps: [
      { t: "Bougies neuves (2) vissées à la main, puis serrées au couple du fabricant de la bougie. Ne force jamais.", p: [2] },
      { t: "Fils ou capuchons (3) chacun sur sa bougie.", p: [3] },
      { t: "Bobine (4) vissée et connecteur rebranché. Rebranche la batterie et démarre.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ throttle body */
  V("papillon_p", {
    title: "Boîtier papillon", sub: "À l'avant du moteur, sur l'admission", vb: [440, 240],
    parts: [
      { n: 1, name: "Collecteur d'admission", desc: "Reste sur le moteur.", svg: R(20, 60, 120, 120, { f: "h" }), m: [30, 50], moves: [] },
      { n: 2, name: "Joint", desc: "Neuf s'il est abîmé.", svg: R(140, 80, 6, 80, { f: "k" }), m: [143, 180], moves: [[1, 30, 0]], fiche: ["moteur", "Corps de papillon"] },
      { n: 3, name: "Boîtier papillon", desc: "Nettoyé au produit spécial, papillon essuyé sans forcer, moteur froid.",
        svg: R(146, 70, 70, 100, { rx: 8 }) + C(181, 120, 30) + L(160, 104, 202, 136, { w: 2.5 }), m: [181, 56], moves: [[2, 80, 0]], fiche: ["moteur", "Corps de papillon"] },
      { n: 4, name: "Connecteur (et câble d'accélérateur selon l'année)", desc: "Câble ou prise électrique seule : regarde ta voiture.", svg: R(186, 168, 24, 14, { f: "g" }) + P("M198 182 C 198 220, 300 230, 420 220", { w: 1.5 }), m: [330, 210], moves: [[3, 80, 20]], fiche: ["pedales", "Pédale d'accélérateur"] },
      { n: 5, name: "Durite d'air et collier", desc: "Arrive du filtre à air. Collier bien serré.", svg: R(216, 96, 160, 48, { rx: 20, f: "g" }) + R(224, 92, 8, 56, { f: "k" }), m: [400, 100], moves: [[4, 60, 0]] },
    ],
    steps: [
      { t: "Joint (2) en place.", p: [2] },
      { t: "Boîtier propre et sec (3) vissé.", p: [3] },
      { t: "Connecteur ou câble (4).", p: [4] },
      { t: "Durite d'air (5) et collier. Batterie rebranchée, laisse tourner au ralenti quelques minutes : le ralenti se réapprend.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ lambda sensor */
  V("lambda_p", {
    title: "Sonde lambda", sub: "Sur l'échappement, avant le catalyseur", vb: [440, 220],
    parts: [
      { n: 1, name: "Tube d'échappement", desc: "Il y a une sonde avant et une après le catalyseur.", svg: R(10, 120, 420, 40, { rx: 20, f: "h" }) + R(196, 108, 28, 12), m: [30, 110], moves: [] },
      { n: 2, name: "Sonde lambda", desc: "Graisse haute température sur le filetage seulement, jamais sur le bout. Moteur froid.",
        svg: R(200, 50, 20, 60, { f: "g" }) + HEX(210, 70, 12), m: [240, 56], moves: [[1, 0, -40]], fiche: ["moteur", "Sonde lambda"] },
      { n: 3, name: "Câble et connecteur", desc: "Câble passé loin de l'échappement, dans ses clips.", svg: P("M210 50 C 210 10, 330 20, 420 14", { w: 2 }) + R(400, 6, 30, 16, { f: "w" }), m: [340, 50], moves: [[2, 0, -20]], fiche: ["moteur", "Sonde lambda"] },
    ],
    steps: [
      { t: "Sonde (2) vissée à la main, puis serrée avec la clé spéciale.", p: [2] },
      { t: "Câble (3) dans ses clips, connecteur branché. Efface les codes défaut si besoin.", p: [3] },
    ],
  });

  /* ------------------------------------------------------------ air filter */
  V("filtre_air_p", {
    title: "Filtre à air", sub: "Boîtier sur le côté du moteur", vb: [420, 260],
    parts: [
      { n: 1, name: "Fond du boîtier", desc: "Nettoie les feuilles et la poussière avant de poser le filtre.", svg: R(60, 150, 300, 90, { rx: 8, f: "h" }), m: [70, 140], moves: [] },
      { n: 2, name: "Filtre à air", desc: "Dans le même sens que l'ancien.", svg: R(80, 120, 260, 30, { f: "g" }) + [100, 140, 180, 220, 260, 300].map(x => L(x, 122, x, 148, { w: 1 })).join(""), m: [360, 120], moves: [[1, 0, -40]], fiche: ["entretien", "Filtre à air"] },
      { n: 3, name: "Couvercle", desc: "Bien posé sur tout le tour.", svg: R(60, 90, 300, 30, { rx: 8 }), m: [210, 70], moves: [[2, 0, -80]], fiche: ["entretien", "Filtre à air"] },
      { n: 4, name: "Clips ou vis", desc: "Tous refermés, sinon le moteur aspire de l'air non filtré.", svg: R(50, 110, 12, 30, { f: "k" }) + R(358, 110, 12, 30, { f: "k" }), m: [30, 90], moves: [[3, 0, -110]] },
    ],
    steps: [
      { t: "Filtre neuf (2) dans le fond propre.", p: [2] },
      { t: "Couvercle (3) bien à plat.", p: [3] },
      { t: "Clips (4) tous fermés.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ cabin filter */
  V("habitacle_p", {
    title: "Filtre d'habitacle", sub: "Derrière la boîte à gants ou sous la planche", vb: [420, 240],
    parts: [
      { n: 1, name: "Logement du filtre", desc: "Certaines Panda de base n'en ont pas : vérifie avant d'acheter.", svg: R(80, 60, 260, 140, { f: "h" }), m: [70, 50], moves: [] },
      { n: 2, name: "Filtre d'habitacle", desc: "Flèche dans le sens de l'air.", svg: R(100, 90, 220, 80, { f: "g" }) + P("M160 130 H260 l-10 -8 m10 8 l-10 8", { w: 2 }), m: [210, 70], moves: [[1, 0, 160]], fiche: ["entretien", "Filtre d'habitacle"] },
      { n: 3, name: "Trappe", desc: "Se clipse ou se visse.", svg: R(96, 86, 228, 8, { f: "k" }), m: [350, 90], moves: [[2, 0, 260]] },
    ],
    steps: [
      { t: "Filtre (2) glissé, flèche dans le sens de l'air.", p: [2] },
      { t: "Trappe (3) refermée.", p: [3] },
    ],
  });

  /* ------------------------------------------------------------ rear hub */
  V("moyeu_ar_p", {
    title: "Moyeu et roulement arrière", sub: "Roue arrière, vue de côté", vb: [460, 240],
    parts: [
      { n: 1, name: "Fusée et plateau de frein", desc: "Restent sur l'essieu.", svg: R(10, 70, 70, 100, { f: "h" }) + R(80, 30, 10, 180, { f: "g" }) + R(90, 110, 70, 20, { f: "g" }), m: [24, 60], moves: [] },
      { n: 2, name: "Moyeu avec roulement (kit)", desc: "Le kit ne se réutilise pas.", svg: R(100, 90, 40, 60, { rx: 6 }) + C(120, 120, 10), m: [120, 70], moves: [[1, 90, 0]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 3, name: "Écrou de moyeu", desc: "Neuf si c'est un écrou à freiner. Couple constructeur à vérifier.", svg: HEX(166, 120, 11), m: [180, 150], moves: [[2, 130, 0]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 4, name: "Capuchon", desc: "Remis en place, sinon l'eau rouille le roulement.", svg: R(176, 110, 14, 20, { rx: 5, f: "g" }), m: [206, 100], moves: [[3, 150, 0]] },
      { n: 5, name: "Tambour", desc: "S'il ne passe pas, revisse le régleur.", svg: R(146, 40, 60, 160, { rx: 10 }), m: [224, 36], moves: [[4, 200, 0]], fiche: ["freinage", "Tambours"] },
    ],
    steps: [
      { t: "Moyeu avec roulement neuf (2) sur la fusée.", p: [2] },
      { t: "Écrou (3) neuf, serré au couple.", p: [3] },
      { t: "Capuchon (4).", p: [4] },
      { t: "Tambour (5), puis la roue. Essaie : plus de ronflement.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ Dualdrive steering column */
  V("dualdrive_p", {
    title: "Colonne Dualdrive", sub: "Direction assistée électrique, sous le volant", vb: [460, 240],
    parts: [
      { n: 1, name: "Volant et airbag", desc: "Batterie débranchée et quelques minutes d'attente avant de toucher à la colonne (airbag).", svg: C(60, 120, 50) + C(60, 120, 18, { f: "g" }), m: [60, 56], moves: [] },
      { n: 2, name: "Colonne de direction", desc: "Se change complète en cas de panne du moteur ou du capteur.", svg: R(110, 110, 300, 20, { f: "w" }), m: [300, 100], moves: [] },
      { n: 3, name: "Moteur d'assistance", desc: "Fixé sur la colonne. Voyant d'assistance : teste d'abord la batterie.", svg: R(220, 130, 80, 60, { rx: 8 }), m: [260, 206], moves: [], fiche: ["direction-et-transmission", "Direction assistée"] },
      { n: 4, name: "Capteur de couple et calculateur", desc: "Dans le boîtier de la colonne.", svg: R(160, 90, 50, 20, { f: "g" }), m: [186, 76], moves: [], fiche: ["direction-et-transmission", "Direction assistée"] },
      { n: 5, name: "Connecteurs et alimentation", desc: "Contrôle fusibles et masses, puis lis les défauts au diagnostic.", svg: P("M300 160 C 360 160, 380 210, 450 210", { w: 3 }) + R(296, 150, 14, 20, { f: "k" }), m: [400, 186], moves: [[1, 40, 20]], fiche: ["direction-et-transmission", "Direction assistée"] },
      { n: 6, name: "Bouton City", desc: "Sur le tableau de bord : allège la direction en ville.", svg: R(380, 40, 40, 24, { rx: 6, f: "g" }) + T(400, 56, "CITY"), m: [430, 80], moves: [] },
    ],
    steps: [
      { t: "Ordre de recherche : batterie chargée, puis connecteurs (5), fusibles et masses, puis lecture des défauts. Le changement de colonne se fait plutôt au garage.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ engine mount */
  V("support_p", {
    title: "Support moteur", sub: "Côté distribution, moteur soutenu", vb: [440, 260],
    parts: [
      { n: 1, name: "Caisse (longeron)", desc: "Le support se visse dessus.", svg: R(300, 40, 120, 60, { f: "h" }), m: [400, 30], moves: [] },
      { n: 2, name: "Moteur, soutenu par un cric", desc: "Cale en bois sous le carter, jamais directement sur le carter d'huile.", svg: R(20, 60, 200, 150, { f: "h" }) + R(80, 230, 80, 20, { f: "g" }) + T(120, 245, "cric + cale"), m: [30, 50], moves: [] },
      { n: 3, name: "Support moteur (silentbloc)", desc: "Caoutchouc fendu ou affaissé : vibrations, claquements. Se change sans déposer le moteur.",
        svg: R(220, 60, 80, 40, { rx: 6 }) + C(260, 80, 10, { f: "g" }), m: [260, 120], moves: [[1, 0, -50]], fiche: ["moteur", "Supports"] },
      { n: 4, name: "Vis du support", desc: "Côté moteur et côté caisse. Couple constructeur à vérifier.", svg: BOLT(240, 50, 16, true) + BOLT(330, 50, 16, true), m: [300, 20], moves: [[2, 0, -60]], fiche: ["moteur", "Supports"] },
    ],
    steps: [
      { t: "Support neuf (3) présenté, moteur ajusté doucement au cric.", p: [3] },
      { t: "Vis (4) toutes mises à la main, puis serrées. Retire le cric.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ copies of drawings shared with the 107 */
  copy("cache_culbuteurs", "cache_culbuteurs_p", {
    sub: "Dessus du moteur 1.2 8V",
    parts: { 2: { fiche: ["moteur", "Joint de cache"] }, 3: { fiche: ["moteur", "Joint de cache"] }, 4: { fiche: ["moteur", "Joint de cache"] } },
  });
  copy("alternateur", "alternateur_p", { sub: "Avant du moteur 1.2" });
  copy("demarreur", "demarreur_p", {});
  copy("phare", "phare_p", {
    title: "Ampoule de phare", sub: "Arrière du bloc optique, capot ouvert",
    parts: { 2: { name: "Ampoule de phare", fiche: ["electricite", "Ampoules ("] }, 3: { fiche: ["electricite", "Ampoules ("] }, 5: { fiche: ["electricite", "Ampoules ("] } },
  });
  copy("feux_ar", "feux_ar_p", {
    sub: "Hayon ouvert",
    parts: { 2: { fiche: ["electricite", "Ampoules ("] }, 3: { fiche: ["electricite", "Ampoules ("] }, 4: { fiche: ["electricite", "Ampoules ("] } },
  });
  copy("essuie_glace", "essuie_glace_p", {
    parts: { 3: { fiche: ["electricite", "Moteur et balais"] }, 5: { fiche: ["electricite", "Moteur et balais"] } },
  });
  copy("triangle", "triangle_p", {
    parts: {
      4: { desc: "Au bout du triangle, entre dans la fusée. Séparée avec un extracteur. Couple constructeur à vérifier." },
      6: { desc: "Tient la rotule dans la fusée. Neuf si autobloquant." },
    },
    steps: [
      { t: "Triangle (2) présenté sur le berceau, rotule (4) engagée dans la fusée (5).", p: [2, 4] },
      { t: "Vis des silentblocs (3) mises et approchées.", p: [3] },
      { t: "Écrou de rotule (6) serré. Roue remise, voiture au sol, puis serrage final des silentblocs. Parallélisme conseillé.", p: [6] },
    ],
  });
  copy("biellette", "biellette_p", {});
  copy("cardan", "cardan_p", {
    parts: {
      2: { name: "Fusée et moyeu", desc: "Le cardan traverse le moyeu." },
      3: { fiche: ["direction-et-transmission", "Cardan"] },
      4: { desc: "Séparée de la fusée pour sortir le cardan." },
      5: { name: "Écrou de transmission", desc: "Neuf. Desserré et serré roue au sol. Couple élevé : à ne pas deviner, demande-le avec ta plaque.", fiche: ["direction-et-transmission", "Cardan"] },
    },
    steps: [
      { t: "Cardan (3) engagé côté boîte sans abîmer le joint spi, puis passé dans la fusée.", p: [3] },
      { t: "Rotule de triangle (4) remise dans la fusée, écrou serré.", p: [4] },
      { t: "Écrou de transmission neuf (5), serré au couple roue au sol. Remets l'huile de boîte si besoin.", p: [5] },
    ],
  });
  copy("pedalier", "pedalier_p", {
    sub: "Pédales vues de côté",
    parts: {
      2: { desc: "Embrayage à câble ou hydraulique selon la voiture. Accroche entre 1/4 et 1/3 de la course depuis le plancher." },
      3: { name: "Câble d'embrayage (ou émetteur hydraulique)", desc: "Regarde sur la boîte : câble avec écrous ou petit tuyau." },
      7: { name: "Pédale d'accélérateur", desc: "Câble ou électronique selon l'année : regarde le boîtier papillon." },
    },
  });
})();
