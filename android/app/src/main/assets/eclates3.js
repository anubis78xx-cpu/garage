/* The filters, drawn in relief by us (not maker's drawings). Read from the makers' plates (fuel, oil, air) and from the Oscaro guides for the
   1.4 HDi in the Citroën C2. "pour" = the fiche that shows this drawing. No hatch pattern here: these drawings
   are also shown inside the fiches. */
(function () {
  "use strict";
  const E = window.ECLATES;
  const f1 = n => n.toFixed(1);
  const pth = (d, c, w) => `<path d="${d}" class="${c || "ln"}" style="stroke-width:${w || 1.4}"/>`;
  const poly = (pts, c, w) => pth("M" + pts.map(p => f1(p[0]) + " " + f1(p[1])).join(" L") + " Z", c || "w", w);
  const seg = (a, b, w, c) => pth(`M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`, c || "ln", w || 1.2);
  const ell = (x, y, rx, ry, c, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${c || "w"}" style="stroke-width:${w || 1.4}"/>`;
  // relief: x goes right and down, y goes left and down, z goes up
  const iso = (ox, oy) => (x, y, z) => [ox + (x - y) * .866, oy + (x + y) * .5 - z];
  const box = (p, x, y, z, w, d, h, c) => {
    const a = p(x, y, z + h), b = p(x + w, y, z + h), e = p(x + w, y + d, z + h), g = p(x, y + d, z + h), e0 = p(x + w, y + d, z), b0 = p(x + w, y, z), g0 = p(x, y + d, z);
    return poly([a, b, e, g], c) + poly([g, e, e0, g0], c) + poly([b, e, e0, b0], c);
  };
  // tube lying down, axis to the right: body, then the end that faces us
  const tubeH = (x, y, len, r, c) => { const k = r * .32; return pth(`M${x} ${y - r} H${x + len} A${f1(k)} ${r} 0 0 1 ${x + len} ${y + r} H${x} A${f1(k)} ${r} 0 0 1 ${x} ${y - r} Z`, c || "w") + ell(x + len, y, k, r, c); };
  const tubeV = (x, y, r, h, c) => { const k = r * .3; return pth(`M${x - r} ${y} V${y + h} A${r} ${f1(k)} 0 0 0 ${x + r} ${y + h} V${y} Z`, c || "w") + ell(x, y, r, k, c); };
  const vis = (x, y) => pth(`M${x - 2.5} ${y} V${y + 22} H${x + 2.5} V${y} Z`, "g") + ell(x, y, 8, 4, "k");
  const range = n => [...Array(n).keys()];

  /* -------------------------------------------- oil filter: a paper cartridge in a housing, not a screw-on can */
  E.filtre_huile = {
    car: "107", pour: ["entretien", "Vidange"], title: "Filtre à huile", sub: "Cartouche dans son boîtier, sur le moteur 1.4 HDi", vb: [640, 200],
    parts: [
      { n: 1, name: "Boîtier du filtre", desc: "Reste sur le moteur. Le trou au fond reçoit l'ergot de la cartouche.",
        svg: pth("M20 36 H40 V44 H176 V58 H58 V96 H42 V104 H58 V142 H176 V156 H40 V164 H20 Z", "g") + pth("M176 58 V142", "ln", 1), m: [104, 24], moves: [] },
      { n: 2, name: "Cartouche filtrante", desc: "Neuve à chaque vidange. Son ergot entre dans le trou au fond du boîtier.",
        svg: tubeH(46, 100, 16, 5, "g") + tubeH(62, 100, 100, 34) + range(9).map(i => { const y = 70 + i * 7.5, k = Math.sqrt(Math.max(0, 1 - ((y - 100) / 34) ** 2)) * 10.9; return seg([62 + k, y], [162 + k, y], 1); }).join("") + ell(162, 100, 4.5, 14, "k"),
        m: [112, 48], moves: [[3, 230, 0], [2, -72, 0]], fiche: ["entretien", "Vidange"] },
      { n: 3, name: "Joint torique du couvercle", desc: "Neuf, livré avec le filtre. Un peu d'huile dessus.",
        svg: ell(186, 100, 14, 43, "n", 5), m: [186, 42], moves: [[3, 230, 0], [1, -36, 0]], fiche: ["entretien", "Vidange"] },
      { n: 4, name: "Couvercle (douille de 27)", desc: "À la main d'abord, puis 25 Nm. Trop serré, il casse.",
        svg: tubeH(178, 100, 26, 40) + range(4).map(i => pth(`M${184 + i * 6} 60 A12.8 40 0 0 1 ${184 + i * 6} 140`, "ln", 1)).join("") + tubeH(206, 100, 22, 52) + tubeH(230, 100, 22, 19, "g"),
        m: [216, 34], moves: [[3, 230, 0]], fiche: ["entretien", "Vidange"] },
    ],
    steps: [
      { t: "Joint torique neuf (3) dans la gorge du couvercle, avec un peu d'huile.", p: [3] },
      { t: "Cartouche neuve (2) emboîtée dans le couvercle.", p: [2] },
      { t: "L'ensemble dans le boîtier (1) : l'ergot trouve son trou. Couvercle (4) vissé à la main, puis 25 Nm.", p: [4] },
    ],
  };
  if (E.vidange) {
    Object.assign(E.vidange.parts.find(p => p.n === 3), { name: "Filtre à huile, dans son boîtier", desc: "Cartouche sous un couvercle à dévisser (douille de 27). Joint du couvercle neuf." });
    E.vidange.steps[1].t = "Cartouche et joint neufs (3), couvercle vissé à la main puis 25 Nm.";
  }

  /* -------------------------------------------- air filter */
  const A = iso(150, 130);
  E.filtre_air_107 = {
    car: "107", pour: ["entretien", "Filtre à air"], title: "Filtre à air", sub: "Boîte à air sur le moteur 1.4 HDi", vb: [420, 330],
    parts: [
      { n: 1, name: "Boîte à air", desc: "Reste en place. Enlève feuilles et poussière au chiffon ou à l'aspirateur, rien ne doit tomber dans le conduit.",
        svg: box(A, 0, 0, 0, 230, 90, 46) + poly([A(9, 9, 46), A(221, 9, 46), A(221, 81, 46), A(9, 81, 46)], "g"), m: [92, 236], moves: [] },
      { n: 2, name: "Filtre à air", desc: "Attrape-le par son joint. Même taille et même sens que l'ancien.",
        svg: box(A, 7, 7, 46, 216, 76, 14) + poly([A(15, 15, 60), A(215, 15, 60), A(215, 75, 60), A(15, 75, 60)], "g") + range(19).map(i => seg(A(25 + i * 10, 15, 60), A(25 + i * 10, 75, 60), 1)).join(""),
        m: [70, 160], moves: [[1, 0, -76]], fiche: ["entretien", "Filtre à air"] },
      { n: 3, name: "Couvercle", desc: "Bien à plat sur tout le tour avant de visser.",
        svg: box(A, 0, 0, 60, 230, 90, 20) + poly([A(20, 18, 80), A(210, 18, 80), A(210, 72, 80), A(20, 72, 80)], "w"), m: [70, 122], moves: [[2, 0, -160]], fiche: ["entretien", "Filtre à air"] },
      { n: 4, name: "Vis du couvercle", desc: "Torx T20 sur le guide de la C2 1.4 HDi. La planche de l'Aygo en montre 4.",
        svg: [[8, 8], [222, 8], [222, 82], [8, 82]].map(q => { const v = A(q[0], q[1], 80); return vis(v[0], v[1]); }).join(""), m: [150, 28], moves: [[3, 0, -206]] },
    ],
    steps: [
      { t: "Filtre neuf (2) dans la boîte propre (1), joint bien posé partout.", p: [2] },
      { t: "Couvercle (3) à plat.", p: [3] },
      { t: "Vis (4) serrées sans forcer, puis cache moteur reclipsé.", p: [4] },
    ],
  };

  /* -------------------------------------------- fuel filter */
  E.filtre_gazole = {
    car: "107", pour: ["entretien", "Filtre à gazole"], title: "Filtre à gazole et purge", sub: "À gauche du moteur, à côté de la boîte à air", vb: [460, 420],
    parts: [
      { n: 1, name: "Support du filtre", desc: "Reste sur la voiture. Le filtre pivote pour en sortir.",
        svg: pth("M120 150 H150 V250 A70 21 0 0 0 290 250 V150 H320 V262 A100 34 0 0 1 120 262 Z", "g") + ell(132, 162, 5, 3, "k") + ell(308, 162, 5, 3, "k"), m: [106, 210], moves: [] },
      { n: 2, name: "Filtre à gazole complet", desc: "Se change en entier. Dessous, une petite vis sert à vider l'eau.",
        svg: tubeV(220, 110, 62, 140) + ell(220, 110, 46, 13, "n") + tubeV(220, 92, 20, 16, "g") + pth("M158 226 A62 18 0 0 0 282 226", "ln") + tubeV(256, 266, 8, 14, "g") + `<text x="220" y="190" class="tx" text-anchor="middle">gazole</text>`,
        m: [300, 120], moves: [[1, 0, -96]], fiche: ["entretien", "Filtre à gazole"] },
      { n: 3, name: "Deux tuyaux de gazole", desc: "Arrivée et départ. Pince les languettes blanches pour les enlever. Photo avant : ne pas les inverser.",
        svg: pth("M190 104 V84 Q190 70 176 70 H70", "ln", 7) + pth("M190 104 V84 Q190 70 176 70 H70", "bl", 3.6) + pth("M250 104 V84 Q250 70 264 70 H380", "ln", 7) + pth("M250 104 V84 Q250 70 264 70 H380", "bl", 3.6) + [190, 250].map(x => pth(`M${x - 8} 92 H${x + 8} V110 H${x - 8} Z`, "w")).join(""),
        m: [92, 54], moves: [[2, 0, -150]], fiche: ["entretien", "Filtre à gazole"] },
      { n: 4, name: "Prise électrique, dessous", desc: "Réchauffeur de gazole. À débrancher avant de sortir le filtre, à rebrancher sur le neuf.",
        svg: pth("M186 266 H210 V288 H186 Z", "k") + pth("M198 288 C198 320 160 316 140 330", "ln", 3), m: [168, 292], moves: [[1, 0, 44]], fiche: ["entretien", "Filtre à gazole"] },
      { n: 5, name: "Poire d'amorçage", desc: "De l'autre côté de la boîte à air. Presse à la main jusqu'à ce qu'elle devienne dure.",
        svg: pth("M366 292 H440", "ln", 6) + ell(402, 292, 26, 15, "g"), m: [402, 262], moves: [[3, 0, 40]], fiche: ["entretien", "Filtre à gazole"] },
    ],
    steps: [
      { t: "Prise (4) branchée sous le filtre neuf (2), puis filtre tourné dans son support (1) et revissé.", p: [2, 4] },
      { t: "Les deux tuyaux (3) à leur place : chacun fait « clic ».", p: [3] },
      { t: "Poire (5) pressée jusqu'à ce qu'elle soit dure. Démarre, cherche les fuites. Pas de flamme.", p: [5] },
    ],
  };

  /* -------------------------------------------- cabin filter, both cars */
  const H = iso(250, 150), out = d => [-d * .866, d * .5];
  const habitacle = (car, sub, d1, d3) => ({
    car, pour: ["entretien", "Filtre d'habitacle"], title: "Filtre d'habitacle", sub, vb: [480, 420],
    parts: [
      { n: 2, name: "Filtre d'habitacle", desc: "Flèche du neuf dans le même sens que sur l'ancien.",
        svg: box(H, 16, 6, 22, 128, 88, 24) + range(12).map(i => seg(H(26 + i * 10, 94, 46), H(26 + i * 10, 94, 22), 1)).join("") + range(12).map(i => seg(H(26 + i * 10, 6, 46), H(26 + i * 10, 94, 46), .7)).join(""),
        m: H(134, 50, 58), moves: [[1, ...out(150)]], fiche: ["entretien", "Filtre d'habitacle"] },
      { n: 1, name: "Boîtier de ventilation", desc: d1,
        svg: box(H, 0, 0, 0, 160, 100, 66) + poly([H(12, 100, 50), H(148, 100, 50), H(148, 100, 16), H(12, 100, 16)], "k"), m: H(160, 20, 26), moves: [] },
      { n: 3, name: "Couvercle à clips", desc: d3,
        svg: box(H, 6, 100, 10, 148, 6, 46) + [H(30, 106, 34), H(130, 106, 34)].map(v => poly([[v[0] - 5, v[1] - 9], [v[0] + 5, v[1] - 4], [v[0] + 5, v[1] + 8], [v[0] - 5, v[1] + 3]], "g")).join(""),
        m: H(80, 106, 34), moves: [[2, ...out(250)]], fiche: ["entretien", "Filtre d'habitacle"] },
      { n: 4, name: "Boîte à gants", desc: "Au-dessus, dessinée en pointillé.",
        svg: `<g style="stroke-dasharray:5 4">${box(H, -10, 10, 92, 180, 90, 56, "n")}</g>`, m: H(80, 60, 148), moves: [] },
    ],
    steps: [
      { t: "Filtre neuf (2) glissé droit dans sa fente, flèche dans le même sens que l'ancien.", p: [2] },
      { t: "Couvercle (3) : les clips font « clac ». Mets la ventilation à fond pour vérifier.", p: [3] },
    ],
  });
// the 107, seen from below, as told by the owner of the car: a slot under the glove box, no cover
  const U = (x, y, z) => [250 + (x - y) * .866, 230 - (x + y) * .5 - z];
  const dessous = (x, y, z, w, d, h, c) => {
    const a = U(x, y, z), b = U(x + w, y, z), e = U(x + w, y + d, z), g = U(x, y + d, z), b1 = U(x + w, y, z + h), e1 = U(x + w, y + d, z + h), g1 = U(x, y + d, z + h);
    return poly([a, b, e, g], c) + poly([g, e, e1, g1], c) + poly([b, e, e1, b1], c);
  };
  E.habitacle_107 = {
    car: "107", pour: ["entretien", "Filtre d'habitacle"], title: "Filtre d'habitacle", sub: "Vu d'en dessous, penché côté passager", vb: [480, 480],
    parts: [
      { n: 1, name: "Filtre d'habitacle", desc: "Tire-le par la fente, à la main. Flèche du neuf dans le même sens que sur l'ancien.",
        svg: dessous(20, 34, 0, 120, 24, 84) + range(11).map(k => seg(U(30 + k * 10, 34, 0), U(30 + k * 10, 58, 0), 1) + seg(U(30 + k * 10, 58, 0), U(30 + k * 10, 58, 84), .7)).join(""),
        m: U(140, 46, 50), moves: [[1, 0, 190]], fiche: ["entretien", "Filtre d'habitacle"] },
      { n: 2, name: "Boîtier de ventilation et sa fente", desc: "La fente est dessous, accessible sans enlever de cache. Certaines 107 n'ont pas de filtre d'origine : elle est alors vide.",
        svg: dessous(0, 0, 0, 160, 92, 110) + poly([U(16, 30, 0), U(144, 30, 0), U(144, 62, 0), U(16, 62, 0)], "k"), m: U(160, 46, 60), moves: [], fiche: ["entretien", "Filtre d'habitacle"] },
      { n: 3, name: "Boîte à gants", desc: "Reste en place : on passe par en dessous.",
        svg: dessous(-20, 98, 26, 200, 80, 90, "g"), m: U(80, 178, 74), moves: [] },
    ],
    steps: [{ t: "Filtre neuf (1) glissé dans la fente (2), bien droit et jusqu'au fond. Ventilation à fond pour vérifier.", p: [1] }],
  };
  E.habitacle_p = habitacle("panda", "Côté passager, en bas, derrière le cache du repose-pied", "Certaines Panda de base n'ont pas de filtre : regarde avant d'acheter.", "Enlève d'abord le cache du repose-pied, puis ce couvercle.");
})();
