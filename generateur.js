// Générateur de mots de passe : le même bloc sert dans la vue « Générateur » et dans la fenêtre d'une fiche.
import { bitsGen, generer, reglagesGen } from './lib/vault.js';

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
let numero = 0;

// Chiffres et symboles en couleur : le mot de passe se relit sans confondre les caractères.
export function colorer(mdp) {
  return mdp.match(/[a-zA-Z]+|\d+|[^a-zA-Z\d]+/g)?.map((t) => el('span', /^\d/.test(t) ? 'chiffre' : /^[a-zA-Z]/.test(t) ? '' : 'symbole', t)) || [];
}
function force(bits) {
  if (bits < 50) return [1, 'Faible : allonge-le'];
  if (bits < 72) return [2, 'Correct pour un compte sans importance'];
  if (bits < 100) return [3, 'Solide'];
  return [4, 'Très solide'];
}

export function creerGenerateur({ reglages, auMotDePasse, auReglage, avecResultat = true }) {
  let r = reglagesGen(reglages), valeur = '';
  const n = ++numero, bloc = el('div', 'gen');
  const sortie = el('output', 'gen-mdp');
  sortie.setAttribute('aria-label', 'Mot de passe généré');
  const barre = el('div', 'force'), verdict = el('p', 'force-texte');
  barre.append(el('i'), el('i'), el('i'), el('i'));

  const modes = el('div', 'segments');
  modes.setAttribute('role', 'radiogroup');
  modes.setAttribute('aria-label', 'Type de mot de passe');
  const radios = [['caracteres', 'Caractères'], ['dicter', 'Facile à dicter']].map(([v, texte]) => {
    const l = el('label'), i = el('input');
    i.type = 'radio'; i.name = `gen-mode-${n}`; i.value = v;
    i.addEventListener('change', () => changer({ mode: v }));
    l.append(i, el('span', null, texte));
    modes.append(l);
    return i;
  });

  // Curseur et case chiffrée reliés : on glisse, ou on tape le nombre exact.
  function reglette(texte, cle, min, max) {
    const d = el('div', 'reglette'), id = `gen-${cle}-${n}`, l = el('label', null, texte), c = el('input'), k = el('input');
    l.htmlFor = id;
    c.type = 'range'; k.type = 'number'; c.id = id;
    for (const i of [c, k]) { i.min = min; i.max = max; }
    c.className = `gen-${cle}`;
    k.setAttribute('aria-label', `${texte}, valeur exacte`);
    c.addEventListener('input', () => changer({ [cle]: Number(c.value) }));
    k.addEventListener('change', () => changer({ [cle]: Number(k.value) }));
    k.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); k.blur(); } });
    d.append(l, k, c);
    return { d, maj: (v) => { c.value = k.value = v; c.style.setProperty('--part', `${((v - min) / (max - min)) * 100}%`); } };
  }
  const longueur = reglette('Nombre de caractères', 'longueur', 4, 64);
  const groupes = reglette('Nombre de groupes', 'groupes', 3, 10);

  const options = el('div', 'jetons'), cases = {};
  function jeton(cle, texte, nom, parent = options, classe = 'jeton') {
    const l = el('label', classe), i = el('input');
    i.type = 'checkbox'; i.dataset.cle = cle;
    if (nom) i.setAttribute('aria-label', nom);
    i.addEventListener('change', () => changer({ [cle]: i.checked }));
    l.append(i, el('span', null, texte));
    parent.append(l);
    cases[cle] = i;
  }
  jeton('minuscules', 'a-z', 'Minuscules');
  jeton('majuscules', 'A-Z', 'Majuscules');
  jeton('chiffres', '0-9', 'Chiffres');
  jeton('symboles', '!@#', 'Symboles');
  const symboles = el('label', 'field gen-symboles', 'Symboles autorisés'), champ = el('input');
  champ.spellcheck = false; champ.autocomplete = 'off';
  champ.addEventListener('change', () => changer({ choixSymboles: champ.value }));
  champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); champ.blur(); } });
  symboles.append(champ);
  const fin = el('div');
  jeton('eviter', 'Éviter les caractères qui se ressemblent (l, I, 1, O, 0)', '', fin, 'check');
  const carac = el('div', 'gen-partie'), dicter = el('div', 'gen-partie');
  carac.append(longueur.d, options, symboles, fin);
  dicter.append(groupes.d, el('p', 'muted small', 'Des syllabes à lire à voix haute, avec une majuscule et un chiffre.'));

  if (avecResultat) bloc.append(sortie);
  bloc.append(barre, verdict, modes, carac, dicter);

  function afficher() {
    radios.forEach((i) => { i.checked = i.value === r.mode; });
    carac.hidden = r.mode !== 'caracteres';
    dicter.hidden = r.mode !== 'dicter';
    longueur.maj(r.longueur); groupes.maj(r.groupes);
    const types = ['minuscules', 'majuscules', 'chiffres', 'symboles'], actifs = types.filter((k) => r[k]);
    for (const k of [...types, 'eviter']) cases[k].checked = r[k];
    // Il faut au moins un type de caractère : le dernier coché ne se décoche pas.
    for (const k of types) cases[k].disabled = actifs.length === 1 && r[k];
    symboles.hidden = !r.symboles;
    champ.value = r.choixSymboles;
    const bits = bitsGen(r), [niveau, texte] = force(bits);
    barre.dataset.niveau = niveau;
    verdict.textContent = `${texte} (${bits} bits)`;
  }
  function nouveau() {
    valeur = generer(r);
    sortie.replaceChildren(...colorer(valeur));
    auMotDePasse?.(valeur);
    return valeur;
  }
  let garde = 0;
  function changer(patch) {
    r = reglagesGen({ ...r, ...patch });
    afficher();
    nouveau();
    clearTimeout(garde);
    garde = setTimeout(() => auReglage?.(r), 250);
  }
  afficher();
  return { element: bloc, nouveau, get valeur() { return valeur; } };
}
