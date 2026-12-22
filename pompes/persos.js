/* Persos à collectionner du Défi Pompes. Dessinés en SVG : formes rondes, gros yeux, peu de détails (principes du guide d'illustration de Duolingo). */
(function () {
  const PERSOS = [
    { id: 'braise', nom: 'Braise', c1: '#ffb238', c2: '#ff5a1f', ventre: '#ffe08a', forme: 'flamme', acc: '', cond: 'Offert au départ', desc: 'Toujours chaud pour une série.' },
    { id: 'pepin', nom: 'Pépin', c1: '#8fe36b', c2: '#2fb24a', ventre: '#dcf8c8', forme: 'rond', acc: 'feuille', cond: '3 jours d\u2019affilée', desc: 'Petit mais têtu.' },
    { id: 'bloc', nom: 'Bloc', c1: '#7cc4ff', c2: '#2f7fe8', ventre: '#d6ecff', forme: 'carre', acc: 'bandeau', cond: '7 jours d\u2019affilée', desc: 'Solide comme un mur.' },
    { id: 'patate', nom: 'Patate', c1: '#f3cf94', c2: '#c98d4b', ventre: '#fbe9c9', forme: 'ovale', acc: 'casquette', cond: '100 pompes au total', desc: 'Une patate qui pousse.' },
    { id: 'nuage', nom: 'Nuage', c1: '#ffffff', c2: '#cfd8ea', ventre: '#ffffff', forme: 'nuage', acc: 'endormi', cond: 'Toutes les pompes du jour en une seule fois', desc: 'Léger, mais il pousse fort.' },
    { id: 'bulle', nom: 'Bulle', c1: '#ffb3d1', c2: '#ff5fa0', ventre: '#ffe1ee', forme: 'rond', acc: 'noeud', cond: '500 pompes au total', desc: 'Elle ne lâche jamais.' },
    { id: 'glacon', nom: 'Glaçon', c1: '#c8f4ff', c2: '#5cc8f0', ventre: '#ecfbff', forme: 'carre', acc: 'lunettes', cond: '7 jours réussis à deux le même jour', desc: 'Garde la tête froide.' },
    { id: 'roi', nom: 'Le Roi', c1: '#ffe27a', c2: '#f0a400', ventre: '#fff3c4', forme: 'rond', acc: 'couronne', cond: '30 jours d\u2019affilée', desc: 'Le plus rare de tous.' }
  ];
  let n = 0;
  function corps(f, g) {
    if (f === 'flamme') return '<path d="M60 14C72 34 92 44 92 76c0 22-14 38-32 38S28 98 28 76c0-14 6-22 12-30 2 10 8 14 12 14-4-16 0-30 8-46z" fill="url(#' + g + ')"/>';
    if (f === 'carre') return '<rect x="24" y="36" width="72" height="76" rx="24" fill="url(#' + g + ')"/>';
    if (f === 'ovale') return '<ellipse cx="60" cy="76" rx="34" ry="40" fill="url(#' + g + ')"/>';
    if (f === 'nuage') return '<path d="M34 112c-12 0-18-10-14-20-8-6-6-20 6-22 0-16 18-24 30-14 8-12 30-8 30 8 14 0 20 16 10 24 6 12-2 24-14 24z" fill="url(#' + g + ')" stroke="#dfe6f3" stroke-width="2"/>';
    return '<circle cx="60" cy="76" r="38" fill="url(#' + g + ')"/>';
  }
  function yeux(p, humeur) {
    const y = p.forme === 'flamme' ? 74 : 70, dx = 15;
    if (humeur === 'joie') return '<g fill="none" stroke="#2a1a12" stroke-width="5" stroke-linecap="round"><path d="M' + (60 - dx - 7) + ' ' + (y + 2) + 'q7 -9 14 0"/><path d="M' + (60 + dx - 7) + ' ' + (y + 2) + 'q7 -9 14 0"/></g>';
    if (p.acc === 'endormi' && humeur !== 'effort') return '<g fill="none" stroke="#2a1a12" stroke-width="4.5" stroke-linecap="round"><path d="M' + (60 - dx - 7) + ' ' + y + 'q7 6 14 0"/><path d="M' + (60 + dx - 7) + ' ' + y + 'q7 6 14 0"/></g>';
    const oeil = x => '<g class="oeil"><circle cx="' + x + '" cy="' + y + '" r="10" fill="#fff"/><circle cx="' + (x + 1.5) + '" cy="' + (y + 1.5) + '" r="6" fill="#2a1a12"/><circle cx="' + (x + 3.5) + '" cy="' + (y - 1.5) + '" r="2.2" fill="#fff"/></g>';
    let s = oeil(60 - dx) + oeil(60 + dx);
    if (humeur === 'effort') s += '<g stroke="#2a1a12" stroke-width="4" stroke-linecap="round"><path d="M' + (60 - dx - 9) + ' ' + (y - 14) + 'l12 4"/><path d="M' + (60 + dx + 9) + ' ' + (y - 14) + 'l-12 4"/></g>';
    return s;
  }
  function bouche(p, humeur) {
    const y = p.forme === 'flamme' ? 92 : 88;
    if (humeur === 'effort') return '<rect x="52" y="' + (y - 2) + '" width="16" height="8" rx="4" fill="#2a1a12"/>';
    if (humeur === 'joie') return '<path d="M50 ' + (y - 3) + 'q10 14 20 0z" fill="#2a1a12"/><path d="M55 ' + (y + 3) + 'q5 4 10 0" fill="#ff7a8a"/>';
    return '<path d="M53 ' + y + 'q7 7 14 0" fill="none" stroke="#2a1a12" stroke-width="4" stroke-linecap="round"/>';
  }
  function accessoire(p) {
    switch (p.acc) {
      case 'feuille': return '<path d="M60 40c0-10 6-18 18-20-2 12-8 18-18 20z" fill="#2fb24a"/><path d="M60 40v-8" stroke="#1f7a32" stroke-width="3" stroke-linecap="round"/>';
      case 'bandeau': return '<rect x="24" y="50" width="72" height="10" fill="#ff3d5a"/><path d="M94 52l12-4-4 10 6 6-14-4z" fill="#ff3d5a"/>';
      case 'casquette': return '<path d="M30 52c2-18 18-26 30-26s28 8 30 26z" fill="#ff5a1f"/><rect x="18" y="48" width="40" height="8" rx="4" fill="#d4400a"/><circle cx="60" cy="27" r="4" fill="#d4400a"/>';
      case 'noeud': return '<path d="M60 40l-16-10v20zM60 40l16-10v20z" fill="#ff3d7a"/><circle cx="60" cy="40" r="5" fill="#e0245e"/>';
      case 'lunettes': return '<g transform="translate(0 -2)"><rect x="34" y="62" width="22" height="14" rx="6" fill="#2a1a12"/><rect x="64" y="62" width="22" height="14" rx="6" fill="#2a1a12"/><path d="M56 67h8" stroke="#2a1a12" stroke-width="4"/><path d="M38 66l6 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>';
      case 'couronne': return '<path d="M38 44l4-20 10 12 8-16 8 16 10-12 4 20z" fill="#ffcf2e" stroke="#e09a00" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="24" r="3.5" fill="#ff3d5a"/>';
      default: return '';
    }
  }
  function svg(id, humeur) {
    const p = PERSOS.find(x => x.id === id) || PERSOS[0], g = 'pg' + (n++);
    const ventre = p.forme === 'nuage' ? '' : '<ellipse cx="60" cy="' + (p.forme === 'flamme' ? 98 : 96) + '" rx="' + (p.forme === 'carre' ? 22 : 18) + '" ry="12" fill="' + p.ventre + '" opacity=".9"/>';
    const lun = p.acc === 'lunettes' && humeur !== 'joie';
    return '<svg viewBox="0 0 120 140" class="perso" aria-hidden="true"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.c1 + '"/><stop offset="1" stop-color="' + p.c2 + '"/></linearGradient></defs>' +
      '<ellipse cx="60" cy="132" rx="30" ry="5" fill="#2a1a12" opacity=".12" class="ombre"/>' +
      '<g class="pieds"><ellipse cx="46" cy="118" rx="11" ry="7" fill="' + p.c2 + '"/><ellipse cx="74" cy="118" rx="11" ry="7" fill="' + p.c2 + '"/></g>' +
      '<g class="corps">' + '<g class="bras"><ellipse class="bg" cx="24" cy="88" rx="7" ry="12" fill="' + p.c2 + '" transform="rotate(25 24 88)"/><ellipse class="bd" cx="96" cy="88" rx="7" ry="12" fill="' + p.c2 + '" transform="rotate(-25 96 88)"/></g>' +
      corps(p.forme, g) + ventre + (p.forme==='flamme'?'<ellipse cx="46" cy="66" rx="7" ry="4.5" fill="#fff" opacity=".35" transform="rotate(-35 46 66)"/>':'<ellipse cx="42" cy="54" rx="10" ry="6" fill="#fff" opacity=".35" transform="rotate(-25 42 54)"/>') +
      '<ellipse cx="38" cy="86" rx="7" ry="4.5" fill="#ff6f8a" opacity=".45"/><ellipse cx="82" cy="86" rx="7" ry="4.5" fill="#ff6f8a" opacity=".45"/>' +
      (lun ? '' : yeux(p, humeur)) + bouche(p, humeur) + accessoire(p) + '</g></svg>';
  }
  window.PERSOS = PERSOS;
  window.persoSVG = svg;
})();
