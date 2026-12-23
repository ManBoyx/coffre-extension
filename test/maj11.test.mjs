// Nouveautés de la 1.1.0 : sites partagés, http, contrôle, générateur, copies automatiques.
import assert from 'node:assert/strict';
import { baseDomain, sameSite, safeToFill, audit, weakness, randomPassword, newEntry } from '../lib/vault.js';

const mem = { local: {}, session: {} };
const area = (n) => ({
  get: async (k) => { const o = {}; for (const x of k == null ? Object.keys(mem[n]) : [k].flat()) if (x in mem[n]) o[x] = structuredClone(mem[n][x]); return o; },
  set: async (v) => { Object.assign(mem[n], structuredClone(v)); },
  remove: async (k) => { for (const x of [k].flat()) delete mem[n][x]; },
});
globalThis.chrome = { storage: { local: area('local'), session: area('session') }, alarms: { create: async () => {}, clear: async () => {} } };
const S = await import('../lib/store.js');

assert.equal(sameSite('https://un.onlin.es', 'https://deux.onlin.es'), false);
assert.equal(sameSite('https://impots.gouv.fr', 'https://ants.gouv.fr'), false);
assert.equal(sameSite('https://www.impots.gouv.fr', 'https://cfspart.impots.gouv.fr'), true);
assert.equal(sameSite('https://accounts.google.com', 'https://mail.google.com'), true);
assert.equal(baseDomain('app.up.railway.app'), 'app.up.railway.app');

const e = (url, password, username = 'moi') => newEntry({ url, password, username });
assert.equal(safeToFill(e('https://a.fr', 'x'), 'http://a.fr/login'), false);
assert.equal(safeToFill(e('https://a.fr', 'x'), 'https://a.fr/login'), true);
assert.equal(safeToFill(e('http://192.168.1.2', 'x'), 'http://192.168.1.2/'), true);

for (let i = 0; i < 300; i++) assert.equal(weakness(randomPassword(20)), '');
for (const mauvais of ['azerty' + 123, '1'.repeat(11), 'abc']) assert.ok(weakness(mauvais));
assert.ok(weakness('dupont' + randomPassword(9), 'dupont@exemple.fr'));
const [x, y, z] = [randomPassword(16), randomPassword(16), randomPassword(16)];
const a = audit([e('https://a.fr', x), e('https://b.fr', x), e('https://c.fr', y), e('https://www.c.fr', y), e('http://d.fr', z)]);
assert.deepEqual([a.reused.length, a.reused[0].length, a.weak.length, a.plain.length, a.total], [1, 2, 0, 1, 3]);

const maitre = randomPassword(18);
await S.createVault(maitre);
await S.saveEntries([e('https://a.fr', 'un'), e('https://b.fr', 'deux')]);
let c = await S.listCopies();
assert.equal(c.length, 1);
mem.local.copies[0].ts -= 864e5; // comme si c'était hier
await S.saveEntries([e('https://a.fr', 'un')]);
c = await S.listCopies();
assert.equal(c.length, 2);
assert.equal((await S.readCopy(c[0])).length, 2);
assert.ok(!JSON.stringify(mem.local.copies).includes('deux'));
await S.changeMaster(maitre, randomPassword(18));
assert.equal((await S.listCopies()).length, 0);
assert.equal((await S.loadEntries()).length, 1);
console.log('1.1.0 : tout est OK');
