/* Exploded views ("vues éclatées") of the car assemblies, drawn for the Garage app.
   Each view: parts drawn at their mounted place; `moves` = [[step, dx, dy], ...] says how far the
   part sits from its place until that step of the reassembly is done (all steps undone = exploded).
   `m` = where the part's number sits (mounted coordinates). `only` = "107" or "panda" when the part
   exists on one car only. `fiche` = [page suffix, heading prefix] of the wiki fiche to open.
   Principle drawings, not the manufacturer's catalogue: sizes and positions are simplified. */
(function () {
  "use strict";
  const a = (o, k, d) => (o && o[k] !== undefined ? o[k] : d);
  const cls = o => [a(o, "f", "w"), a(o, "d", false) ? "d" : "", a(o, "t", false) ? "t" : ""].join(" ");
  const R = (x, y, w, h, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a(o, "rx", 2)}" class="${cls(o)}"/>`;
  const C = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls(o)}"/>`;
  const L = (x1, y1, x2, y2, o) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln ${a(o, "d", false) ? "d" : ""}" style="stroke-width:${a(o, "w", 1.5)}"/>`;
  const P = (d, o) => `<path d="${d}" class="${a(o, "fill", false) ? cls(o) : "ln " + (a(o, "d", false) ? "d" : "")}" style="stroke-width:${a(o, "w", 1.5)}"/>`;
  // zigzag spring between two points
  const Z = (x1, y1, x2, y2, amp, n, o) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, px = -uy, py = ux;
    let d = `M${x1} ${y1}`;
    for (let i = 1; i < n * 2; i++) {
      const t = i / (n * 2), s = i % 2 ? amp : -amp;
      d += ` L${(x1 + dx * t + px * s).toFixed(1)} ${(y1 + dy * t + py * s).toFixed(1)}`;
    }
    return P(d + ` L${x2} ${y2}`, { w: a(o, "w", 1.6) });
  };
  const T = (x, y, s, o) => `<text x="${x}" y="${y}" class="tx" text-anchor="${a(o, "an", "middle")}">${s}</text>`;
  const HEX = (x, y, r) => `<polygon class="k" points="${[0, 1, 2, 3, 4, 5].map(i => `${(x + r * Math.cos(i * Math.PI / 3)).toFixed(1)},${(y + r * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(" ")}"/>`;

  const E = {};

  /* ------------------------------------------------------------------ clutch */
  E.embrayage = {
    title: "Embrayage", sub: "Coupe de côté : moteur à gauche, boîte à droite", vb: [480, 240],
    parts: [
      { n: 1, name: "Vilebrequin (bloc moteur)", desc: "Reste sur la voiture. Le volant moteur se visse au bout.",
        svg: R(0, 30, 34, 180, { f: "h" }) + R(34, 112, 24, 16), m: [17, 20], moves: [] },
      { n: 2, name: "Volant moteur", desc: "Gros disque lourd vissé sur le vilebrequin, avec la couronne dentée du démarreur. Se change avec le kit s'il est bimasse et usé.",
        svg: R(58, 30, 16, 180, { rx: 3 }) + R(58, 24, 16, 7, { f: "g" }) + R(58, 209, 16, 7, { f: "g" }) + C(66, 98, 2.5, { f: "k" }) + C(66, 142, 2.5, { f: "k" }),
        m: [66, 12], moves: [[1, 30, 0]], fiche: ["direction-et-transmission", "Embrayage"] },
      { n: 3, name: "Disque d'embrayage (garnitures)", desc: "Disque avec garnitures de friction et moyeu cannelé qui entraîne la boîte. Il s'use : patinage = disque usé.",
        svg: R(76, 42, 5, 156) + R(75, 42, 7, 34, { f: "k" }) + R(75, 164, 7, 34, { f: "k" }) + R(81, 104, 16, 32) + C(89, 96, 3) + C(89, 144, 3),
        m: [79, 226], moves: [[2, 70, 0]], fiche: ["direction-et-transmission", "Embrayage"] },
      { n: 4, name: "Mécanisme (plateau + diaphragme)", desc: "Se visse sur le volant et serre le disque. Le diaphragme (ressort en étoile) relâche la pression quand la butée appuie au centre.",
        svg: R(84, 38, 7, 164, { f: "g" }) + P("M84 30 H114 V98 M84 210 H114 V142", { w: 2.4 }) + P("M114 50 L131 114 M114 190 L131 126", { w: 2.2 }) + R(114, 56, 6, 8, { f: "k" }) + R(114, 176, 6, 8, { f: "k" }),
        m: [100, 12], moves: [[3, 110, 0]], fiche: ["direction-et-transmission", "Embrayage"] },
      { n: 5, name: "Arbre primaire de boîte", desc: "Sort de la boîte et entre dans le moyeu cannelé du disque. Ses cannelures se graissent très légèrement.",
        svg: R(90, 116, 190, 8, { f: "w" }) + L(92, 116, 92, 124, { w: 1 }) + L(97, 116, 97, 124, { w: 1 }) + L(102, 116, 102, 124, { w: 1 }),
        m: [250, 104], moves: [[5, 170, 0]] },
      { n: 6, name: "Butée d'embrayage", desc: "Roulement qui glisse sur le tube guide et appuie sur le diaphragme. Toujours neuve avec un kit.",
        svg: R(132, 104, 14, 32) + C(139, 120, 4.5) + R(146, 112, 60, 16, { f: "g" }),
        m: [139, 152], moves: [[4, 0, 40], [5, 170, 0]], fiche: ["direction-et-transmission", "Embrayage"] },
      { n: 7, name: "Fourchette d'embrayage", desc: "Levier qui pousse la butée. Il bascule sur sa rotule (pivot) : graisse le pivot et les points d'appui sur la butée.",
        svg: P("M139 104 L162 48 L176 16", { w: 3.2 }) + C(162, 54, 5),
        m: [186, 48], moves: [[4, 0, -30], [5, 170, 0]], fiche: ["direction-et-transmission", "Embrayage"] },
      { n: 8, name: "Cloche et carter de boîte", desc: "La boîte s'approche bien dans l'axe, sans jamais pendre sur le disque, puis la cloche se visse au moteur.",
        svg: P("M152 20 L252 20 L284 60 L284 190 L252 222 L152 222", { w: 1.6, d: true }) + R(284, 72, 52, 104, { f: "h" }),
        m: [310, 60], moves: [[5, 170, 0]] },
      { n: 9, name: "Câble d'embrayage", desc: "Relie la pédale à la fourchette. Câble effiloché ou dur : il se change.",
        svg: P("M176 16 C 216 2, 260 2, 300 12", { w: 2 }), only: "", m: [262, 30], moves: [[6, 170, -10]], fiche: ["pedales", "Pédale d'embrayage"] },
      { n: 10, name: "Écrou de réglage (garde)", desc: "Sur l'embout du câble côté boîte : le tourner règle la garde de la pédale d'embrayage.",
        svg: HEX(204, 8, 6), m: [212, 30], moves: [[6, 170, -10]], fiche: ["pedales", "Pédale d'embrayage"] },
    ],
    steps: [
      { t: "Pose le volant moteur (2) sur le vilebrequin (1). Vis neuves, serrées en croix au couple de la fiche.", p: [2] },
      { t: "Présente le disque (3) contre le volant avec un centreur. Le côté le plus bombé du moyeu va vers la boîte (souvent marqué « côté boîte »).", p: [3] },
      { t: "Visse le mécanisme (4) sur le volant, en croix et un peu à chaque fois. Retire le centreur seulement à la fin.", p: [4] },
      { t: "Sur la boîte : graisse le pivot de la fourchette (7), monte la butée neuve (6) sur son tube guide et accroche-la à la fourchette.", p: [6, 7] },
      { t: "Graisse à peine les cannelures (5). Approche la boîte (8) bien dans l'axe, engage l'arbre dans le disque, puis serre les vis de cloche.", p: [5, 6, 7, 8] },
      { t: "Raccroche le câble (9) à la fourchette et règle la garde avec l'écrou (10). Voir la fiche des pédales.", p: [9, 10] },
    ],
  };

  /* ------------------------------------------------------------------ gearbox outside */
  E.boite = {
    title: "Boîte de vitesses", sub: "Vue de face : bouchons, câbles, sorties", vb: [420, 260],
    parts: [
      { n: 1, name: "Carter de boîte", desc: "Reste sur la voiture pour la vidange et les câbles.",
        svg: R(80, 60, 220, 150, { rx: 30 }) + R(40, 70, 40, 130, { f: "h" }) + T(60, 220, "moteur"), m: [190, 135], moves: [] },
      { n: 2, name: "Bouchon de vidange + joint", desc: "En bas du carter. Joint neuf à chaque vidange.",
        svg: R(180, 210, 22, 10) + HEX(191, 226, 7), m: [222, 228], moves: [[2, 0, 25]], fiche: ["entretien", "Huile de boîte"] },
      { n: 3, name: "Bouchon de remplissage et de niveau", desc: "Sur le côté. On remplit jusqu'à ce que l'huile affleure au bord du trou.",
        svg: R(300, 118, 10, 22) + HEX(316, 129, 7), m: [330, 108], moves: [[3, 30, 0]], fiche: ["entretien", "Huile de boîte"] },
      { n: 4, name: "Câble de passage des vitesses", desc: "Arrive du levier. La rotule se clipse sur le renvoi de la boîte.",
        svg: P("M150 60 C 150 20, 260 10, 400 20", { w: 2.2 }) + C(150, 64, 6), m: [380, 40], moves: [[4, 0, -30]], fiche: ["direction-et-transmission", "Câbles de commande"] },
      { n: 5, name: "Câble de sélection", desc: "Deuxième câble du levier (gauche-droite). Même montage à rotule.",
        svg: P("M200 62 C 210 30, 290 26, 400 36", { w: 2.2 }) + C(200, 66, 6), m: [300, 12], moves: [[4, 0, -30]], fiche: ["direction-et-transmission", "Câbles de commande"] },
      { n: 6, name: "Joint spi de sortie (gauche)", desc: "Joint d'étanchéité où entre le cardan. Fuite d'huile à cet endroit : joint à changer, lèvre graissée au montage.",
        svg: C(300, 180, 14) + C(300, 180, 8, { f: "g" }), m: [292, 152], moves: [[5, 40, 0]], fiche: ["direction-et-transmission", "Joint"] },
      { n: 7, name: "Cardan gauche", desc: "S'emboîte dans la sortie de boîte jusqu'au clic du jonc d'arrêt.",
        svg: R(314, 174, 90, 12, { f: "g" }) + Z(330, 180, 360, 180, 8, 4), m: [380, 204], moves: [[6, 50, 0]], fiche: ["direction-et-transmission", "Cardan"] },
      { n: 8, name: "Contacteur de feux de recul", desc: "Vissé sur le carter, avec une prise électrique. Feux de recul qui ne s'allument plus : souvent lui.",
        svg: R(110, 46, 18, 16, { f: "g" }) + L(119, 46, 119, 30), m: [96, 30], moves: [[1, 0, -20]] },
    ],
    steps: [
      { t: "Contacteur de recul (8) : joint neuf, vissé à la main puis serré, prise rebranchée.", p: [8] },
      { t: "Vidange : dévisse d'abord le bouchon de remplissage (3) pour être sûr de pouvoir remplir, puis le bouchon de vidange (2). Laisse couler, joint neuf, revisse (2).", p: [2] },
      { t: "Remplis par le trou (3) jusqu'à ce que l'huile ressorte au bord, puis revisse avec un joint neuf.", p: [3] },
      { t: "Câbles (4) et (5) : clipse chaque rotule sur son renvoi, puis remets les arrêts de gaine. Essaie toutes les vitesses moteur arrêté.", p: [4, 5] },
      { t: "Joint spi (6) : lèvre graissée, enfoncé bien à plat avec une douille de même diamètre.", p: [6] },
      { t: "Cardan (7) : glisse-le sans abîmer la lèvre du joint, jusqu'au clic. Refais le niveau d'huile.", p: [7] },
    ],
  };

  /* ------------------------------------------------------------------ front brake */
  E.frein_av = {
    title: "Frein avant", sub: "Disque et étrier, vus de côté (haut du disque)", vb: [480, 250],
    parts: [
      { n: 1, name: "Pivot et moyeu", desc: "Restent sur la voiture. Nettoie la face du moyeu à la brosse avant de poser le disque.",
        svg: R(0, 80, 56, 170, { f: "h" }) + R(56, 128, 22, 90) + L(78, 150, 98, 150, { w: 2 }) + L(78, 196, 98, 196, { w: 2 }), m: [28, 66], moves: [] },
      { n: 2, name: "Disque de frein", desc: "Se change toujours par paire, avec des plaquettes neuves. Tenu par une petite vis.",
        svg: R(96, 50, 12, 200) + R(80, 124, 16, 98) + C(88, 173, 2.5, { f: "k" }), m: [102, 36], moves: [[1, 90, 0]], fiche: ["freinage", "Disques"] },
      { n: 3, name: "Support d'étrier (chape)", desc: "Vissé au pivot, il porte les plaquettes. Vis au frein-filet et au couple.",
        svg: R(60, 26, 76, 14) + R(60, 26, 12, 54) + C(66, 64, 3.5, { f: "k" }), m: [140, 16], moves: [[2, 170, 0]], fiche: ["freinage", "Étriers"] },
      { n: 4, name: "Plaquette intérieure", desc: "Côté piston. Garniture contre le disque, jamais de graisse dessus.",
        svg: R(85, 52, 4, 54, { f: "k" }) + R(89, 52, 6, 54, { f: "g" }), m: [74, 120], moves: [[3, 220, 0]], fiche: ["freinage", "Plaquettes"] },
      { n: 5, name: "Plaquette extérieure", desc: "Côté roue. Souvent avec un clip ou une tôle anti-bruit.",
        svg: R(109, 52, 6, 54, { f: "g" }) + R(115, 52, 4, 54, { f: "k" }), m: [126, 120], moves: [[3, 240, 0]], fiche: ["freinage", "Plaquettes"] },
      { n: 6, name: "Étrier et piston", desc: "Le piston pousse la plaquette intérieure. Repousse-le à fond avant de remonter sur des plaquettes neuves.",
        svg: R(58, 44, 24, 70) + R(58, 40, 76, 10) + R(122, 44, 10, 70) + R(78, 60, 8, 38, { f: "g" }), m: [52, 130], moves: [[5, 300, 0]], fiche: ["freinage", "Étriers"] },
      { n: 7, name: "Vis de purge", desc: "En haut de l'étrier. Sert à purger l'air du circuit.",
        svg: R(62, 30, 6, 10, { f: "k" }), m: [40, 20], moves: [[5, 300, 0]], fiche: ["freinage", "Purge"] },
      { n: 8, name: "Colonnettes (coulisseaux) et soufflets", desc: "L'étrier glisse dessus. Nettoie-les et graisse-les avec de la graisse spéciale freins.",
        svg: R(136, 30, 30, 6) + Z(140, 33, 160, 33, 4, 3), m: [176, 46], moves: [[4, 300, 0]], fiche: ["freinage", "Étriers"] },
      { n: 9, name: "Flexible de frein", desc: "Tuyau souple vers l'étrier. Fissuré ou gonflé : il se change.",
        svg: P("M58 90 C 30 96, 20 30, 4 20", { w: 2.2 }), m: [12, 44], moves: [[5, 300, 0]], fiche: ["freinage", "Flexibles"] },
    ],
    steps: [
      { t: "Pose le disque (2) sur le moyeu propre et serre sa petite vis.", p: [2] },
      { t: "Visse le support d'étrier (3) au pivot : frein-filet, couple de la fiche.", p: [3] },
      { t: "Place les plaquettes (4) et (5) dans le support, avec leurs clips. Pas de graisse sur les garnitures.", p: [4, 5] },
      { t: "Nettoie et graisse les colonnettes (8), remets les soufflets bien en place.", p: [8] },
      { t: "Repousse le piston, pose l'étrier (6) sur les plaquettes et serre ses vis. Le flexible (9) ne doit pas être vrillé. Pompe la pédale avant de rouler.", p: [6, 7, 9] },
    ],
  };

  /* ------------------------------------------------------------------ rear drum brake */
  E.frein_ar = {
    title: "Frein arrière à tambour", sub: "Vue de la roue, tambour enlevé", vb: [480, 270],
    parts: [
      { n: 1, name: "Plateau et moyeu", desc: "Restent sur la voiture.", svg: C(140, 135, 112) + C(140, 135, 22, { f: "g" }), m: [40, 250], moves: [] },
      { n: 2, name: "Cylindre de roue", desc: "En haut, ses deux pistons écartent les mâchoires. Il fuit : il se change, puis purge.",
        svg: R(108, 24, 64, 20) + R(150, 14, 6, 10, { f: "k" }), m: [140, 8], moves: [[1, 0, -20]], fiche: ["freinage", "Tambours"] },
      { n: 3, name: "Mâchoire avant", desc: "Garniture tournée vers le tambour. Tenue par un clou et un ressort de maintien.",
        svg: P("M100 50 A 90 90 0 0 0 100 220", { w: 9 }) + C(66, 135, 3, { f: "k" }), m: [30, 135], moves: [[2, -30, 0]], fiche: ["freinage", "Tambours"] },
      { n: 4, name: "Levier de frein à main et câble", desc: "Monté sur la mâchoire arrière. Le câble s'y accroche par en dessous.",
        svg: L(190, 70, 200, 195, { w: 3 }) + P("M200 195 C 220 240, 250 250, 300 262", { w: 2 }), m: [214, 230], moves: [[3, 120, 0]], fiche: ["freinage", "Frein à main"] },
      { n: 5, name: "Régleur automatique", desc: "Barre avec une roue crantée : il rattrape l'usure tout seul. Visse-le au minimum avant de remonter.",
        svg: R(80, 86, 120, 9, { f: "g" }) + C(150, 90, 8) + L(146, 82, 154, 98, { w: 1 }), m: [150, 112], moves: [[4, 120, 0]], fiche: ["freinage", "Tambours"] },
      { n: 6, name: "Mâchoire arrière", desc: "Porte le levier de frein à main.",
        svg: P("M180 50 A 90 90 0 0 1 180 220", { w: 9 }) + C(214, 135, 3, { f: "k" }), m: [250, 135], moves: [[5, 120, 0]], fiche: ["freinage", "Tambours"] },
      { n: 7, name: "Ressorts de rappel (haut et bas)", desc: "Ramènent les mâchoires. Le haut se pose en premier, le bas en dernier, à la pince.",
        svg: Z(102, 58, 178, 58, 5, 7) + Z(104, 212, 176, 212, 5, 7), m: [140, 74], moves: [[5, 0, 40]], fiche: ["freinage", "Tambours"] },
      { n: 8, name: "Tambour", desc: "Se remet en dernier. S'il ne passe pas, revisse le régleur.",
        svg: C(140, 135, 100, { f: "n", d: true }) + C(140, 135, 92, { f: "n", d: true }), m: [270, 40], moves: [[6, 310, 0]], fiche: ["freinage", "Tambours"] },
    ],
    steps: [
      { t: "Cylindre de roue (2) vissé sur le plateau, tuyau rebranché sans serrer trop fort.", p: [2] },
      { t: "Mâchoire avant (3) contre le plateau, tenue par son clou et son ressort de maintien.", p: [3] },
      { t: "Accroche le câble sur le levier (4) de la mâchoire arrière.", p: [4] },
      { t: "Régleur (5) vissé au minimum, placé entre les deux mâchoires.", p: [5] },
      { t: "Mâchoire arrière (6) en place, puis ressort du haut et ressort du bas (7).", p: [6, 7] },
      { t: "Tambour (8). Pompe la pédale et tire le frein à main plusieurs fois : le régleur se met en place. Purge si le cylindre a été changé.", p: [8] },
    ],
  };

  /* ------------------------------------------------------------------ front strut */
  E.susp_av = {
    title: "Suspension avant (jambe de force)", sub: "Jambe de force et pivot, roue à droite", vb: [480, 330],
    parts: [
      { n: 1, name: "Pivot (porte-moyeu)", desc: "Reste sur la voiture. La jambe se fixe dessus par deux vis.",
        svg: R(120, 236, 64, 80, { f: "h" }) + C(200, 280, 12), m: [104, 300], moves: [] },
      { n: 2, name: "Amortisseur", desc: "Corps de la jambe, avec la coupelle basse du ressort et la patte de la biellette.",
        svg: R(140, 160, 24, 86) + R(124, 156, 56, 7, { f: "g" }) + L(152, 60, 152, 160, { w: 3 }) + R(164, 196, 14, 10, { f: "g" }), m: [118, 200], moves: [] },
      { n: 3, name: "Butée et soufflet", desc: "Sur la tige : protège la tige et arrête l'amortisseur en fin de course. Se change avec l'amortisseur.",
        svg: R(146, 112, 12, 26, { f: "g" }) + Z(152, 70, 152, 112, 9, 5), m: [128, 96], moves: [[1, 90, 0]], fiche: ["suspension", "Amortisseur avant"] },
      { n: 4, name: "Ressort", desc: "Se monte compressé avec des compresseurs. L'extrémité de la spire va dans la butée de la coupelle.",
        svg: Z(152, 64, 152, 154, 30, 6, { w: 2.4 }), m: [196, 84], moves: [[2, 160, 0]], fiche: ["suspension", "Ressort avant"] },
      { n: 5, name: "Coupelle haute et roulement", desc: "Tient la jambe sous la caisse et laisse tourner la roue. Repère son sens avant de démonter.",
        svg: R(118, 46, 68, 14) + C(152, 53, 5) + R(110, 28, 84, 8, { f: "h" }), m: [208, 46], moves: [[3, 240, 0]], fiche: ["suspension", "Ressort avant"] },
      { n: 6, name: "Écrou de tige", desc: "Neuf, serré au couple en tenant la tige pour qu'elle ne tourne pas.",
        svg: HEX(152, 38, 6), m: [176, 20], moves: [[4, 300, 0]], fiche: ["suspension", "Amortisseur avant"] },
      { n: 7, name: "Biellette de barre stabilisatrice", desc: "Relie la jambe à la barre stabilisatrice. Rotules qui claquent : on la change.",
        svg: L(178, 201, 230, 226, { w: 3 }) + C(178, 201, 4) + C(230, 226, 4) + L(230, 226, 320, 232, { w: 4 }), m: [258, 212], moves: [[5, 80, 30]], fiche: ["suspension", "Biellettes"] },
      { n: 8, name: "Rotule de direction", desc: "Bout de la biellette de direction, fixée au bras du pivot. Parallélisme à refaire après.",
        svg: R(184, 296, 50, 10, { f: "g" }) + C(236, 301, 6) + L(242, 301, 330, 296, { w: 3 }), m: [300, 318], moves: [[6, 90, 0]], fiche: ["direction-et-transmission", "Rotule de direction"] },
    ],
    steps: [
      { t: "Sur la tige de l'amortisseur (2) : butée et soufflet (3).", p: [3] },
      { t: "Ressort (4) compressé, posé sur la coupelle basse, l'extrémité de la spire contre sa butée.", p: [4] },
      { t: "Coupelle haute et roulement (5), dans le même sens qu'au démontage.", p: [5] },
      { t: "Écrou de tige (6) neuf au couple, tige tenue. Desserre les compresseurs petit à petit.", p: [6] },
      { t: "Jambe sous la caisse et sur le pivot (1), puis la biellette (7).", p: [7] },
      { t: "Rotule de direction (8) et écrou neuf. Serre les silentblocs voiture sur ses roues, puis fais le parallélisme.", p: [8] },
    ],
  };

  /* ------------------------------------------------------------------ rear axle */
  E.susp_ar = {
    title: "Suspension arrière", sub: "Essieu de torsion, vu de l'arrière (côté droit)", vb: [420, 260],
    parts: [
      { n: 1, name: "Caisse", desc: "Coupelle supérieure du ressort et fixation haute de l'amortisseur.", svg: R(20, 20, 380, 14, { f: "h" }), m: [40, 10], moves: [] },
      { n: 2, name: "Essieu de torsion", desc: "Poutre qui relie les deux roues, tenue à l'avant par deux silentblocs.",
        svg: R(20, 190, 300, 18) + C(340, 199, 28) + C(340, 199, 10, { f: "g" }), m: [180, 226], moves: [] },
      { n: 3, name: "Isolant supérieur du ressort", desc: "Caoutchouc entre ressort et caisse. Se change s'il est écrasé ou fendu.",
        svg: R(76, 36, 48, 8, { f: "g" }), m: [140, 50], moves: [[1, 0, -0], [2, 120, 0]], fiche: ["suspension", "Ressort arrière"] },
      { n: 4, name: "Ressort arrière", desc: "Posé entre l'essieu et la caisse. L'extrémité de la spire contre sa butée sur l'essieu.",
        svg: Z(100, 46, 100, 186, 22, 7, { w: 2.4 }), m: [66, 110], moves: [[2, 120, 0]], fiche: ["suspension", "Ressort arrière"] },
      { n: 5, name: "Amortisseur arrière", desc: "Vis haute sur la caisse, vis basse sur l'essieu.",
        svg: R(222, 40, 16, 70, { f: "g" }) + L(230, 110, 230, 150, { w: 3 }) + R(220, 140, 20, 50) + C(230, 44, 4, { f: "k" }) + C(230, 184, 4, { f: "k" }), m: [262, 120], moves: [[3, 110, 0]], fiche: ["suspension-arriere", "Amortisseur"] },
    ],
    steps: [
      { t: "Essieu (2) descendu sur un cric, voiture sur chandelles.", p: [] },
      { t: "Ressort (4) avec son isolant (3), extrémité de spire contre sa butée. Remonte l'essieu doucement.", p: [3, 4] },
      { t: "Amortisseur (5) : vis du haut, puis du bas. Serrage final voiture posée sur ses roues.", p: [5] },
    ],
  };

  /* ------------------------------------------------------------------ steering */
  E.direction = {
    title: "Direction", sub: "Crémaillère et biellettes, vue de dessus", vb: [460, 240],
    parts: [
      { n: 1, name: "Crémaillère", desc: "Transforme la rotation du volant en mouvement gauche-droite.", svg: R(120, 150, 220, 22) + L(230, 150, 270, 40, { w: 3 }), m: [230, 186], moves: [] },
      { n: 2, name: "Colonne et volant", desc: "Sur la Panda, le moteur de direction assistée (Dualdrive) est sur la colonne.",
        svg: C(290, 30, 26) + R(256, 66, 30, 22, { f: "g" }), m: [330, 30], moves: [] },
      { n: 3, name: "Soufflet de crémaillère", desc: "Protège la crémaillère. Déchiré : poussière et eau entrent, il se change.",
        svg: Z(96, 161, 120, 161, 10, 4), m: [100, 136], moves: [[1, 20, 60]], fiche: ["direction-et-transmission", "Soufflet de crémaillère"] },
      { n: 4, name: "Biellette axiale", desc: "Vissée dans la crémaillère. Jeu à cet endroit : biellette à changer.",
        svg: L(40, 161, 98, 161, { w: 4 }), m: [64, 182], moves: [] },
      { n: 5, name: "Contre-écrou", desc: "Bloque la rotule sur la biellette. Repère sa position avant de desserrer.",
        svg: HEX(44, 161, 6), m: [44, 136], moves: [[2, 10, 60]], fiche: ["direction-et-transmission", "Rotule de direction"] },
      { n: 6, name: "Rotule de direction", desc: "Se visse sur la biellette du même nombre de tours que l'ancienne, puis se fixe dans le bras du pivot.",
        svg: R(14, 155, 26, 12, { f: "g" }) + C(14, 161, 7), m: [16, 136], moves: [[3, 0, 60]], fiche: ["direction-et-transmission", "Rotule de direction"] },
      { n: 7, name: "Pivot (bras de direction)", desc: "Reste sur la voiture. Écrou de rotule neuf.", svg: R(0, 100, 26, 50, { f: "h" }), m: [12, 88], moves: [] },
    ],
    steps: [
      { t: "Soufflet (3) neuf sur la crémaillère, avec ses colliers.", p: [3] },
      { t: "Contre-écrou (5) sur la biellette (4), à sa position repérée.", p: [5] },
      { t: "Rotule (6) vissée du même nombre de tours que l'ancienne, puis serrée contre le contre-écrou. Fixe-la dans le pivot (7), écrou neuf. Parallélisme à refaire.", p: [6] },
    ],
  };

  /* ------------------------------------------------------------------ timing belt */
  E.distribution = {
    title: "Distribution", sub: "Côté droit du moteur, carters enlevés", vb: [440, 300],
    parts: [
      { n: 1, name: "Pignon de vilebrequin", desc: "En bas. Son repère de calage doit être en face du repère fixe.",
        svg: C(130, 250, 24) + C(130, 250, 6, { f: "k" }) + P("M130 220 l-5 -8 h10 z", { fill: true, f: "k" }), m: [80, 270], moves: [] },
      { n: 2, name: "Pignon d'arbre à cames", desc: "En haut. Piges ou repères de calage en place avant de déposer la courroie.",
        svg: C(130, 60, 36) + C(130, 60, 8, { f: "k" }) + P("M130 18 l-5 -8 h10 z", { fill: true, f: "k" }), m: [80, 30], moves: [] },
      { n: 3, name: "Pignon de pompe d'injection", desc: "Sur le 1.4 HDi seulement : pompe haute pression entraînée par la courroie.",
        svg: C(250, 150, 26) + C(250, 150, 6, { f: "k" }), only: "107", m: [300, 150], moves: [] },
      { n: 4, name: "Pompe à eau", desc: "Entraînée par la courroie : se change en même temps, avec un joint neuf.",
        svg: C(66, 150, 18) + C(66, 150, 5, { f: "k" }), m: [24, 150], moves: [[1, -40, 0]], fiche: ["distribution", "Pompe à eau"] },
      { n: 5, name: "Galet enrouleur", desc: "Guide la courroie. Neuf avec le kit.",
        svg: C(196, 236, 13), only: "107", m: [226, 260], moves: [[2, 60, 30]], fiche: ["distribution", "Courroie de distribution"] },
      { n: 6, name: "Galet tendeur", desc: "Monté sans serrer, il tend la courroie : l'index doit venir dans sa fenêtre.",
        svg: C(196, 110, 14) + C(200, 106, 4, { f: "k" }), m: [236, 92], moves: [[3, 80, 0]], fiche: ["distribution", "Courroie de distribution"] },
      { n: 7, name: "Courroie de distribution", desc: "Crantée. Se monte sans mou côté tirant, dans le sens des flèches s'il y en a.",
        svg: P("M94 60 L50 150 L106 252 L154 256 L190 248 L230 170 L210 112 L166 56", { w: 3.2 }), m: [176, 176], moves: [[4, 190, 0]], fiche: ["distribution", "Courroie de distribution"] },
    ],
    steps: [
      { t: "Moteur calé : repères du vilebrequin (1) et de l'arbre à cames (2) en face, piges en place. Pompe à eau (4) neuve avec son joint.", p: [4] },
      { t: "Galet enrouleur (5) neuf, serré.", p: [5] },
      { t: "Galet tendeur (6) neuf, monté sans le serrer.", p: [6] },
      { t: "Courroie (7) : du vilebrequin vers les pignons, sans mou côté tirant. Tends avec le galet (index dans la fenêtre), serre. Retire les piges, fais 2 tours de moteur à la main, vérifie les repères.", p: [7] },
    ],
  };

  /* ------------------------------------------------------------------ accessory belt */
  E.courroie = {
    title: "Courroie d'accessoires", sub: "Côté droit du moteur", vb: [420, 270],
    parts: [
      { n: 1, name: "Poulie de vilebrequin", desc: "En bas, elle entraîne la courroie.", svg: C(120, 220, 30) + C(120, 220, 8, { f: "k" }), m: [70, 250], moves: [] },
      { n: 2, name: "Alternateur", desc: "Recharge la batterie.", svg: C(90, 66, 24) + R(60, 40, 60, 52, { f: "n", d: true }), m: [40, 30], moves: [] },
      { n: 3, name: "Compresseur de climatisation", desc: "Seulement si la voiture a la climatisation : la courroie est alors plus longue.",
        svg: C(250, 196, 26, { d: true }), m: [300, 220], moves: [] },
      { n: 4, name: "Galet tendeur", desc: "Se détend avec une clé pour enlever la courroie, puis se relâche doucement.",
        svg: C(200, 110, 15) + L(200, 110, 230, 80, { w: 3 }), m: [244, 70], moves: [[1, 60, -20]], fiche: ["distribution", "Courroie d'accessoires"] },
      { n: 5, name: "Courroie d'accessoires", desc: "Striée. Prends une photo de son passage avant de l'enlever.",
        svg: P("M66 66 L90 220 L120 250 L150 220 L276 196 L215 110 L114 50 Z", { w: 3 }), m: [176, 152], moves: [[2, 160, 0]], fiche: ["distribution", "Courroie d'accessoires"] },
    ],
    steps: [
      { t: "Détends le galet tendeur (4) avec une clé et bloque-le.", p: [4] },
      { t: "Passe la courroie (5) neuve comme sur ta photo, bien au fond de chaque gorge. Relâche le tendeur doucement et vérifie qu'elle est droite partout.", p: [5] },
    ],
  };

  /* ------------------------------------------------------------------ battery, power fuse, earth */
  E.electrique = {
    title: "Batterie, plaque à gros fusible, masses", sub: "Circuit de puissance, disposition de principe", vb: [440, 290],
    parts: [
      { n: 1, name: "Batterie et sa bride", desc: "Dans son bac, tenue par la bride. Une batterie qui bouge use les câbles.",
        svg: R(30, 170, 130, 90, { rx: 4 }) + R(20, 256, 150, 8, { f: "g" }) + T(95, 225, "batterie"), m: [12, 210], moves: [[1, 0, 30]], fiche: ["electricite", "Batterie"] },
      { n: 2, name: "Plaque à gros fusible (fusible de puissance)", desc: "Fusible plat de forte intensité entre deux écrous, avec les gros câbles à cosse ronde. Sur la 107, sous la boîte à fusibles moteur ou sur la batterie. Sans elle : pas de charge, ou plus rien ne s'allume.",
        svg: R(40, 104, 110, 30, { f: "k" }) + C(62, 119, 5) + C(128, 119, 5) + R(80, 112, 30, 14, { f: "w" }), m: [176, 112], moves: [[2, 0, -40]], fiche: ["compartiment-moteur", "Fusible de puissance"] },
      { n: 3, name: "Câble rouge du plus batterie", desc: "Gros câble de la borne plus vers la plaque à gros fusible.",
        svg: P("M55 170 L55 134", { w: 4 }) + R(46, 164, 18, 8, { f: "g" }) + T(55, 186, "+"), m: [24, 150], moves: [[5, 0, -20]] },
      { n: 4, name: "Câble du démarreur", desc: "Gros câble sans fusible jusqu'au démarreur.",
        svg: P("M62 104 C 62 60, 300 60, 330 210", { w: 3 }) + C(350, 230, 28) + T(350, 234, "dém."), m: [300, 270], moves: [[3, 0, -20]], fiche: ["electricite", "Démarreur"] },
      { n: 5, name: "Câble de l'alternateur", desc: "Arrive de la sortie de l'alternateur (borne B+) sur la plaque : c'est ce fusible qui grille si on inverse la batterie.",
        svg: P("M128 104 C 128 40, 300 40, 330 60", { w: 3 }) + C(354, 66, 26) + T(354, 70, "alt."), m: [400, 30], moves: [[3, 0, -20]], fiche: ["electricite", "Alternateur"] },
      { n: 6, name: "Boîte à fusibles moteur", desc: "À côté de la batterie, sous un couvercle. Alimentée par la plaque à gros fusible.",
        svg: R(170, 120, 90, 60) + L(150, 128, 170, 140, { w: 3 }) + T(215, 155, "fusibles"), m: [276, 120], moves: [[4, 30, 0]], fiche: ["compartiment-moteur", "Boîte à fusibles"] },
      { n: 7, name: "Câble de masse (moins batterie)", desc: "De la borne moins à la caisse. Se branche en dernier, se débranche en premier.",
        svg: P("M140 170 L140 150 L196 150 L196 230", { w: 3 }) + R(131, 164, 18, 8, { f: "g" }) + T(140, 186, "−") + L(186, 234, 206, 234, { w: 3 }) + L(190, 240, 202, 240, { w: 2 }) + L(194, 246, 198, 246, { w: 2 }), m: [222, 216], moves: [[6, 30, -10]], fiche: ["compartiment-moteur", "Masses"] },
      { n: 8, name: "Tresse de masse moteur", desc: "Relie le moteur ou la boîte à la caisse. Desserrée : démarreur qui claque, voyants bizarres.",
        svg: P("M260 260 L300 260", { w: 4, d: true }) + R(300, 250, 40, 20, { f: "h" }), m: [270, 240], moves: [[4, 0, 0]], fiche: ["compartiment-moteur", "Masses"] },
    ],
    steps: [
      { t: "Batterie (1) dans son bac, bride serrée.", p: [1] },
      { t: "Plaque à gros fusible (2) posée sur ses goujons filetés, écrous à la main.", p: [2] },
      { t: "Cosses rondes du démarreur (4) et de l'alternateur (5) sur leurs goujons, puis écrous bien serrés.", p: [4, 5] },
      { t: "Boîte à fusibles (6) en place, couvercle fermé. Tresse de masse moteur (8) serrée sur métal propre.", p: [6, 8] },
      { t: "Cosse plus (3) sur la borne plus de la batterie.", p: [3] },
      { t: "En dernier : cosse moins (7). Au démontage, c'est l'inverse : moins d'abord.", p: [7] },
    ],
  };

  /* ------------------------------------------------------------------ cooling */
  E.refroid = {
    title: "Refroidissement", sub: "Radiateur, durites, thermostat, vase", vb: [460, 280],
    parts: [
      { n: 1, name: "Radiateur et ventilateur", desc: "Devant la voiture. Vis de purge éventuelle en haut.",
        svg: R(16, 40, 40, 200) + L(26, 44, 26, 236, { w: 1 }) + L(36, 44, 36, 236, { w: 1 }) + L(46, 44, 46, 236, { w: 1 }) + C(90, 140, 40, { d: true }), m: [36, 256], moves: [] },
      { n: 2, name: "Moteur et pompe à eau", desc: "La pompe fait circuler le liquide.", svg: R(190, 90, 120, 130, { f: "h" }) + C(210, 200, 15), m: [250, 236], moves: [] },
      { n: 3, name: "Thermostat et son joint", desc: "Le côté ressort va vers le moteur. Joint neuf.",
        svg: C(320, 100, 10, { f: "g" }) + Z(312, 100, 328, 100, 4, 3), m: [320, 70], moves: [[1, 60, 0]], fiche: [["moteur", "Refroidissement"], ["moteur-diesel", "Radiateur"]] },
      { n: 4, name: "Boîtier de thermostat", desc: "Se visse par-dessus le thermostat.", svg: R(330, 86, 30, 28), m: [372, 80], moves: [[2, 70, 0]] },
      { n: 5, name: "Durite supérieure", desc: "Du boîtier de thermostat vers le haut du radiateur.",
        svg: P("M345 86 C 345 20, 60 20, 46 42", { w: 5 }), m: [200, 22], moves: [[3, 0, -20]] },
      { n: 6, name: "Durite inférieure", desc: "Du bas du radiateur vers la pompe à eau.", svg: P("M46 236 C 80 262, 180 250, 204 214", { w: 5 }), m: [130, 270], moves: [[3, 0, 20]] },
      { n: 7, name: "Vase d'expansion et bouchon", desc: "Remplir moteur froid, entre MIN et MAX. Jamais ouvrir chaud.",
        svg: R(360, 180, 60, 60, { rx: 6 }) + R(380, 168, 20, 12, { f: "k" }) + L(360, 200, 330, 200, { w: 1, d: true }), m: [430, 160], moves: [] },
    ],
    steps: [
      { t: "Thermostat (3) neuf dans son logement, côté ressort vers le moteur, joint neuf.", p: [3] },
      { t: "Boîtier (4) vissé par-dessus, en croix.", p: [4] },
      { t: "Durites (5) et (6) emboîtées à fond, colliers serrés.", p: [5, 6] },
      { t: "Remplis le vase (7) lentement, vis de purge ouvertes. Chauffage au maximum, moteur au ralenti jusqu'au démarrage du ventilateur. Ferme les purges quand il n'y a plus de bulles, refais le niveau à froid.", p: [] },
    ],
  };

  /* ------------------------------------------------------------------ exhaust */
  E.echappement = {
    title: "Échappement", sub: "Vu de côté, de l'avant vers l'arrière", vb: [480, 200],
    parts: [
      { n: 1, name: "Collecteur", desc: "Sur le moteur. Joint neuf s'il est démonté.", svg: R(6, 40, 40, 60, { f: "h" }), m: [26, 26], moves: [] },
      { n: 2, name: "Turbo", desc: "Sur le 1.4 HDi seulement, juste après le collecteur.", svg: C(66, 80, 16), only: "107", m: [66, 50], moves: [] },
      { n: 3, name: "Sonde lambda", desc: "Sur la Panda essence : une avant et une après le catalyseur.", svg: L(104, 92, 104, 70, { w: 4 }) + L(196, 100, 196, 78, { w: 4 }), only: "panda", m: [150, 60], moves: [] },
      { n: 4, name: "Catalyseur et ses joints", desc: "Joints neufs, écrous neufs (souvent grippés).",
        svg: R(110, 96, 74, 34, { rx: 12 }), m: [146, 150], moves: [[1, 0, 30]], fiche: ["echappement", "Catalyseur"] },
      { n: 5, name: "Tube intermédiaire et colliers", desc: "Emboîté, avec un collier. Ne serre pas avant d'avoir tout aligné.",
        svg: R(184, 108, 100, 10) + R(276, 104, 10, 18, { f: "k" }), m: [236, 140], moves: [[2, 0, 30]], fiche: ["echappement", "Ligne"] },
      { n: 6, name: "Silencieux arrière", desc: "Pendu à ses supports caoutchouc.",
        svg: R(286, 96, 110, 40, { rx: 16 }) + R(396, 112, 40, 8), m: [340, 160], moves: [[3, 0, 40]], fiche: ["echappement", "Silencieux"] },
      { n: 7, name: "Supports caoutchouc", desc: "Tiennent la ligne sous la caisse. Fendus : la ligne cogne.",
        svg: R(226, 60, 12, 26, { rx: 6 }) + L(232, 86, 232, 108) + R(330, 50, 12, 26, { rx: 6 }) + L(336, 76, 336, 96) + R(170, 30, 230, 10, { f: "h" }),
        m: [420, 50], moves: [[3, 0, -20]], fiche: ["echappement", "Supports"] },
    ],
    steps: [
      { t: "Catalyseur (4) avec joints neufs, écrous approchés.", p: [4] },
      { t: "Tube intermédiaire (5) emboîté, collier posé sans serrer.", p: [5] },
      { t: "Silencieux (6) accroché à ses supports (7). Aligne toute la ligne, puis serre d'avant en arrière. Rien ne doit toucher la caisse.", p: [6, 7] },
    ],
  };

  window.ECLATES = E;
})();
