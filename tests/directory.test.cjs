// node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const F = require('../tools/directory-filter.js');

const root = path.join(__dirname, '..');
const states = JSON.parse(fs.readFileSync(path.join(root, 'src/data/geopdf-sources.json'), 'utf8'));
const checked = JSON.parse(fs.readFileSync(path.join(root, 'src/data/link-check.json'), 'utf8'));

const urlsOf = (s) => [...s.forests.flatMap((f) => [f.url, f.maps, f.mvum]), s.blm && s.blm.url, ...s.agencies.map((a) => a.url)].filter(Boolean);

test('the filter: state names, postal codes and forest names', () => {
  const co = 'colorado co arapaho and roosevelt national forests & pawnee national grassland white river national forest';
  assert.ok(F.matches(co, 'Colorado'));
  assert.ok(F.matches(co, 'co'));
  assert.ok(F.matches(co, 'white river'));
  assert.ok(F.matches(co, 'PAWNEE'));
  assert.ok(F.matches(co, ''));
  assert.ok(!F.matches(co, 'idaho'));
  assert.ok(!F.matches('connecticut ct', 'co'), 'a two-letter code only matches a whole word');
  assert.ok(F.matches('ozark st francis national forest', 'Ozark-St. Francis'));
});

test('every state, DC and Puerto Rico, once each, in order', () => {
  assert.equal(states.length, 52);
  assert.equal(new Set(states.map((s) => s.slug)).size, 52);
  const names = states.map((s) => s.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
  for (const s of states) assert.match(s.slug, /^[a-z]+(-[a-z]+)*$/);
});

test('official sources only: federal or state government sites, over https', () => {
  const official = /^https:\/\/([a-z0-9-]+\.)*(usgs\.gov|fs\.usda\.gov|blm\.gov|nationalmap\.gov|state\.co\.us|idaho\.gov|wyo\.gov|myodfw\.com|state\.mn\.us|pa\.gov|wa\.gov)\//;
  for (const s of states) for (const u of urlsOf(s)) assert.match(u, official, `${s.name}: ${u}`);
});

test('every link was opened and returned HTTP 200 in the last link check', () => {
  assert.match(checked.checked, /^\d{4}-\d{2}-\d{2}$/);
  for (const s of states) for (const u of urlsOf(s)) assert.equal(checked.status[u], 200, `${s.name}: ${u}`);
});

test('states with federal land have their sources', () => {
  const by = Object.fromEntries(states.map((s) => [s.abbr, s]));
  for (const ab of ['CO', 'ID', 'MT', 'OR', 'WA', 'WY', 'UT', 'NV', 'NM', 'AZ', 'CA', 'AK']) {
    assert.ok(by[ab].forests.length > 0, `${ab} has national forests`);
    assert.ok(by[ab].blm, `${ab} has a BLM page`);
  }
  assert.equal(by.DE.forests.length, 0);
  assert.equal(by.DE.blm, null);
});
