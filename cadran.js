// Le cadran du coffre : il tourne jusqu'à la lettre de la fiche ouverte, et ses lettres mènent dans la liste.
const NS = 'http://www.w3.org/2000/svg';
export const LETTRES = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'];
const PAS = 360 / LETTRES.length;

const svg = (nom, attributs = {}, ...enfants) => {
  const e = document.createElementNS(NS, nom);
  for (const k in attributs) e.setAttribute(k, attributs[k]);
  e.append(...enfants);
  return e;
};

export function creerCadran(boite, auClic) {
  let angle = 0;
  const lettres = new Map();
  const tournant = svg('g', { class: 'tournant' }, svg('circle', { r: 470, class: 'couronne' }));
  for (let i = 0; i < LETTRES.length * 4; i++) {
    const grand = i % 4 === 0;
    tournant.append(svg('line', { x1: 0, x2: 0, y1: -462, y2: grand ? -444 : -453, class: grand ? 'trait grand' : 'trait', transform: `rotate(${(i * PAS) / 4})` }));
  }
  LETTRES.forEach((l, i) => {
    const g = svg('g', { class: 'lettre', transform: `rotate(${i * PAS})` },
      svg('rect', { x: -44, y: -444, width: 88, height: 80, class: 'zone' }), svg('text', { y: -386, 'text-anchor': 'middle' }, l));
    g.addEventListener('click', () => auClic(l));
    lettres.set(l, g);
    tournant.append(g);
  });
  tournant.append(svg('circle', { r: 356, class: 'plaque' }));
  for (let k = 0; k < 3; k++) {
    const t = `rotate(${k * 120 + 60})`;
    tournant.append(svg('line', { x1: 0, y1: 0, x2: 0, y2: -262, class: 'bras', transform: t }), svg('circle', { cy: -262, r: 46, class: 'poignee', transform: t }));
  }
  tournant.append(svg('circle', { r: 112, class: 'moyeu' }), svg('circle', { r: 52, class: 'axe' }));
  boite.append(svg('svg', { viewBox: '-500 -500 1000 1000', 'aria-hidden': 'true' },
    svg('circle', { r: 496, class: 'bord' }), tournant, svg('path', { d: 'M-17-499h34L0-468z', class: 'repere' })));

  const poser = () => { tournant.style.transform = `rotate(${angle}deg)`; };
  return {
    // Toujours par le chemin le plus court.
    viser(lettre) {
      const i = LETTRES.indexOf(lettre);
      if (i < 0) return;
      const ecart = ((-i * PAS - angle) % 360 + 540) % 360 - 180;
      angle += ecart;
      for (const [l, g] of lettres) g.classList.toggle('visee', l === lettre);
      poser();
    },
    lacher() { for (const g of lettres.values()) g.classList.remove('visee'); },
    tour(sens = 1) { angle += 360 * sens; poser(); },
    presentes(ensemble) { for (const [l, g] of lettres) g.classList.toggle('vide', !ensemble.has(l)); },
  };
}
