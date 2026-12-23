// Générateur réglable : longueur, types de caractères, symboles choisis, version à dicter.
import assert from 'node:assert/strict';
import { bitsGen, generer, reglagesGen } from '../lib/vault.js';

for (let i = 0; i < 400; i++) {
  const l = 4 + (i % 61), p = generer({ longueur: l });
  assert.equal(p.length, l);
  for (const re of [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/]) assert.match(p, re);
  assert.doesNotMatch(p, /[lIO01|]/);
}
assert.match(generer({ minuscules: false, majuscules: false, symboles: false, longueur: 6 }), /^[2-9]{6}$/);
assert.match(generer({ symboles: false, longueur: 40 }), /^[a-zA-Z2-9]{40}$/);
assert.match(generer({ minuscules: false, majuscules: false, chiffres: false, choixSymboles: 'a#é #?' }), /^[#?]{20}$/);
assert.match(generer({ mode: 'dicter', groupes: 5 }), /^[A-Z][a-z]{3}(-[a-z]{4}){4}\d$/);
assert.equal(reglagesGen({ longueur: 9999 }).longueur, 64);
assert.equal(reglagesGen({ longueur: 'x' }).longueur, 20);
assert.ok(reglagesGen({ minuscules: false, majuscules: false, chiffres: false, symboles: false }).minuscules);
assert.ok(bitsGen({ longueur: 20 }) > 115);
// Tirage équilibré : sur 200 000 chiffres, chacun des 10 reste proche de 10 %.
const n = Array(10).fill(0);
for (let i = 0; i < 3125; i++) for (const c of generer({ minuscules: false, majuscules: false, symboles: false, eviter: false, longueur: 64 })) n[c]++;
for (const v of n) assert.ok(Math.abs(v / 200000 - .1) < .005, String(n));
console.log('générateur : tout est OK');
