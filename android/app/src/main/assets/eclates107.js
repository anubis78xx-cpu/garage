/* More exploded views, for the Peugeot 107 1.4 HDi only (car: "107").
   Same format as eclates.js. Torques come from the wiki fiches (c1racing.club) when known. */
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
  const V = (id, o) => { E[id] = Object.assign({ car: "107" }, o); };

  /* ------------------------------------------------------------ oil change */
  V("vidange", {
    title: "Vidange et filtre à huile", sub: "Moteur 1.4 HDi vu de face", vb: [440, 300],
    parts: [
      { n: 1, name: "Moteur et carter d'huile", desc: "Le carter est en bas du moteur. 3,75 à 3,8 litres d'huile 5W-30 diesel.",
        svg: R(80, 40, 220, 150, { f: "h" }) + R(70, 190, 240, 50, { rx: 8 }) + T(190, 220, "carter"), m: [60, 60], moves: [] },
      { n: 2, name: "Bouchon de vidange et son joint", desc: "En bas du carter. Joint neuf à chaque vidange.",
        svg: R(180, 240, 22, 8) + HEX(191, 254, 7), m: [222, 262], moves: [[1, 0, 30]], fiche: ["entretien", "Vidange"] },
      { n: 3, name: "Filtre à huile", desc: "Cartouche vissée sur le bloc. Huile son joint, visse-le à la main seulement.",
        svg: R(310, 120, 46, 64, { rx: 6 }) + R(304, 140, 6, 24, { f: "g" }), m: [376, 116], moves: [[2, 50, 0]], fiche: ["entretien", "Vidange"] },
      { n: 4, name: "Bouchon de remplissage", desc: "Sur le cache-culbuteurs. Verse environ 3,5 litres, puis complète.",
        svg: R(130, 26, 30, 14, { f: "k" }), m: [110, 14], moves: [[3, 0, -24]], fiche: ["entretien", "Vidange"] },
      { n: 5, name: "Jauge d'huile", desc: "Niveau entre mini et maxi, voiture à plat, 5 minutes après l'arrêt.",
        svg: L(250, 10, 250, 150, { w: 3 }) + R(242, 2, 16, 10, { f: "g" }), m: [276, 14], moves: [[4, 0, -30]], fiche: ["entretien", "Vidange"] },
    ],
    steps: [
      { t: "Bouchon de vidange (2) avec un joint neuf, serré sans forcer.", p: [2] },
      { t: "Filtre neuf (3) : joint huilé, vissé à la main jusqu'au contact puis encore 3/4 de tour.", p: [3] },
      { t: "Verse environ 3,5 litres par le bouchon (4), attends un peu, referme.", p: [4] },
      { t: "Jauge (5) : complète jusqu'au maxi. Démarre 30 secondes, coupe, attends 5 minutes, revérifie.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ fuel filter */
  V("filtre_gazole", {
    title: "Filtre à gazole et purge", sub: "Côté gauche du moteur", vb: [440, 260],
    parts: [
      { n: 1, name: "Support du filtre", desc: "Reste sur la voiture.", svg: R(150, 30, 120, 20, { f: "h" }), m: [130, 22], moves: [] },
      { n: 2, name: "Filtre à gazole", desc: "Remplis-le de gazole propre si tu peux, ça raccourcit la purge.",
        svg: R(170, 50, 80, 150, { rx: 10 }) + T(210, 130, "filtre"), m: [210, 216], moves: [[1, 0, 50]], fiche: ["entretien", "Filtre à gazole"] },
      { n: 3, name: "Durite d'arrivée (réservoir)", desc: "Repère-la avant de débrancher : le sens compte.",
        svg: P("M190 50 C 190 10, 60 10, 20 30", { w: 4 }) + R(184, 44, 12, 8, { f: "g" }), m: [60, 40], moves: [[2, -30, -10]], fiche: ["entretien", "Filtre à gazole"] },
      { n: 4, name: "Durite de départ (vers la pompe)", desc: "Va vers la pompe haute pression.",
        svg: P("M230 50 C 230 10, 380 10, 420 40", { w: 4 }) + R(224, 44, 12, 8, { f: "g" }), m: [380, 52], moves: [[2, 30, -10]], fiche: ["entretien", "Filtre à gazole"] },
      { n: 5, name: "Poire d'amorçage", desc: "Sur la durite d'arrivée. Appuie jusqu'à sentir une résistance : le circuit est purgé.",
        svg: R(80, 6, 40, 22, { rx: 11, f: "g" }), m: [100, 48], moves: [[2, -30, -10]], fiche: ["entretien", "Filtre à gazole"] },
    ],
    steps: [
      { t: "Filtre neuf (2) sur son support (1), avec ses joints, rempli de gazole propre si possible.", p: [2] },
      { t: "Durites (3) et (4) à leur place repérée, colliers serrés.", p: [3, 4, 5] },
      { t: "Purge : pompe la poire (5) jusqu'à la résistance. Mets le contact plusieurs fois sans démarrer, puis démarre et cherche les fuites. Pas de flamme.", p: [] },
    ],
  });

  /* ------------------------------------------------------------ glow plugs */
  V("prechauffage", {
    title: "Bougies de préchauffage", sub: "Culasse vue de face, 4 cylindres", vb: [440, 240],
    parts: [
      { n: 1, name: "Culasse", desc: "Souffle autour des bougies et mets du dégrippant 30 minutes avant, moteur tiède.",
        svg: R(20, 120, 400, 100, { f: "h" }) + [70, 170, 270, 370].map(x => R(x - 8, 112, 16, 10, { f: "w" })).join(""), m: [30, 108], moves: [] },
      { n: 2, name: "Bougies de préchauffage (x4)", desc: "Vissées à la main d'abord, puis serrées au couple. Si ça force au démontage : arrête, laisse tremper.",
        svg: [70, 170, 270, 370].map(x => R(x - 4, 60, 8, 56, { f: "g" }) + R(x - 7, 50, 14, 12, { f: "k" })).join(""), m: [120, 70], moves: [[1, 0, -30]], fiche: ["moteur-diesel", "Bougies de préchauffage"] },
      { n: 3, name: "Cosses et câble d'alimentation", desc: "Petits écrous sur le haut des bougies. Batterie débranchée avant.",
        svg: P("M20 36 H370", { w: 2.5 }) + [70, 170, 270, 370].map(x => L(x, 36, x, 50, { w: 2.5 })).join(""), m: [400, 30], moves: [[2, 0, -30]], fiche: ["moteur-diesel", "Bougies de préchauffage"] },
    ],
    steps: [
      { t: "Bougies (2) vissées à la main, une par une, puis serrées au couple de la fiche.", p: [2] },
      { t: "Cosses et câble (3) remis, écrous serrés doucement. Rebranche la batterie et vérifie le voyant de préchauffage.", p: [3] },
    ],
  });

  /* ------------------------------------------------------------ injector */
  V("injecteur", {
    title: "Injecteur et rondelle cuivre", sub: "Un injecteur, vu de côté", vb: [420, 300],
    parts: [
      { n: 1, name: "Culasse (puits d'injecteur)", desc: "Nettoie tout autour avant d'ouvrir : propreté absolue.",
        svg: R(60, 200, 300, 90, { f: "h" }) + R(196, 200, 28, 60, { f: "w" }), m: [70, 190], moves: [] },
      { n: 2, name: "Rondelle cuivre", desc: "Toujours neuve. L'ancienne reste parfois collée au fond : un fil de fer en crochet aide.",
        svg: R(198, 252, 24, 6, { f: "k" }), m: [250, 270], moves: [[1, 120, 0]], fiche: ["moteur-diesel", "Injecteurs"] },
      { n: 3, name: "Injecteur", desc: "Range-les dans l'ordre de dépose. Collé : trempage du bout, pas de force.",
        svg: R(200, 120, 20, 130, { rx: 4 }) + R(194, 110, 32, 30, { f: "g" }), m: [176, 126], moves: [[2, 0, -60]], fiche: ["moteur-diesel", "Injecteurs"] },
      { n: 4, name: "Bride, goujon et écrou", desc: "Le goujon ne se réutilise pas (source frenchcarforum). Serré au couple.",
        svg: R(222, 150, 70, 12) + R(276, 140, 6, 62, { f: "g" }) + HEX(279, 144, 7), m: [300, 120], moves: [[3, 60, -40]], fiche: ["moteur-diesel", "Injecteurs"] },
      { n: 5, name: "Tuyau haute pression", desc: "De la rampe à l'injecteur. Bouche-le dès qu'il est ouvert.",
        svg: P("M226 120 C 280 110, 330 60, 400 50", { w: 3 }), m: [380, 76], moves: [[4, 40, -30]], fiche: ["moteur-diesel", "Injecteurs"] },
      { n: 6, name: "Retour de fuite et son clip", desc: "Petit tuyau en haut de l'injecteur. Joints de retour neufs.",
        svg: P("M210 110 C 200 70, 120 70, 40 60", { w: 2 }) + R(204, 104, 12, 8, { f: "g" }), m: [80, 50], moves: [[5, -40, -30]], fiche: ["moteur-diesel", "Injecteurs"] },
    ],
    steps: [
      { t: "Rondelle cuivre neuve (2) au fond du puits propre.", p: [2] },
      { t: "Injecteur (3) remis à sa place d'origine.", p: [3] },
      { t: "Bride (4) avec goujon et écrou neufs, serrage au couple.", p: [4] },
      { t: "Tuyau haute pression (5) vissé à la main puis serré.", p: [5] },
      { t: "Retour de fuite (6) et son clip. Purge le circuit gazole et cherche les fuites moteur tournant.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ EGR valve */
  V("egr", {
    title: "Vanne EGR", sub: "Sur l'admission du 1.4 HDi", vb: [440, 260],
    parts: [
      { n: 1, name: "Collecteur d'admission", desc: "Nettoie aussi le conduit accessible : le 1.4 HDi s'encrasse beaucoup.", svg: R(20, 150, 260, 80, { f: "h" }), m: [30, 140], moves: [] },
      { n: 2, name: "Joint de vanne", desc: "Neuf au remontage. Repère sa place avant de démonter.", svg: R(120, 142, 80, 6, { f: "k" }), m: [96, 124], moves: [[1, 0, -30]], fiche: ["moteur-diesel", "Vanne EGR"] },
      { n: 3, name: "Vanne EGR", desc: "Calamine enlevée au dégraissant et à la brosse. Gants et lunettes.",
        svg: R(124, 80, 72, 62, { rx: 6 }) + C(160, 111, 16, { f: "g" }), m: [160, 60], moves: [[2, 0, -50]], fiche: ["moteur-diesel", "Vanne EGR"] },
      { n: 4, name: "Vis de fixation", desc: "Serrées en croix.", svg: BOLT(132, 76, 16, true) + BOLT(188, 76, 16, true), m: [214, 64], moves: [[3, 0, -80]] },
      { n: 5, name: "Tube EGR et son joint", desc: "Ramène les gaz d'échappement. Joint neuf.", svg: P("M196 110 H330 V200", { w: 6 }) + R(196, 102, 6, 16, { f: "k" }), m: [350, 150], moves: [[4, 60, 0]] },
      { n: 6, name: "Connecteur électrique", desc: "Batterie débranchée avant. Efface les codes défaut après, si besoin.", svg: R(150, 58, 22, 14, { f: "g" }) + P("M161 58 C 161 30, 100 20, 40 20", { w: 2 }), m: [60, 34], moves: [[5, 0, -40]], fiche: ["moteur-diesel", "Vanne EGR"] },
    ],
    steps: [
      { t: "Joint neuf (2) sur le collecteur propre.", p: [2] },
      { t: "Vanne nettoyée (3) posée sur le joint.", p: [3] },
      { t: "Vis (4) serrées en croix.", p: [4] },
      { t: "Tube EGR (5) avec son joint neuf.", p: [5] },
      { t: "Connecteur (6), batterie rebranchée. Efface les codes défaut si le voyant reste.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ rocker cover */
  V("cache_culbuteurs", {
    title: "Cache-culbuteurs et joint", sub: "Dessus du moteur", vb: [440, 260],
    parts: [
      { n: 1, name: "Culasse", desc: "Nettoie bien la portée du joint, sans rayer.", svg: R(30, 170, 380, 70, { f: "h" }), m: [40, 160], moves: [] },
      { n: 2, name: "Joint de cache-culbuteurs", desc: "À sec, avec un peu de pâte seulement dans les angles.", svg: R(40, 160, 360, 8, { f: "k", rx: 4 }), m: [420, 164], moves: [[1, 0, -30]], fiche: ["moteur-diesel", "Joint de cache"] },
      { n: 3, name: "Cache-culbuteurs", desc: "Fuite d'huile sur le dessus du moteur : c'est souvent ce joint.",
        svg: P("M40 160 L60 100 H380 L400 160 Z", { fill: true, f: "w", w: 1.6 }), m: [220, 84], moves: [[2, 0, -60]], fiche: ["moteur-diesel", "Joint de cache"] },
      { n: 4, name: "Vis du cache", desc: "Serrées en croix, doucement, en partant du centre.", svg: [100, 180, 260, 340].map(x => BOLT(x, 96, 14, true)).join(""), m: [420, 100], moves: [[3, 0, -90]], fiche: ["moteur-diesel", "Joint de cache"] },
      { n: 5, name: "Bouchon de remplissage d'huile", desc: "Sur le cache.", svg: R(140, 88, 30, 12, { f: "k" }), m: [126, 70], moves: [[4, 0, -100]] },
    ],
    steps: [
      { t: "Joint neuf (2) sur la portée propre, un peu de pâte aux angles.", p: [2] },
      { t: "Cache (3) posé bien à plat, sans pincer le joint.", p: [3] },
      { t: "Vis (4) serrées en croix, du centre vers les bords, doucement.", p: [4] },
      { t: "Bouchon (5). Démarre et surveille : plus de suintement d'huile.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ turbo */
  V("turbo", {
    title: "Turbo et ses raccords", sub: "Principe, à l'avant du moteur", vb: [460, 280],
    parts: [
      { n: 1, name: "Collecteur d'échappement", desc: "Le turbo se fixe dessus. Goujons souvent grippés : dégrippant la veille.", svg: R(20, 60, 120, 70, { f: "h" }), m: [30, 48], moves: [] },
      { n: 2, name: "Joint collecteur-turbo", desc: "Toujours neuf.", svg: R(140, 70, 6, 50, { f: "k" }), m: [143, 140], moves: [[1, 40, 0]], fiche: ["moteur-diesel", "Turbo"] },
      { n: 3, name: "Turbo", desc: "Côté échappement (turbine) et côté air (compresseur). Jeu ou huile dans l'admission : à faire contrôler.",
        svg: C(200, 95, 46) + C(200, 95, 16, { f: "g" }) + C(290, 95, 36) + R(236, 85, 20, 20, { f: "w" }), m: [240, 40], moves: [[2, 100, 0]], fiche: ["moteur-diesel", "Turbo"] },
      { n: 4, name: "Arrivée d'huile (raccord banjo et rondelles)", desc: "Rondelles cuivre neuves. Verse un peu d'huile dans le turbo avant de rebrancher.",
        svg: P("M210 48 C 210 10, 360 10, 440 20", { w: 2.5 }) + HEX(210, 50, 6), m: [380, 34], moves: [[3, 100, -20]], fiche: ["moteur-diesel", "Turbo"] },
      { n: 5, name: "Retour d'huile", desc: "Sous le turbo, vers le carter. Joint neuf.", svg: P("M200 141 V250 H120", { w: 4 }), m: [170, 262], moves: [[4, 100, 20]], fiche: ["moteur-diesel", "Turbo"] },
      { n: 6, name: "Durite d'air vers l'admission", desc: "Collier bien serré : une fuite fait perdre de la puissance.", svg: P("M326 95 H420 V200", { w: 8 }), m: [436, 130], moves: [[5, 30, 0]], fiche: ["moteur-diesel", "Turbo"] },
    ],
    steps: [
      { t: "Joint neuf (2) sur le collecteur.", p: [2] },
      { t: "Turbo (3) sur ses goujons, écrous approchés puis serrés.", p: [3] },
      { t: "Un peu d'huile dans le turbo, puis arrivée d'huile (4) avec rondelles neuves.", p: [4] },
      { t: "Retour d'huile (5) avec joint neuf.", p: [5] },
      { t: "Durite d'air (6). Démarre et laisse tourner au ralenti 1 minute sans accélérer.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ alternator */
  V("alternateur", {
    title: "Alternateur", sub: "Avant du moteur, côté droit", vb: [440, 260],
    parts: [
      { n: 1, name: "Support sur le moteur", desc: "Reste sur la voiture.", svg: R(20, 60, 90, 150, { f: "h" }), m: [30, 48], moves: [] },
      { n: 2, name: "Alternateur", desc: "Batterie débranchée avant tout. Lourd : tiens-le en sortant les vis.",
        svg: C(180, 135, 60) + C(180, 135, 20, { f: "g" }) + R(240, 120, 20, 30) + C(270, 135, 12), m: [180, 60], moves: [[1, 120, 0]], fiche: ["electricite", "Alternateur"] },
      { n: 3, name: "Vis de fixation (x2)", desc: "Approchées toutes les deux, puis serrées.", svg: BOLT(110, 90, 60, false) + BOLT(110, 180, 60, false), m: [130, 220], moves: [[2, 40, 0]] },
      { n: 4, name: "Câble B+ (gros câble) et son écrou", desc: "Sortie de charge vers la plaque à gros fusible. Capuchon remis dessus.",
        svg: HEX(200, 190, 6) + P("M200 196 C 200 240, 330 250, 430 240", { w: 3.5 }), m: [330, 222], moves: [[3, 60, 20]], fiche: ["compartiment-moteur", "Fusible de puissance"] },
      { n: 5, name: "Connecteur de régulation", desc: "Petite prise clipsée.", svg: R(150, 182, 20, 12, { f: "g" }) + P("M160 194 C 160 230, 80 240, 20 236", { w: 1.5 }), m: [60, 222], moves: [[3, 0, 30]] },
      { n: 6, name: "Courroie d'accessoires", desc: "Remise en dernier, bien dans les gorges, tendeur relâché doucement.", svg: C(180, 135, 66, { f: "n", d: true }), m: [270, 70], moves: [[4, 220, 0]], fiche: ["distribution", "Courroie d'accessoires"] },
    ],
    steps: [
      { t: "Alternateur (2) en place contre son support.", p: [2] },
      { t: "Vis (3) approchées, puis serrées.", p: [3] },
      { t: "Câble B+ (4) avec son écrou et son capuchon, puis le connecteur (5).", p: [4, 5] },
      { t: "Courroie (6), tendeur relâché. Rebranche la batterie : le voyant batterie doit s'éteindre moteur tournant.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ starter */
  V("demarreur", {
    title: "Démarreur", sub: "Entre moteur et boîte, côté arrière", vb: [440, 240],
    parts: [
      { n: 1, name: "Carter de boîte (cloche)", desc: "Le démarreur se fixe dedans. Batterie débranchée avant.", svg: R(20, 30, 120, 180, { f: "h" }), m: [30, 20], moves: [] },
      { n: 2, name: "Démarreur", desc: "Le pignon entre dans la couronne du volant moteur.",
        svg: R(140, 90, 150, 60, { rx: 20 }) + R(120, 104, 20, 32, { f: "g" }) + R(190, 50, 80, 34, { rx: 12 }), m: [220, 170], moves: [[1, 90, 0]], fiche: ["electricite", "Démarreur"] },
      { n: 3, name: "Vis de fixation", desc: "Deux ou trois, serrées après avoir bien engagé le démarreur.", svg: BOLT(112, 96, 40, false) + BOLT(112, 144, 40, false), m: [100, 190], moves: [[2, 50, 0]] },
      { n: 4, name: "Gros câble (borne 30) et son écrou", desc: "Câble direct de la batterie, sans fusible. Écrou bien serré, capuchon remis.",
        svg: HEX(230, 46, 6) + P("M230 40 C 230 10, 380 10, 430 20", { w: 3.5 }), m: [380, 40], moves: [[3, 60, -20]], fiche: ["electricite", "Démarreur"] },
      { n: 5, name: "Fil de commande (borne 50)", desc: "Petit fil clipsé ou vissé : c'est lui qui commande le démarrage.", svg: R(256, 52, 12, 10, { f: "g" }) + P("M262 52 C 262 30, 330 40, 420 60", { w: 1.5 }), m: [340, 66], moves: [[3, 60, -20]] },
    ],
    steps: [
      { t: "Démarreur (2) engagé dans la cloche, pignon vers le volant moteur.", p: [2] },
      { t: "Vis (3) serrées.", p: [3] },
      { t: "Gros câble (4) et fil de commande (5). Rebranche la batterie.", p: [4, 5] },
    ],
  });

  /* ------------------------------------------------------------ headlamp bulb */
  V("phare", {
    title: "Ampoule de phare (H4)", sub: "Arrière du bloc optique, capot ouvert", vb: [440, 220],
    parts: [
      { n: 1, name: "Bloc optique", desc: "Reste sur la voiture.", svg: R(10, 30, 130, 160, { rx: 20, f: "h" }) + C(140, 110, 26), m: [20, 20], moves: [] },
      { n: 2, name: "Ampoule H4", desc: "Ne touche jamais le verre avec les doigts. Ergots dans les encoches.",
        svg: R(140, 100, 16, 20, { f: "g" }) + P("M156 98 Q190 110 156 122", { w: 1.5 }) + C(176, 110, 14), m: [176, 82], moves: [[1, 60, 0]], fiche: ["electricite", "Ampoules de phare"] },
      { n: 3, name: "Agrafe ressort", desc: "Tient l'ampoule : se clipse derrière.", svg: P("M150 86 L170 110 L150 134", { w: 2.5 }), m: [220, 140], moves: [[2, 110, 0]], fiche: ["electricite", "Ampoules de phare"] },
      { n: 4, name: "Cache caoutchouc", desc: "Bien remis pour l'étanchéité, sinon le phare s'embue.", svg: R(150, 78, 24, 64, { rx: 10 }), m: [270, 60], moves: [[3, 170, 0]] },
      { n: 5, name: "Connecteur", desc: "Branché en dernier sur les trois pattes.", svg: R(176, 98, 26, 24, { f: "g" }) + P("M202 110 H260", { w: 2 }), m: [330, 120], moves: [[4, 220, 0]], fiche: ["electricite", "Ampoules de phare"] },
    ],
    steps: [
      { t: "Ampoule (2) posée avec ses ergots dans les encoches, sans toucher le verre.", p: [2] },
      { t: "Agrafe (3) clipsée.", p: [3] },
      { t: "Cache caoutchouc (4) bien en place.", p: [4] },
      { t: "Connecteur (5), puis essaie code et phare.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ rear lamp */
  V("feux_ar", {
    title: "Feu arrière et ampoules", sub: "Hayon ouvert, côté droit", vb: [420, 240],
    parts: [
      { n: 1, name: "Caisse", desc: "Le feu se visse dessus.", svg: R(10, 20, 100, 200, { f: "h" }), m: [20, 12], moves: [] },
      { n: 2, name: "Bloc de feu arrière", desc: "Tenu par des vis ou écrous : feu de stop, clignotant, recul.",
        svg: R(110, 30, 60, 180, { rx: 10 }), m: [140, 226], moves: [[3, 110, 0]], fiche: ["electricite", "Ampoules de feux arrière"] },
      { n: 3, name: "Porte-ampoules", desc: "Se déclipse ou se tourne d'un quart de tour.", svg: R(170, 50, 18, 140, { f: "g" }), m: [200, 40], moves: [[2, 150, 0]], fiche: ["electricite", "Ampoules de feux arrière"] },
      { n: 4, name: "Ampoules", desc: "Pousser et tourner pour les sortir. Même puissance que l'ancienne.", svg: C(160, 70, 9) + C(160, 120, 9) + C(160, 170, 9), m: [150, 20], moves: [[1, 210, 0]], fiche: ["electricite", "Ampoules de feux arrière"] },
      { n: 5, name: "Vis du feu", desc: "Serrées sans forcer, le plastique casse.", svg: BOLT(196, 40, 20, false) + BOLT(196, 200, 20, false), m: [240, 210], moves: [[4, 160, 0]] },
    ],
    steps: [
      { t: "Ampoules neuves (4) dans le porte-ampoules.", p: [4] },
      { t: "Porte-ampoules (3) clipsé dans le feu.", p: [3] },
      { t: "Feu (2) contre la caisse.", p: [2] },
      { t: "Vis (5) serrées doucement. Essaie stop, clignotant et recul avec quelqu'un derrière.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ wiper */
  V("essuie_glace", {
    title: "Essuie-glace avant", sub: "Bras, balai et moteur", vb: [460, 240],
    parts: [
      { n: 1, name: "Moteur et tringlerie", desc: "Sous la grille d'auvent. Le moteur se change par le dessous.", svg: R(20, 150, 120, 60, { rx: 10 }) + P("M140 180 H300", { w: 3 }) + C(300, 180, 8), m: [30, 140], moves: [] },
      { n: 2, name: "Grille d'auvent", desc: "Clipsée sous le pare-brise.", svg: R(180, 130, 260, 14, { f: "g" }), m: [440, 120], moves: [[1, 0, -20]] },
      { n: 3, name: "Bras d'essuie-glace", desc: "Note sa position au repos avant de le déposer (ruban adhésif sur le pare-brise).",
        svg: P("M300 176 L300 140 L180 40", { w: 4 }) + C(300, 176, 6, { f: "k" }), m: [330, 76], moves: [[2, 0, -40]], fiche: ["electricite", "Essuie-glace"] },
      { n: 4, name: "Écrou du bras et capuchon", desc: "Bien serré pour que le bras ne glisse pas.", svg: HEX(300, 176, 7), m: [326, 196], moves: [[3, 0, -60]] },
      { n: 5, name: "Balai", desc: "Se clipse au bout du bras. À changer quand il laisse des traces.", svg: P("M120 10 L240 70", { w: 6 }), m: [150, 70], moves: [[4, 0, -30]], fiche: ["electricite", "Essuie-glace"] },
    ],
    steps: [
      { t: "Grille d'auvent (2) reclipsée, moteur (1) en position repos.", p: [2] },
      { t: "Bras (3) remis sur l'axe à sa position repérée.", p: [3] },
      { t: "Écrou (4) serré, capuchon remis.", p: [4] },
      { t: "Balai (5) clipsé. Essaie les vitesses, vérifie qu'il ne tape pas le bas du pare-brise.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ lower arm */
  V("triangle", {
    title: "Triangle de suspension", sub: "Vu de dessous, roue avant gauche", vb: [460, 260],
    parts: [
      { n: 1, name: "Berceau (sous la voiture)", desc: "Les silentblocs du triangle se vissent dessus.", svg: R(10, 40, 70, 190, { f: "h" }), m: [20, 30], moves: [] },
      { n: 2, name: "Triangle", desc: "Silentblocs fendus ou rotule avec du jeu : on change le triangle complet.",
        svg: P("M80 70 L300 150 L80 210 Z", { fill: true, f: "w", w: 2 }) + C(90, 72, 12) + C(90, 208, 12), m: [190, 116], moves: [[1, 100, 0]], fiche: ["suspension", "Triangle"] },
      { n: 3, name: "Vis des silentblocs", desc: "Serrage final voiture posée sur ses roues, sinon les silentblocs se tordent.", svg: BOLT(60, 72, 40, false) + BOLT(60, 208, 40, false), m: [50, 248], moves: [[2, -30, 0]], fiche: ["suspension", "Triangle"] },
      { n: 4, name: "Rotule de suspension", desc: "Au bout du triangle, entre dans le pivot. Écrou de rotule 98 Nm.", svg: C(300, 150, 10, { f: "g" }) + L(300, 150, 300, 120, { w: 4 }), m: [330, 186], moves: [[1, 100, 0]], fiche: ["suspension", "Rotule de suspension"] },
      { n: 5, name: "Pivot (porte-moyeu)", desc: "Reste sur la jambe de force.", svg: R(320, 60, 60, 80, { f: "h" }), m: [400, 60], moves: [] },
      { n: 6, name: "Écrou ou vis de pincement", desc: "Tient la rotule dans le pivot. Neuf si autobloquant.", svg: HEX(350, 120, 7), m: [400, 130], moves: [[3, 60, 0]], fiche: ["suspension", "Rotule de suspension"] },
    ],
    steps: [
      { t: "Triangle (2) présenté sur le berceau, rotule (4) engagée dans le pivot (5).", p: [2, 4] },
      { t: "Vis des silentblocs (3) mises et approchées, sans serrer à fond.", p: [3] },
      { t: "Écrou ou vis de pincement de la rotule (6) au couple (rotule 98 Nm). Roue remise (100 Nm), voiture au sol, puis serrage final des silentblocs. Parallélisme conseillé.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ anti-roll bar link */
  V("biellette", {
    title: "Biellette de barre stabilisatrice", sub: "Entre la jambe de force et la barre", vb: [420, 260],
    parts: [
      { n: 1, name: "Jambe de force (amortisseur)", desc: "La biellette se fixe sur sa patte.", svg: R(40, 20, 30, 200, { f: "h" }) + R(70, 70, 24, 16, { f: "g" }), m: [24, 20], moves: [] },
      { n: 2, name: "Barre stabilisatrice", desc: "Reste sur la voiture.", svg: P("M300 230 L320 180 L420 170", { w: 7 }), m: [380, 200], moves: [] },
      { n: 3, name: "Biellette", desc: "Rotules qui claquent sur les bosses : on la change. Les deux côtés en même temps.",
        svg: L(94, 78, 300, 180, { w: 5 }) + C(94, 78, 7) + C(300, 180, 7), m: [200, 110], moves: [[1, 40, 30]], fiche: ["suspension", "Biellettes"] },
      { n: 4, name: "Écrous de rotule (x2)", desc: "La rotule tourne en serrant : tiens-la par le six-pans ou l'Allen du bout.", svg: HEX(80, 78, 6) + HEX(316, 180, 6), m: [96, 116], moves: [[2, 70, 30]], fiche: ["suspension", "Biellettes"] },
    ],
    steps: [
      { t: "Biellette (3) : rotule du haut dans la patte de la jambe, rotule du bas dans la barre.", p: [3] },
      { t: "Écrous neufs (4), rotule tenue par son six-pans pendant le serrage.", p: [4] },
    ],
  });

  /* ------------------------------------------------------------ front driveshaft */
  V("cardan", {
    title: "Cardan avant", sub: "De la boîte à la roue", vb: [480, 260],
    parts: [
      { n: 1, name: "Boîte de vitesses et joint spi", desc: "Joint spi neuf au remontage, lèvre graissée.", svg: R(10, 70, 80, 120, { f: "h" }) + C(90, 130, 12), m: [24, 60], moves: [] },
      { n: 2, name: "Pivot et moyeu", desc: "Le cardan traverse le moyeu. Boulon du pivot sur la jambe : 48 Nm.", svg: R(390, 60, 60, 150, { f: "h" }) + C(420, 135, 22), m: [420, 46], moves: [] },
      { n: 3, name: "Cardan (transmission)", desc: "Côté boîte cannelé, côté roue dans le moyeu. Soufflets intacts, sinon le joint s'use.",
        svg: R(100, 124, 280, 12, { f: "g" }) + Z(110, 130, 150, 130, 14, 4) + Z(340, 130, 380, 130, 14, 4), m: [240, 160], moves: [[1, 0, 60]], fiche: ["direction-et-transmission", "Cardan avant"] },
      { n: 4, name: "Rotule de triangle", desc: "Décrochée pour faire basculer le pivot. Écrou 98 Nm.", svg: C(400, 220, 8, { f: "g" }) + L(300, 240, 400, 220, { w: 5 }), m: [330, 216], moves: [[2, 0, 30]], fiche: ["suspension", "Rotule de suspension"] },
      { n: 5, name: "Écrou de transmission (36 mm)", desc: "216 Nm, roues au sol, aide sur la pédale de frein. Matricé : il se change. Capuchon remis.", svg: HEX(456, 135, 11), m: [460, 170], moves: [[3, 0, -60]], fiche: ["direction-et-transmission", "Cardan avant"] },
    ],
    steps: [
      { t: "Cardan (3) engagé côté boîte sans abîmer le joint spi, puis passé dans le moyeu en basculant le pivot.", p: [3] },
      { t: "Rotule de triangle (4) remise dans le pivot, écrou à 98 Nm.", p: [4] },
      { t: "Écrou de transmission (5) neuf : approché en l'air, serré à 216 Nm roues au sol, puis matricé. Refais le niveau d'huile de boîte si besoin.", p: [5] },
    ],
  });

  /* ------------------------------------------------------------ rear hub */
  V("moyeu_ar", {
    title: "Moyeu et roulement arrière", sub: "Roue arrière, vue de côté", vb: [460, 240],
    parts: [
      { n: 1, name: "Essieu arrière", desc: "Le moyeu se visse dessus par 4 vis.", svg: R(10, 70, 80, 100, { f: "h" }), m: [24, 60], moves: [] },
      { n: 2, name: "Plateau de frein", desc: "Pris entre l'essieu et le moyeu, avec les mâchoires.", svg: R(90, 30, 10, 180, { f: "g" }), m: [96, 222], moves: [[1, 50, 0]], fiche: ["freinage", "Tambours"] },
      { n: 3, name: "Moyeu avec roulement", desc: "Se change complet. Capteur ABS et sa prise vérifiés avant de refermer.",
        svg: R(100, 90, 50, 60, { rx: 6 }) + C(160, 120, 14) + L(150, 100, 190, 100, { w: 2 }) + L(150, 140, 190, 140, { w: 2 }), m: [130, 70], moves: [[2, 110, 0]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 4, name: "Vis du moyeu (x4)", desc: "60 Nm. Dégrippant si rouillées.", svg: BOLT(70, 100, 50, false) + BOLT(70, 140, 50, false), m: [60, 196], moves: [[3, -40, 0]], fiche: ["direction-et-transmission", "Roulement"] },
      { n: 5, name: "Tambour", desc: "Tenu par une vis Torx T30. S'il ne passe pas, revisse le régleur.", svg: R(150, 40, 60, 160, { rx: 10, f: "w" }) + C(180, 120, 16, { f: "g" }), m: [210, 30], moves: [[4, 190, 0]], fiche: ["freinage", "Tambours"] },
      { n: 6, name: "Roue", desc: "100 Nm, en croix.", svg: R(214, 20, 40, 200, { rx: 16, f: "n" }), m: [262, 214], moves: [[5, 190, 0]] },
    ],
    steps: [
      { t: "Plateau de frein (2) contre l'essieu.", p: [2] },
      { t: "Moyeu neuf (3) présenté, capteur ABS en place.", p: [3] },
      { t: "Vis du moyeu (4) serrées à 60 Nm.", p: [4] },
      { t: "Tambour (5) et sa vis Torx.", p: [5] },
      { t: "Roue (6) à 100 Nm. Si le voyant ABS s'allume : capteur et prise.", p: [6] },
    ],
  });

  /* ------------------------------------------------------------ pedals */
  V("pedalier", {
    title: "Pédalier", sub: "Pédales vues de côté, conducteur à gauche", vb: [460, 260],
    parts: [
      { n: 1, name: "Tablier et support de pédales", desc: "Sépare l'habitacle du moteur.", svg: R(300, 10, 14, 240, { f: "h" }) + R(40, 20, 260, 14, { f: "g" }), m: [320, 20], moves: [] },
      { n: 2, name: "Pédale d'embrayage", desc: "Garde de 23 mm ± 5, réglée par l'écrou du câble côté boîte.", svg: L(80, 27, 70, 200, { w: 5 }) + R(52, 196, 36, 10, { f: "k" }), m: [40, 140], moves: [] , fiche: ["pedales", "Pédale d'embrayage"] },
      { n: 3, name: "Câble d'embrayage", desc: "Traverse le tablier vers la fourchette.", svg: P("M80 40 C 150 40, 250 60, 300 60 L400 60", { w: 2 }), m: [400, 44], moves: [[1, 40, 0]], fiche: ["pedales", "Pédale d'embrayage"] },
      { n: 4, name: "Pédale de frein", desc: "Quelques millimètres de garde. Elle pousse le servofrein.", svg: L(160, 27, 150, 200, { w: 5 }) + R(130, 196, 40, 12, { f: "k" }) + L(158, 80, 300, 110, { w: 3 }), m: [120, 150], moves: [], fiche: ["pedales", "Pédale de frein"] },
      { n: 5, name: "Contacteur de feux stop", desc: "Au-dessus de la pédale de frein : allume les feux dès qu'elle bouge.", svg: R(170, 40, 24, 14, { f: "g" }), m: [210, 74], moves: [[2, 0, -30]], fiche: ["electricite", "Contacteur de feux stop"] },
      { n: 6, name: "Servofrein et maître-cylindre", desc: "Côté moteur. Vérifie l'assistance moteur tournant.", svg: C(360, 110, 40) + R(400, 96, 50, 28), m: [370, 170], moves: [] , fiche: ["pedales", "Pédale de frein"] },
      { n: 7, name: "Pédale d'accélérateur (électronique)", desc: "Capteur dans la pédale, rien à régler. Défaut : valise OBD.", svg: L(240, 34, 250, 200, { w: 4 }) + R(234, 34, 22, 20, { f: "g" }), m: [272, 150], moves: [], fiche: ["pedales", "Pédale d'accélérateur"] },
    ],
    steps: [
      { t: "Câble d'embrayage (3) accroché à la pédale (2), passé dans le tablier.", p: [3] },
      { t: "Contacteur de feux stop (5) recalé contre la pédale de frein (4). Vérifie les feux avec quelqu'un derrière, puis la garde d'embrayage.", p: [5] },
    ],
  });
})();
