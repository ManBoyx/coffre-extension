// Verre liquide : une lentille par taille de panneau, qui tord l'arrière-plan le long du bord arrondi.
const NS = 'http://www.w3.org/2000/svg';
const svg = (nom, attributs = {}, ...enfants) => {
  const e = document.createElementNS(NS, nom);
  for (const k in attributs) e.setAttribute(k, attributs[k]);
  e.append(...enfants);
  return e;
};
let defs = null, actif = true, minuteur = 0;
const faites = new Set();

// Neutre au centre ; près du bord, elle pousse les pixels vers l'intérieur.
function carte(l, h, rayon, bord) {
  const c = document.createElement('canvas');
  c.width = l; c.height = h;
  const x = c.getContext('2d'), im = x.createImageData(l, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const px = i + .5 - l / 2, py = j + .5 - h / 2;
    const qx = Math.max(Math.abs(px) - (l / 2 - rayon), 0), qy = Math.max(Math.abs(py) - (h / 2 - rayon), 0);
    const dist = Math.hypot(qx, qy) || 1e-6, f = Math.max(0, 1 - Math.max(rayon - dist, 0) / bord) ** 2, n = (j * l + i) * 4;
    d[n] = 128 - Math.sign(px) * (qx / dist) * f * 127;
    d[n + 1] = 128 - Math.sign(py) * (qy / dist) * f * 127;
    d[n + 2] = 128; d[n + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return c.toDataURL();
}
function poser() {
  const panneaux = [...document.querySelectorAll('.verre')].filter((v) => v.offsetWidth);
  if (!defs) document.body.append(defs = svg('svg', { width: 0, height: 0, style: 'position:absolute', 'aria-hidden': 'true' }));
  if (faites.size > 14) { defs.replaceChildren(); faites.clear(); }
  for (const v of panneaux) {
    if (!actif) { v.style.removeProperty('--lentille'); continue; }
    const l = v.offsetWidth, h = v.offsetHeight, rayon = Math.round(Math.min(parseFloat(getComputedStyle(v).borderRadius) || 24, h / 2)), id = `lentille-${l}-${h}-${rayon}`;
    if (!faites.has(id)) {
      faites.add(id);
      defs.append(svg('filter', { id, x: 0, y: 0, width: l, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' },
        svg('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 7, result: 'doux' }),
        svg('feImage', { href: carte(l, h, rayon, Math.min(26, rayon)), x: 0, y: 0, width: l, height: h, result: 'carte', preserveAspectRatio: 'none' }),
        svg('feDisplacementMap', { in: 'doux', in2: 'carte', scale: Math.min(70, h), xChannelSelector: 'R', yChannelSelector: 'G' })));
    }
    v.style.setProperty('--lentille', `url(#${id})`);
  }
}
const plusTard = () => { clearTimeout(minuteur); minuteur = setTimeout(poser, 90); };
const tailles = new ResizeObserver(plusTard);

export function suivreVerre() {
  tailles.disconnect();
  for (const v of document.querySelectorAll('.verre')) tailles.observe(v);
}
export function reglerVerre(oui) { actif = oui; document.documentElement.toggleAttribute('data-mat', !oui); plusTard(); }
