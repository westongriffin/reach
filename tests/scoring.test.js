'use strict';
// Toward compatibility score: conformance tests against docs/methodology-spec.md.
// Run from the project root:  node --test tests/
// No dependencies. Independent of the UI.
//
// Sources of truth: the spec. Item bank, construct table, LIKERT scale and the 7.1 answer
// profiles are parsed from the spec text itself, so the comparison with scoring.js is
// character for character and not a second hand transcription.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const S = require('../scoring.js');
const { ITEMS, CONSTRUCTS, scorePair, band, categoryWord } = S;

const TOL = 1e-9;
const EPS = 1e-9;
const SPEC_PATH = path.join(__dirname, '..', 'docs', 'methodology-spec.md');
const SPEC = fs.readFileSync(SPEC_PATH, 'utf8');

// ---------------------------------------------------------------------------
// Spec parsing
// ---------------------------------------------------------------------------
function section(startMarker, endMarker) {
  const a = SPEC.indexOf(startMarker);
  if (a < 0) throw new Error('spec marker not found: ' + startMarker);
  const b = SPEC.indexOf(endMarker, a + startMarker.length);
  if (b < 0) throw new Error('spec marker not found: ' + endMarker);
  return SPEC.slice(a, b);
}
const tableRows = text => text.split('\n')
  .filter(l => /^\|.*\|\s*$/.test(l) && !/^\|\s*-/.test(l))
  .map(l => l.trim().slice(1, -1).split('|').map(s => s.trim()));

// Section 2 construct table
const SPEC_CONSTRUCTS = tableRows(section('## 2. Constructs', '### 2.1'))
  .filter(r => r[0].startsWith('`'))
  .map(r => ({ id: r[0].replace(/`/g, ''), name: r[1], kind: r[2], weight: Number(r[3]), weight100: Math.round(Number(r[3]) * 100), items: Number(r[4]) }));

// Section 3.1 LIKERT
const SPEC_LIKERT = tableRows(section('### 3.1 Format', '### 3.2'))
  .filter(r => r[0] !== 'label')
  .map(r => ({ label: r[0], value: Number(r[1]) }));

// Section 3.3 item bank
const SPEC_ITEMS = (() => {
  const text = section('### 3.3 Item bank', '#### `ITEMS` order');
  const lines = text.split('\n');
  const out = [];
  let construct = null, cur = null;
  for (const line of lines) {
    const h = line.match(/^#### (\w+) \(/);
    if (h) { construct = h[1]; continue; }
    const m = line.match(/^\*\*(\w+)\*\* \((scenario|L), reverse: (true|false)\)\. "(.*)"$/);
    if (m) {
      cur = { id: m[1], construct, type: m[2] === 'L' ? 'rating' : 'scenario', reverse: m[3] === 'true', text: m[4], options: m[2] === 'L' ? SPEC_LIKERT : [] };
      out.push(cur);
      continue;
    }
    if (cur && cur.type === 'scenario' && /^\|/.test(line) && !/^\|\s*-/.test(line)) {
      const cells = line.trim().slice(1, -1).split('|').map(s => s.trim());
      if (cells[0] === 'label') continue;
      // labels never contain '|'; value is the last cell
      cur.options.push({ label: cells.slice(0, -1).join('|'), value: Number(cells[cells.length - 1]) });
    }
  }
  return out;
})();
const SPEC_ITEM_BY_ID = Object.fromEntries(SPEC_ITEMS.map(i => [i.id, i]));

// "ITEMS must list items in this order: ..."
const SPEC_ORDER = SPEC.match(/`ITEMS` must list items in this order: ([^.]+)\./)[1].split(',').map(s => s.trim());

// Section 7.1 answer profiles
const PROFILES = (() => {
  const rows = tableRows(section('### 7.1 Answer profiles', '### TV1'))
    .filter(r => r[0] !== 'item');
  const HIGH = {}, MID = {}, LOW = {};
  for (const r of rows) { HIGH[r[0]] = Number(r[3]); MID[r[0]] = Number(r[4]); LOW[r[0]] = Number(r[5]); }
  return { HIGH, MID, LOW, rows };
})();
const { HIGH, MID, LOW } = PROFILES;

const CIDS = SPEC_CONSTRUCTS.map(c => c.id);
const W100 = Object.fromEntries(SPEC_CONSTRUCTS.map(c => [c.id, c.weight100]));
const KIND = Object.fromEntries(SPEC_CONSTRUCTS.map(c => [c.id, c.kind]));
const itemsOf = cid => SPEC_ITEMS.filter(i => i.construct === cid);
const maxVal = item => Math.max(...item.options.map(o => o.value));
const zeroVal = item => (item.reverse ? maxVal(item) : 0);   // value whose item score is 0
const oneVal = item => (item.reverse ? 0 : maxVal(item));    // value whose item score is 1

const without = (obj, ...keys) => { const o = { ...obj }; for (const k of keys) delete o[k]; return o; };
const near = (actual, expected, msg) => {
  assert.equal(typeof actual, 'number', `${msg}: expected a number, got ${actual}`);
  assert.ok(Math.abs(actual - expected) <= TOL, `${msg}: expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`);
};
const BAND_LABEL = { exceptional: 'Exceptional', very_strong: 'Very strong', strong: 'Strong', good: 'Good', some: 'Some overlap', incomplete: 'Not enough answers yet' };
const BAND_ORDER = ['some', 'good', 'strong', 'very_strong', 'exceptional'];

// ---------------------------------------------------------------------------
// Seeded PRNG and generators
// ---------------------------------------------------------------------------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SEED = 20261130;
const N_PROP = 4000;
const JUNK = [7, -1, '2', '0', null, NaN, Infinity, -Infinity, 2.5, true, false, 5, [], {}, undefined, 0.5, 1e9, -0.0001];

function genAnswers(rnd, mode) {
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const a = {};
  for (const it of SPEC_ITEMS) {
    const r = rnd();
    if (mode === 'complete') { a[it.id] = pick(it.options).value; continue; }
    if (mode === 'sparse') { if (r < 0.35) a[it.id] = pick(it.options).value; continue; }
    // 'messy'
    if (r < 0.70) a[it.id] = pick(it.options).value;
    else if (r < 0.82) { /* missing */ }
    else if (r < 0.97) a[it.id] = pick(JUNK);
    else a[it.id] = it.type === 'scenario' ? 4 : 5; // just out of range
  }
  if (mode === 'messy' && rnd() < 0.3) { a.zz9 = 3; a['cs1 '] = 2; a.CS1 = 1; }
  return a;
}
function genPair(rnd) {
  const modes = ['complete', 'complete', 'messy', 'messy', 'sparse'];
  return [genAnswers(rnd, modes[Math.floor(rnd() * modes.length)]), genAnswers(rnd, modes[Math.floor(rnd() * modes.length)])];
}

// ---------------------------------------------------------------------------
// Reference model of S0-S10 built from the spec text.
//  - fp*: the spec pseudocode executed in IEEE doubles, iterating in spec ITEMS order
//  - exact*: the same rules in exact rational arithmetic (BigInt)
// ---------------------------------------------------------------------------
const specNormalize = x => (x === null || x === undefined || typeof x !== 'object' || Array.isArray(x)) ? {} : x;
const specValid = (item, ans) => Object.prototype.hasOwnProperty.call(ans, item.id)
  && typeof ans[item.id] === 'number' && Number.isFinite(ans[item.id]) && item.options.some(o => o.value === ans[item.id]);
const fpItemScore = (item, v) => { const s = v / maxVal(item); return item.reverse ? 1 - s : s; };
function fpLevel(ans, cid) {
  const xs = [];
  for (const id of SPEC_ORDER) { const it = SPEC_ITEM_BY_ID[id]; if (it.construct === cid && specValid(it, ans)) xs.push(fpItemScore(it, ans[id])); }
  if (xs.length < 2) return null;
  let s = 0; for (const x of xs) s += x; return s / xs.length;
}

// BigInt fractions
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const fr = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const fadd = (x, y) => fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const fsub = (x, y) => fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
const fmul = (x, y) => fr(x[0] * y[0], x[1] * y[1]);
const fdiv = (x, y) => fr(x[0] * y[1], x[1] * y[0]);
const fcmp = (x, y) => { const l = x[0] * y[1], r = y[0] * x[1]; return l < r ? -1 : l > r ? 1 : 0; };
const fabs = x => (x[0] < 0n ? [-x[0], x[1]] : x);
const fnum = x => Number(x[0]) / Number(x[1]);
const fmin = (x, y) => (fcmp(x, y) <= 0 ? x : y);
const fmax = (x, y) => (fcmp(x, y) >= 0 ? x : y);
const ONE = fr(1), HALF = fr(1, 2);

const exItemScore = (item, v) => { const s = fr(v, maxVal(item)); return item.reverse ? fsub(ONE, s) : s; };
function exLevel(ans, cid) {
  const xs = itemsOf(cid).filter(it => specValid(it, ans)).map(it => exItemScore(it, ans[it.id]));
  if (xs.length < 2) return null;
  return fdiv(xs.reduce(fadd, fr(0)), fr(xs.length));
}
function exConstruct(A, B, cid) {
  const kind = KIND[cid];
  if (kind === 'alignment') {
    const ds = itemsOf(cid).filter(it => specValid(it, A) && specValid(it, B))
      .map(it => fsub(ONE, fabs(fsub(exItemScore(it, A[it.id]), exItemScore(it, B[it.id])))));
    return ds.length < 2 ? null : fdiv(ds.reduce(fadd, fr(0)), fr(ds.length));
  }
  const a = exLevel(A, cid), b = exLevel(B, cid);
  if (a === null || b === null) return null;
  if (kind === 'similarity') return fsub(ONE, fabs(fsub(a, b)));
  return fadd(fmul(fr(3, 4), fmin(a, b)), fmul(fr(1, 4), fmax(a, b)));
}
function exScorePair(a, b) {
  const A = specNormalize(a), B = specNormalize(b);
  const constructs = {};
  for (const cid of CIDS) constructs[cid] = exConstruct(A, B, cid);
  let W = 0, num = fr(0);
  for (const cid of CIDS) if (constructs[cid] !== null) { W += W100[cid]; num = fadd(num, fmul(fr(W100[cid]), constructs[cid])); }
  let overall = W < 60 ? null : fdiv(num, fr(W));
  if (overall !== null && CIDS.some(c => constructs[c] !== null && fcmp(constructs[c], HALF) < 0)) overall = fmin(overall, fr(87, 100));
  return { constructs, overall, W100: W };
}
function exBandId(x) {
  if (x === null) return 'incomplete';
  const c = v => fcmp(x, fr(v, 100)) >= 0;
  if (c(88)) return 'exceptional'; if (c(75)) return 'very_strong'; if (c(62)) return 'strong'; if (c(48)) return 'good'; return 'some';
}

// ===========================================================================
// Section 3: item bank transcription (and I8)
// ===========================================================================
test('Spec parse sanity: the spec yields 30 items, 8 constructs, 5 LIKERT options, 30 profile rows', () => {
  assert.equal(SPEC_ITEMS.length, 30);
  assert.equal(SPEC_CONSTRUCTS.length, 8);
  assert.equal(SPEC_LIKERT.length, 5);
  assert.equal(PROFILES.rows.length, 30);
  assert.deepEqual(SPEC_ITEMS.map(i => i.id), SPEC_ORDER);
});

test('3.1: LIKERT matches the spec scale exactly, in ascending order', () => {
  assert.deepEqual(S.LIKERT.map(o => ({ label: o.label, value: o.value })), SPEC_LIKERT);
  assert.deepEqual(SPEC_LIKERT.map(o => o.value), [0, 1, 2, 3, 4]);
});

test('3.1: 30 items total, 19 rating and 11 scenario', () => {
  assert.equal(ITEMS.length, 30);
  assert.equal(ITEMS.filter(i => i.type === 'rating').length, 19);
  assert.equal(ITEMS.filter(i => i.type === 'scenario').length, 11);
});

test('3.3: ITEMS are listed in the spec order', () => {
  assert.deepEqual(ITEMS.map(i => i.id), SPEC_ORDER);
});

for (const spec of SPEC_ITEMS) {
  test(`3.3: item ${spec.id} matches the spec character for character (construct, type, reverse, text, options in display order)`, () => {
    const it = ITEMS.find(i => i.id === spec.id);
    assert.ok(it, `item ${spec.id} missing from ITEMS`);
    assert.equal(it.construct, spec.construct, 'construct');
    assert.equal(it.type, spec.type, 'type');
    assert.equal(it.reverse, spec.reverse, 'reverse flag');
    assert.equal(it.text, spec.text, 'text');
    assert.deepEqual(it.options.map(o => ({ label: o.label, value: o.value })), spec.options, 'options (labels, values, display order)');
    if (spec.type === 'rating') assert.deepEqual(it.options.map(o => o.value), [0, 1, 2, 3, 4]);
  });
}

test('3.1: scenario items have 4 options valued 0..3 and are never reverse-scored; rating items carry the full LIKERT array', () => {
  for (const it of ITEMS) {
    if (it.type === 'scenario') {
      assert.equal(it.options.length, 4, it.id);
      assert.deepEqual(it.options.map(o => o.value).sort(), [0, 1, 2, 3], it.id);
      assert.equal(it.reverse, false, it.id);
    } else {
      assert.equal(it.type, 'rating', it.id);
      assert.deepEqual(it.options.map(o => ({ label: o.label, value: o.value })), SPEC_LIKERT, it.id);
    }
  }
});

test('3.2: every skill construct has at least one reverse-keyed rating item', () => {
  for (const c of SPEC_CONSTRUCTS.filter(c => c.kind === 'skill')) {
    assert.ok(ITEMS.some(i => i.construct === c.id && i.type === 'rating' && i.reverse === true), c.id);
  }
});

test('3.2: similarity and alignment constructs carry 30% of the weight', () => {
  const w = SPEC_CONSTRUCTS.filter(c => c.kind !== 'skill').reduce((s, c) => s + c.weight100, 0);
  assert.equal(w, 30);
  const wc = CONSTRUCTS.filter(c => c.kind !== 'skill').reduce((s, c) => s + c.weight, 0);
  assert.ok(Math.abs(wc - 0.30) < EPS);
});

test('2: CONSTRUCTS match the Section 2 table (order, id, name, kind, weight, item count)', () => {
  assert.deepEqual(CONSTRUCTS.map(c => c.id), CIDS);
  for (const sc of SPEC_CONSTRUCTS) {
    const c = CONSTRUCTS.find(x => x.id === sc.id);
    assert.equal(c.name, sc.name, sc.id + ' name');
    assert.equal(c.kind, sc.kind, sc.id + ' kind');
    assert.equal(c.weight, sc.weight, sc.id + ' weight');
    assert.equal(ITEMS.filter(i => i.construct === sc.id).length, sc.items, sc.id + ' item count');
  }
});

test('5.2: steadiness is the only construct flagged private, and it is flagged with true', () => {
  const priv = CONSTRUCTS.filter(c => c.private);
  assert.deepEqual(priv.map(c => c.id), ['steadiness']);
  assert.equal(CONSTRUCTS.find(c => c.id === 'steadiness').private, true);
  for (const c of CONSTRUCTS) if (c.id !== 'steadiness') assert.ok(!('private' in c) || c.private === false, c.id);
});

test('I8: item bank shape (unique ids, known constructs, distinct integer values with min 0, >=3 items per construct, value sets, weights sum to 1)', () => {
  const ids = new Set();
  for (const it of ITEMS) {
    assert.ok(!ids.has(it.id), 'duplicate id ' + it.id); ids.add(it.id);
    assert.ok(CONSTRUCTS.some(c => c.id === it.construct), 'unknown construct ' + it.construct);
    const vals = it.options.map(o => o.value);
    assert.ok(vals.every(Number.isInteger), it.id + ' integer values');
    assert.equal(new Set(vals).size, vals.length, it.id + ' distinct values');
    assert.equal(Math.min(...vals), 0, it.id + ' min 0');
    const sorted = [...vals].sort((a, b) => a - b);
    assert.deepEqual(sorted, it.type === 'scenario' ? [0, 1, 2, 3] : [0, 1, 2, 3, 4], it.id + ' value set');
  }
  for (const c of CONSTRUCTS) assert.ok(ITEMS.filter(i => i.construct === c.id).length >= 3, c.id);
  const sum = CONSTRUCTS.reduce((s, c) => s + c.weight, 0);
  assert.ok(Math.abs(sum - 1) <= EPS, 'weights sum ' + sum);
});

test('7.1: answer profiles in the spec are consistent with the item bank (HIGH scores 1, LOW scores 0, MID values 2)', () => {
  for (const it of SPEC_ITEMS) {
    assert.equal(HIGH[it.id], oneVal(it), it.id + ' HIGH');
    assert.equal(LOW[it.id], zeroVal(it), it.id + ' LOW');
    assert.equal(MID[it.id], 2, it.id + ' MID');
  }
});

// ===========================================================================
// Section 7: test vectors
// ===========================================================================
function checkVector(r, expected) {
  assert.deepEqual(Object.keys(r.constructs), CIDS, 'construct keys/order');
  for (const cid of CIDS) {
    if (expected.constructs[cid] === null) assert.equal(r.constructs[cid], null, cid + ' should be null');
    else near(r.constructs[cid], expected.constructs[cid], cid);
  }
  if (expected.overall === null) assert.equal(r.overall, null, 'overall should be null');
  else near(r.overall, expected.overall, 'overall');
  assert.deepEqual(r.band, { id: expected.band, label: BAND_LABEL[expected.band] });
}
const allC = v => Object.fromEntries(CIDS.map(c => [c, v]));

test('TV1: identical HIGH pair scores 1 everywhere, Exceptional', () => {
  checkVector(scorePair(HIGH, HIGH), { constructs: allC(1), overall: 1, band: 'exceptional' });
});

test('TV2: HIGH vs LOW gives 0.175, Some overlap, and is symmetric', () => {
  const exp = { constructs: { conflict_style: 0, startup: 0.25, repair: 0.25, turning_toward: 0.25, influence: 0.25, steadiness: 0.25, meta_emotion: 0, shared_meaning: 0 }, overall: 0.175, band: 'some' };
  checkVector(scorePair(HIGH, LOW), exp);
  checkVector(scorePair(LOW, HIGH), exp);
  assert.deepEqual(scorePair(HIGH, LOW), scorePair(LOW, HIGH));
});

const TV3 = { constructs: { conflict_style: 1, startup: 13 / 24, repair: 7 / 12, turning_toward: 13 / 24, influence: 5 / 9, steadiness: 1 / 2, meta_emotion: 1, shared_meaning: 1 }, overall: 49 / 72, band: 'strong' };
test('TV3: identical MID pair gives 49/72, Strong, with no cap at exactly 0.5', () => {
  const r = scorePair(MID, MID);
  checkVector(r, TV3);
  assert.equal(r.constructs.steadiness, 0.5, 'steadiness exactly 0.5');
});

const TV4 = { constructs: { conflict_style: 7 / 12, startup: 21 / 32, repair: 11 / 16, turning_toward: 21 / 32, influence: 2 / 3, steadiness: 5 / 8, meta_emotion: 5 / 9, shared_meaning: 5 / 8 }, overall: 461 / 720, band: 'strong' };
test('TV4: HIGH with MID gives 461/720, Strong, symmetric, and below TV3', () => {
  checkVector(scorePair(HIGH, MID), TV4);
  checkVector(scorePair(MID, HIGH), TV4);
  assert.deepEqual(scorePair(HIGH, MID), scorePair(MID, HIGH));
  assert.ok(scorePair(HIGH, MID).overall < scorePair(MID, MID).overall);
});

test('TV5: opposite conflict styles, strong elsewhere, is capped at 0.87, Very strong', () => {
  const A = { ...HIGH, cs1: 0, cs2: 0, cs3: 4, cs4: 0 };
  const exp = { constructs: { ...allC(1), conflict_style: 0 }, overall: 0.87, band: 'very_strong' };
  checkVector(scorePair(A, HIGH), exp);
  checkVector(scorePair(HIGH, A), exp);
});

test('TV6: missing, invalid and unknown answers give 419/648, Strong, conflict_style null', () => {
  const A = { ...without(HIGH, 'cs1', 'cs2', 'cs3'), st1: 7, st2: '0', zz9: 3 };
  const exp = { constructs: { ...TV4.constructs, conflict_style: null, startup: 21 / 32 }, overall: 419 / 648, band: 'strong' };
  checkVector(scorePair(A, MID), exp);
  checkVector(scorePair(MID, A), exp);
});

for (const [tag, A] of [['a', {}], ['b', null], ['c', []], ['d', 'hello']]) {
  test(`TV7(${tag}): A = ${JSON.stringify(A)} with B = HIGH gives all null, incomplete, both argument orders`, () => {
    const exp = { constructs: allC(null), overall: null, band: 'incomplete' };
    checkVector(scorePair(A, HIGH), exp);
    checkVector(scorePair(HIGH, A), exp);
  });
}
test('TV7: scorePair(undefined, undefined) and scorePair() give all null, incomplete', () => {
  const exp = { constructs: allC(null), overall: null, band: 'incomplete' };
  checkVector(scorePair(undefined, undefined), exp);
  checkVector(scorePair(), exp);
});

test('TV8: alignment needs both people on the same items; shared_meaning null, overall 1, Exceptional', () => {
  const A = without(HIGH, 'sm1', 'sm2', 'sm3');
  const exp = { constructs: { ...allC(1), shared_meaning: null }, overall: 1, band: 'exceptional' };
  checkVector(scorePair(A, HIGH), exp);
  checkVector(scorePair(HIGH, A), exp);
});

test('TV9: only three skill constructs answered gives W = 0.45, overall null, constructs still returned', () => {
  const A = {};
  for (const id of ['st1', 'st2', 'st3', 'st4', 'rp1', 'rp2', 'rp3', 'rp4', 'tt1', 'tt2', 'tt3', 'tt4']) A[id] = HIGH[id];
  const exp = { constructs: { ...allC(null), startup: 1, repair: 1, turning_toward: 1 }, overall: null, band: 'incomplete' };
  checkVector(scorePair(A, HIGH), exp);
  checkVector(scorePair(HIGH, A), exp);
});

const TV10 = [[1, 'exceptional'], [0.88, 'exceptional'], [0.8799, 'very_strong'], [0.87, 'very_strong'], [0.75, 'very_strong'], [0.7499, 'strong'], [0.62, 'strong'], [0.6199, 'good'], [0.48, 'good'], [0.4799, 'some'], [0, 'some'], [1.5, 'exceptional'], [-0.2, 'some'], [null, 'incomplete'], [undefined, 'incomplete'], [NaN, 'incomplete'], [Infinity, 'incomplete'], ['0.9', 'incomplete']];
for (const [x, id] of TV10) {
  test(`TV10: band(${typeof x === 'string' ? JSON.stringify(x) : String(x)}) is ${id}`, () => {
    assert.deepEqual(band(x), { id, label: BAND_LABEL[id] });
  });
}

test('TV11: reverse scoring on sd1 gives steadiness 7/16 and overall 1933/2880, Strong', () => {
  const A = { ...MID, sd1: 0 }, B = { ...MID, sd1: 4 };
  const exp = { constructs: { ...TV3.constructs, steadiness: 7 / 16 }, overall: 1933 / 2880, band: 'strong' };
  checkVector(scorePair(A, B), exp);
  checkVector(scorePair(B, A), exp);
});

// ===========================================================================
// Section 4: scoring rules S0-S10
// ===========================================================================
test('S0: null, undefined, arrays and non-objects normalize to {} (all constructs null)', () => {
  const inputs = [null, undefined, [], [3, 4, 0], SPEC_ORDER.map(id => HIGH[id]), 'hello', '', 0, 42, NaN, true, false, Symbol('x'), 10n, () => HIGH];
  for (const x of inputs) {
    const r = scorePair(x, HIGH);
    for (const cid of CIDS) assert.equal(r.constructs[cid], null, `${String(x)} ${cid}`);
    assert.equal(r.overall, null);
    assert.equal(r.band.id, 'incomplete');
  }
});

test('S0: only own properties are read (inherited answers are ignored)', () => {
  const inherited = Object.create(HIGH);
  const r = scorePair(inherited, HIGH);
  assert.deepEqual(r.constructs, allC(null));
  assert.equal(r.overall, null);
});

test('S0 edge: a null-prototype object and an array-like object are read like plain objects', () => {
  const np = Object.assign(Object.create(null), HIGH);
  assert.deepEqual(scorePair(np, HIGH), scorePair(HIGH, HIGH));
  const arrayLike = { ...HIGH, length: 30, 0: 3 };
  assert.deepEqual(scorePair(arrayLike, HIGH), scorePair(HIGH, HIGH));
});

test('S0: keys that are not item ids are ignored', () => {
  const noisy = { ...MID, zz9: 3, CS1: 0, 'cs1 ': 0, cs: 1, constructor: 1, toString: 'x', __proto__x: 2, sm5: 0 };
  assert.deepEqual(scorePair(noisy, HIGH), scorePair(MID, HIGH));
});

test('S1: valid answers are finite numbers that equal one of the item option values', () => {
  // every option value of every item is accepted (changes the result vs missing)
  for (const it of SPEC_ITEMS) {
    for (const o of it.options) {
      const others = itemsOf(it.construct).filter(j => j.id !== it.id);
      const A = { [it.id]: o.value, [others[0].id]: zeroVal(others[0]) };
      const r = scorePair(A, A);
      assert.notEqual(r.constructs[it.construct], null, `${it.id}=${o.value} should be valid`);
    }
  }
});

test('S1: invalid values (strings, out of range, non-integers, non-finite, objects) are treated exactly like missing', () => {
  const bad = ['2', '0', '', 2.5, -1, 5, 1e9, NaN, Infinity, -Infinity, null, undefined, true, false, [], [2], {}, new Number(2), 2n, Symbol('2')];
  for (const it of SPEC_ITEMS) {
    const missing = scorePair(without(MID, it.id), HIGH);
    for (const v of bad) {
      const r = scorePair({ ...MID, [it.id]: v }, HIGH);
      assert.deepEqual(r, missing, `${it.id}=${String(v)}`);
    }
    if (it.type === 'scenario') {
      assert.deepEqual(scorePair({ ...MID, [it.id]: 4 }, HIGH), missing, `${it.id}=4 is not a scenario option`);
    }
  }
});

test('S1 edge: -0 equals the option value 0 under === and is scored as 0', () => {
  assert.deepEqual(scorePair({ ...MID, cs1: -0, sd1: -0 }, HIGH), scorePair({ ...MID, cs1: 0, sd1: 0 }, HIGH));
});

// Recover an item score through the public API: one target item plus one anchor item scoring 0.
function itemScoreViaApi(it, v) {
  const anchor = itemsOf(it.construct).find(j => j.id !== it.id);
  const A = { [it.id]: v, [anchor.id]: zeroVal(anchor) };
  const Z = { [it.id]: zeroVal(it), [anchor.id]: zeroVal(anchor) };
  const kind = KIND[it.construct];
  if (kind === 'skill') return 2 * scorePair(A, A).constructs[it.construct];     // level = (s + 0) / 2
  return 2 * (1 - scorePair(A, Z).constructs[it.construct]);                     // 1 - s/2
}
test('S2: every item and every option value scores v/max, reversed as 1 - v/max', () => {
  for (const it of SPEC_ITEMS) {
    for (const o of it.options) {
      let expected = o.value / maxVal(it);
      if (it.reverse) expected = 1 - expected;
      near(itemScoreViaApi(it, o.value), expected, `${it.id}=${o.value}`);
    }
  }
});

test('S2 edge: reverse item extremes (0 scores 1, 4 scores 0); scenario max is 3, rating max is 4', () => {
  near(itemScoreViaApi(SPEC_ITEM_BY_ID.sd1, 0), 1, 'sd1=0');
  near(itemScoreViaApi(SPEC_ITEM_BY_ID.sd1, 4), 0, 'sd1=4');
  near(itemScoreViaApi(SPEC_ITEM_BY_ID.st1, 3), 1, 'st1=3');
  near(itemScoreViaApi(SPEC_ITEM_BY_ID.st1, 2), 2 / 3, 'st1=2');
  near(itemScoreViaApi(SPEC_ITEM_BY_ID.st3, 2), 1 / 2, 'st3=2');
});

test('S3: person level is the mean of valid item scores (MID levels from 7.1)', () => {
  const r = scorePair(MID, MID); // for skill constructs with A = B, pair score = level
  near(r.constructs.startup, 13 / 24, 'startup');
  near(r.constructs.repair, 7 / 12, 'repair');
  near(r.constructs.turning_toward, 13 / 24, 'turning_toward');
  near(r.constructs.influence, 5 / 9, 'influence');
  near(r.constructs.steadiness, 1 / 2, 'steadiness');
  // similarity levels via distance from LOW (level 0): 1 - |a - 0| = 1 - a
  near(1 - scorePair(MID, LOW).constructs.conflict_style, 7 / 12, 'conflict_style level');
  near(scorePair(MID, LOW).constructs.meta_emotion, 1 - 5 / 9, 'meta_emotion');
});

test('S3 edge: one valid answer gives null; two valid answers are enough', () => {
  const one = { st3: 4 }, two = { st3: 4, st4: 2 };
  assert.equal(scorePair(one, one).constructs.startup, null);
  near(scorePair(two, two).constructs.startup, (1 + 0.5) / 2, 'two answers');
  // invalid answers do not count toward MIN_ITEMS
  const oneValid = { st1: 7, st2: '1', st3: 4, st4: 9 };
  assert.equal(scorePair(oneValid, oneValid).constructs.startup, null);
});

test('S4: similarity is 1 - |a - b| on person levels', () => {
  near(scorePair(HIGH, MID).constructs.conflict_style, 1 - (1 - 7 / 12), 'conflict_style');
  near(scorePair(HIGH, LOW).constructs.conflict_style, 0, 'ends');
  near(scorePair(MID, LOW).constructs.meta_emotion, 1 - 5 / 9, 'meta_emotion');
});

test('S4 edge: null when either person has fewer than 2 valid items; equal levels from different answers give ~1', () => {
  assert.equal(scorePair({ ...HIGH, cs1: undefined, cs2: 'x', cs3: null }, HIGH).constructs.conflict_style, null);
  assert.equal(scorePair(HIGH, { me1: 3 }).constructs.meta_emotion, null);
  // levels 0.5 and 0.5 via different items
  const A = { me2: 4, me3: 4 }; // 1, 0 -> 0.5
  const B = { me2: 2, me3: 2 }; // 0.5, 0.5 -> 0.5
  near(scorePair(A, B).constructs.meta_emotion, 1, 'equal levels');
});

test('S5: alignment is item-by-item closeness, not closeness of averaged positions', () => {
  near(scorePair(HIGH, MID).constructs.shared_meaning, 5 / 8, 'TV4');
  // Both people average 0.5 on sm1/sm2 but disagree completely item by item.
  const A = { sm1: 3, sm2: 0 }, B = { sm1: 0, sm2: 3 };
  assert.equal(scorePair(A, B).constructs.shared_meaning, 0);
});

test('S5 edge: items must be valid for both people; two answers each on disjoint items gives null', () => {
  const A = { sm1: 3, sm2: 3 }, B = { sm3: 4, sm4: 3 };
  assert.equal(scorePair(A, B).constructs.shared_meaning, null);
  const C = { sm1: 3, sm2: 3, sm3: 4 }, D = { sm2: 0, sm3: 4, sm4: 'x' };
  near(scorePair(C, D).constructs.shared_meaning, (0 + 1) / 2, 'only sm2 and sm3 shared');
});

test('S6: skill pair score is 0.75 * lower + 0.25 * higher level', () => {
  near(scorePair(HIGH, LOW).constructs.startup, 0.25, 'levels 1 and 0');
  near(scorePair(HIGH, MID).constructs.influence, 0.75 * 5 / 9 + 0.25, 'influence');
  near(scorePair(MID, HIGH).constructs.repair, 0.75 * 7 / 12 + 0.25, 'repair, reversed args');
});

test('S6 edge: equal levels give that level; one side null gives null', () => {
  near(scorePair(MID, MID).constructs.influence, 5 / 9, 'equal');
  assert.equal(scorePair({ ai1: 3 }, HIGH).constructs.influence, null);
  assert.equal(scorePair(LOW, {}).constructs.steadiness, null);
});

test('S7: overall is the weighted mean over available constructs, renormalized', () => {
  // TV6 is the direct case; here: only conflict_style (1), startup, repair, turning_toward, meta_emotion
  const keep = ['cs1', 'cs2', 'cs3', 'cs4', 'st1', 'st2', 'st3', 'st4', 'rp1', 'rp2', 'rp3', 'rp4', 'tt1', 'tt2', 'tt3', 'tt4', 'me1', 'me2', 'me3'];
  const A = Object.fromEntries(keep.map(k => [k, HIGH[k]]));
  const B = Object.fromEntries(keep.map(k => [k, MID[k]]));
  const r = scorePair(A, B);
  const exp = (0.10 * 7 / 12 + 0.15 * 21 / 32 + 0.15 * 11 / 16 + 0.15 * 21 / 32 + 0.05 * 5 / 9) / 0.60;
  near(r.overall, exp, 'renormalized over W = 0.60');
});

test('S7 edge: W exactly 0.60 (several weight combinations) produces an overall; W = 0.55 does not', () => {
  const pick = (...cids) => Object.fromEntries(SPEC_ITEMS.filter(i => cids.includes(i.construct)).map(i => [i.id, HIGH[i.id]]));
  const combos60 = [
    ['startup', 'repair', 'turning_toward', 'steadiness'],
    ['conflict_style', 'startup', 'repair', 'turning_toward', 'meta_emotion'],
    ['conflict_style', 'influence', 'startup', 'repair', 'shared_meaning'],
    ['influence', 'meta_emotion', 'shared_meaning', 'steadiness', 'startup'],          // 0.60
    ['influence', 'meta_emotion', 'shared_meaning', 'steadiness', 'conflict_style'],   // 0.55
  ];
  for (const cids of combos60) {
    const w = cids.reduce((s, c) => s + W100[c], 0);
    const A = pick(...cids);
    const r = scorePair(A, A);
    if (w >= 60) { assert.notEqual(r.overall, null, cids.join('+') + ' W=' + w); near(r.overall, 1, cids.join('+')); }
    else assert.equal(r.overall, null, cids.join('+') + ' W=' + w);
  }
  const A55 = pick('startup', 'repair', 'turning_toward', 'influence'); // 0.55
  assert.equal(scorePair(A55, A55).overall, null);
});

test('S8: cap applies when a construct is below 0.5 and the overall exceeds 0.87', () => {
  // TV5 is the direct case. Here: steadiness pair just under 0.5, everything else 1.
  const A = { ...HIGH, sd1: 2, sd2: 2, sd3: 2, sd4: 2 };  // level 0.5
  const B = { ...HIGH, sd1: 3, sd2: 2, sd3: 2, sd4: 2 };  // level 0.4375
  const r = scorePair(A, B);
  assert.ok(r.constructs.steadiness < 0.5);
  assert.equal(r.overall, 0.87);
  assert.equal(r.band.id, 'very_strong');
});

test('S8 edge: a construct of exactly 0.5 does not trigger the cap (overall 0.925, Exceptional)', () => {
  const A = { ...HIGH, sd1: 2, sd2: 2, sd3: 2, sd4: 2 };
  const r = scorePair(A, A);
  assert.equal(r.constructs.steadiness, 0.5);
  near(r.overall, 0.925, 'overall');
  assert.equal(r.band.id, 'exceptional');
});

test('S8 edge: cap has no effect when the overall is already at or below 0.87 (TV2, TV11)', () => {
  near(scorePair(HIGH, LOW).overall, 0.175, 'TV2');
  near(scorePair({ ...MID, sd1: 0 }, { ...MID, sd1: 4 }).overall, 1933 / 2880, 'TV11');
});

// Regression: both repair levels are exactly 1/2 (A: rp3=0 -> 0, rp4=3 -> 1; B: rp1=2/3, rp3=1/2, rp4=1/3),
// but B's level and the pair score compute as 0.49999999999999994. Everything else is HIGH.
const REPAIR_HALF_A = { ...without(HIGH, 'rp1', 'rp2'), rp3: 0, rp4: 3 };
const REPAIR_HALF_B = { ...without(HIGH, 'rp2'), rp1: 2, rp3: 2, rp4: 1 };

test('S8/S11 regression: repair levels exactly 1/2 computing as 0.49999999999999994 give no cap, Exceptional, repair "Solid"', () => {
  for (const [A, B] of [[REPAIR_HALF_A, REPAIR_HALF_B], [REPAIR_HALF_B, REPAIR_HALF_A]]) {
    const r = scorePair(A, B);
    assert.ok(r.constructs.repair < 0.5, 'precondition: repair computes just below 0.5 (' + r.constructs.repair + ')');
    near(r.constructs.repair, 0.5, 'repair');
    for (const c of CIDS) if (c !== 'repair') near(r.constructs[c], 1, c);
    near(r.overall, 0.925, 'overall (no cap)');
    assert.ok(r.overall > 0.87, 'overall not capped');
    assert.deepEqual(r.band, { id: 'exceptional', label: 'Exceptional' });
    assert.deepEqual(categoryWord(r.constructs.repair), { id: 'solid', label: 'Solid' });
  }
});

test('S8 edge: conflict_style levels 7/36 and 25/36 (exactly 1/2 apart, computes 0.4999999999999999) give no cap', () => {
  const C = { ...without(HIGH, 'cs1'), cs2: 0, cs3: 3, cs4: 1 };
  const D = { ...without(HIGH, 'cs1'), cs2: 3, cs3: 0, cs4: 1 };
  const r = scorePair(C, D);
  assert.ok(r.constructs.conflict_style < 0.5, 'precondition');
  near(r.overall, 0.95, 'overall');
  assert.equal(r.band.id, 'exceptional');
  assert.equal(categoryWord(r.constructs.conflict_style).id, 'solid');
});

test('S9: band cut-points at, just below (beyond EPS) and just above each boundary', () => {
  const cuts = [[0.88, 'very_strong', 'exceptional'], [0.75, 'strong', 'very_strong'], [0.62, 'good', 'strong'], [0.48, 'some', 'good']];
  for (const [c, below, at] of cuts) {
    assert.equal(band(c).id, at, `at ${c}`);
    assert.equal(band(c + 1e-6).id, at, `above ${c}`);
    assert.equal(band(c - 1e-4).id, below, `below ${c} by 1e-4`);
    assert.equal(band(c - 2e-9).id, below, `below ${c} by 2e-9 (beyond EPS)`);
  }
});

test('S9 edge: EPS absorbs floating-point error at cut-points, clamping, and non-number inputs', () => {
  assert.equal(band(0.88 - 1e-10).id, 'exceptional');
  assert.equal(band(0.62 - 5e-10).id, 'strong');
  assert.equal(band(0.1 + 0.2 + 0.18).id, 'good');       // 0.48000000000000004
  assert.equal(band(0.75 - Number.EPSILON).id, 'very_strong');
  assert.equal(band(-0).id, 'some');
  assert.equal(band(1e300).id, 'exceptional');
  assert.equal(band(-1e300).id, 'some');
  assert.equal(band(Number.MAX_VALUE).id, 'exceptional');
  for (const x of [-Infinity, '0.9', '', true, false, {}, [], [0.9], new Number(0.9), 1n, Symbol('x'), () => 0.9]) {
    assert.deepEqual(band(x), { id: 'incomplete', label: 'Not enough answers yet' }, String(typeof x));
  }
  assert.deepEqual(band(), { id: 'incomplete', label: 'Not enough answers yet' });
});

test('S10: scorePair returns {constructs, overall, band} with every construct id present, numbers or null', () => {
  for (const [A, B] of [[HIGH, LOW], [MID, {}], [null, null], [{ st1: 3 }, 'x']]) {
    const r = scorePair(A, B);
    assert.deepEqual(Object.keys(r).sort(), ['band', 'constructs', 'overall']);
    assert.deepEqual(Object.keys(r.constructs), CIDS);
    for (const cid of CIDS) assert.ok(r.constructs[cid] === null || typeof r.constructs[cid] === 'number', cid);
    assert.ok(r.overall === null || typeof r.overall === 'number');
    assert.deepEqual(r.band, band(r.overall));
  }
});

test('S10 edge: scorePair does not mutate its inputs', () => {
  const A = { ...MID, zz9: 3 }, B = { ...HIGH };
  const a0 = JSON.stringify(A), b0 = JSON.stringify(B);
  scorePair(A, B);
  assert.equal(JSON.stringify(A), a0);
  assert.equal(JSON.stringify(B), b0);
});

test('S0-S10: matches an exact-rational reference model of the spec on random answer sets (seeded)', () => {
  const rnd = mulberry32(SEED);
  let compared = 0;
  for (let n = 0; n < N_PROP; n++) {
    const [A, B] = genPair(rnd);
    const r = scorePair(A, B), e = exScorePair(A, B);
    for (const cid of CIDS) {
      if (e.constructs[cid] === null) assert.equal(r.constructs[cid], null, `case ${n} ${cid}`);
      else near(r.constructs[cid], fnum(e.constructs[cid]), `case ${n} ${cid}`);
    }
    assert.equal(r.overall === null, e.overall === null, `case ${n} overall nullness`);
    // Exact cap test (< 1/2) is what S8's "s + EPS < CAP_FLOOR" is meant to reproduce in floating point.
    if (e.overall !== null) {
      near(r.overall, fnum(e.overall), `case ${n} overall`);
      const x = fnum(e.overall);
      if ([0.48, 0.62, 0.75, 0.88].every(c => Math.abs(x - c) > 1e-9)) assert.equal(r.band.id, exBandId(e.overall), `case ${n} band`);
    }
    compared++;
  }
  assert.equal(compared, N_PROP);
});

// ===========================================================================
// Section 5: display
// ===========================================================================
test('5.1: band table ranges map to the five labels in order', () => {
  assert.deepEqual(S.BANDS.map(b => b.id), BAND_ORDER);
  assert.deepEqual(S.BANDS.map(b => b.label), BAND_ORDER.map(id => BAND_LABEL[id]));
  const samples = [[0.3, 'some'], [0.5, 'good'], [0.7, 'strong'], [0.8, 'very_strong'], [0.95, 'exceptional']];
  for (const [x, id] of samples) assert.deepEqual(band(x), { id, label: BAND_LABEL[id] });
});

test('5.1: no number reaches what users see (band and category outputs are only id + word label, no digits or %)', () => {
  const rnd = mulberry32(SEED + 1);
  const check = (o, where) => {
    assert.deepEqual(Object.keys(o).sort(), ['id', 'label'], where);
    for (const v of Object.values(o)) {
      assert.equal(typeof v, 'string', where);
      assert.ok(!/[0-9%]/.test(v), `${where}: "${v}" contains a digit or %`);
    }
  };
  for (let n = 0; n < 1000; n++) {
    const [A, B] = genPair(rnd);
    const r = scorePair(A, B);
    check(r.band, 'band');
    for (const cid of CIDS) check(categoryWord(r.constructs[cid]), 'categoryWord ' + cid);
  }
  for (const x of [null, NaN, -1, 0, 0.5, 1, 2]) { check(band(x), 'band ' + x); check(categoryWord(x), 'category ' + x); }
  for (const c of CONSTRUCTS) assert.ok(!/[0-9%]/.test(c.name), c.name);
});

const WORD = { not_enough: 'Not enough answers', shared_strength: 'A shared strength', solid: 'Solid', worth_talking: 'Worth talking about' };
test('S11/5.2: categoryWord thresholds with EPS at both cut-points (0.75 and CAP_FLOOR 0.50)', () => {
  const cases = [[1, 'shared_strength'], [0.75, 'shared_strength'], [0.75 - 1e-10, 'shared_strength'], [0.75 - 2e-9, 'solid'], [0.7499, 'solid'],
    [0.6, 'solid'], [0.5, 'solid'], [0.5 + 1e-12, 'solid'], [0.5 - 1e-10, 'solid'], [0.49999999999999994, 'solid'], [0.5 - 2e-9, 'worth_talking'],
    [0.4999, 'worth_talking'], [0.25, 'worth_talking'], [0, 'worth_talking'], [null, 'not_enough']];
  for (const [x, id] of cases) assert.deepEqual(categoryWord(x), { id, label: WORD[id] }, `categoryWord(${x})`);
});

test('S11 edge: categoryWord never throws and treats non-finite or non-number input like null', () => {
  for (const x of [undefined, NaN, Infinity, -Infinity, '0.8', '', {}, [], [0.8], true, 1n, Symbol('s'), new Number(0.8)]) {
    assert.deepEqual(categoryWord(x), { id: 'not_enough', label: 'Not enough answers' }, String(typeof x));
  }
  assert.deepEqual(categoryWord(), { id: 'not_enough', label: 'Not enough answers' });
});

test('S11 edge: categoryWord is display only; scorePair output does not change and has no word fields', () => {
  const r = scorePair(HIGH, MID);
  assert.deepEqual(Object.keys(r).sort(), ['band', 'constructs', 'overall']);
});

test('5.2/I9: a construct triggers the S8 cap if and only if its category word is "Worth talking about" (random pairs)', () => {
  let capped = 0, notCapped = 0;
  forPairs(95, (A, B, i) => {
    const r = scorePair(A, B);
    // Uncapped overall, recomputed in S7 order to match floating point exactly.
    let W = 0, num = 0;
    for (const c of CONSTRUCTS) if (r.constructs[c.id] !== null) { W += c.weight; num += c.weight * r.constructs[c.id]; }
    if (W < 0.6 - EPS) { assert.equal(r.overall, null); return; }
    const x = num / W;
    const anyTalk = CIDS.some(c => r.constructs[c] !== null && categoryWord(r.constructs[c]).id === 'worth_talking');
    for (const c of CIDS) {
      const s = r.constructs[c];
      if (s !== null) assert.equal(categoryWord(s).id === 'worth_talking', s + EPS < 0.5, `case ${i} ${c}=${s}`);
    }
    if (anyTalk) { assert.equal(r.overall, Math.min(x, 0.87), `case ${i} capped`); capped++; }
    else { assert.equal(r.overall, x, `case ${i} not capped`); notCapped++; }
  });
  assert.ok(capped > 100 && notCapped > 10, `both branches exercised: capped ${capped}, not capped ${notCapped}`);
});

// ===========================================================================
// Section 6: invariants (property tests, fixed seed)
// ===========================================================================
function forPairs(seedOffset, fn, n = N_PROP) {
  const rnd = mulberry32(SEED + seedOffset);
  for (let i = 0; i < n; i++) { const [A, B] = genPair(rnd); fn(A, B, i, rnd); }
}
const sameBits = (x, y) => Object.is(x, y);

test('I1: scorePair(A, B) deep-equals scorePair(B, A), bitwise for numbers', () => {
  forPairs(10, (A, B, i) => {
    const r1 = scorePair(A, B), r2 = scorePair(B, A);
    assert.deepStrictEqual(r1, r2, `case ${i}`);
    for (const cid of CIDS) assert.ok(sameBits(r1.constructs[cid], r2.constructs[cid]), `case ${i} ${cid}`);
    assert.ok(sameBits(r1.overall, r2.overall), `case ${i} overall`);
  });
  for (const [A, B] of [[HIGH, LOW], [HIGH, MID], [null, HIGH], ['x', []], [{}, MID]]) assert.deepStrictEqual(scorePair(A, B), scorePair(B, A));
});

test('I2: every non-null construct score and overall is in [0, 1]', () => {
  forPairs(20, (A, B, i) => {
    const r = scorePair(A, B);
    for (const cid of CIDS) { const v = r.constructs[cid]; if (v !== null) assert.ok(v >= 0 && v <= 1 && !Object.is(v, -0), `case ${i} ${cid}=${v}`); }
    if (r.overall !== null) assert.ok(r.overall >= 0 && r.overall <= 1, `case ${i} overall=${r.overall}`);
  });
});

test('I3: scorePair, band and categoryWord never throw for JSON-like input', () => {
  const big = {}; for (let k = 0; k < 10000; k++) big['k' + k] = k;
  const withMethodKeys = JSON.parse(JSON.stringify({ ...MID })); withMethodKeys.hasOwnProperty = 1; withMethodKeys.valueOf = 'x'; withMethodKeys.toString = null;
  const nullProto = Object.assign(Object.create(null), MID, { zz: [1, { a: 2 }] });
  const json = [null, undefined, true, false, '', 'hello', '2', 0, -0, -1, 42, 2.5, NaN, Infinity, -Infinity, 7n, Symbol('s'),
    [], [1, 2, 3], new Array(30).fill(2), [HIGH, MID], [[[]]], {}, big, withMethodKeys, nullProto, Object.freeze({ ...MID }),
    { cs1: {} }, { cs1: [] }, { cs1: [3] }, { cs1: Symbol('v') }, { cs1: 10n }, { cs1: -0 }, { cs1: null }, { cs1: { value: 3 } },
    { length: 30 }, { constructor: 1, __defineGetter__: 2 }, JSON.parse('{"__proto__": {"cs1": 3}, "cs2": 4}'), { ...HIGH, nested: { deep: [null, NaN] } }];
  // plus seeded random JSON-like garbage
  const rnd = mulberry32(SEED + 30);
  const junk = d => { const r = rnd();
    if (d > 2 || r < 0.5) return [null, undefined, true, 1, -0, NaN, Infinity, 'x', 3n, 2, 4][Math.floor(rnd() * 11)];
    if (r < 0.75) return [junk(d + 1), junk(d + 1)];
    const o = {}; for (const id of ['cs1', 'st2', 'sd4', 'sm1', 'zz']) if (rnd() < 0.6) o[id] = junk(d + 1); return o; };
  for (let k = 0; k < 300; k++) json.push(junk(0));
  for (const a of json) for (const b of json.slice(0, 45)) assert.doesNotThrow(() => scorePair(a, b));
  for (const x of json) { assert.doesNotThrow(() => band(x)); assert.doesNotThrow(() => categoryWord(x)); }
  assert.doesNotThrow(() => scorePair());
  assert.doesNotThrow(() => band());
  assert.doesNotThrow(() => categoryWord());
  // a data property named hasOwnProperty must not affect scoring (S0 uses Object.prototype.hasOwnProperty.call)
  assert.deepEqual(scorePair(withMethodKeys, HIGH), scorePair(MID, HIGH));
});

test('I4: identical complete answers give exactly 1 on every similarity and alignment construct', () => {
  const rnd = mulberry32(SEED + 40);
  for (let i = 0; i < N_PROP; i++) {
    const A = genAnswers(rnd, 'complete');
    const r = scorePair(A, { ...A });
    for (const cid of CIDS) if (KIND[cid] !== 'skill') assert.equal(r.constructs[cid], 1, `case ${i} ${cid}`);
  }
});

test('I4 edge: identical partial or messy answers give exactly 1 wherever the construct is computable', () => {
  const rnd = mulberry32(SEED + 41);
  for (let i = 0; i < N_PROP; i++) {
    const A = genAnswers(rnd, i % 2 ? 'messy' : 'sparse');
    const r = scorePair(A, { ...A });
    for (const cid of CIDS) if (KIND[cid] !== 'skill' && r.constructs[cid] !== null) assert.equal(r.constructs[cid], 1, `case ${i} ${cid}`);
  }
});

test('I5: same inputs give the same outputs on every call (including interleaved calls)', () => {
  const rnd = mulberry32(SEED + 50);
  const pairs = []; for (let i = 0; i < 500; i++) pairs.push(genPair(rnd));
  const first = pairs.map(([A, B]) => scorePair(A, B));
  for (let round = 0; round < 3; round++) {
    for (let i = pairs.length - 1; i >= 0; i--) assert.deepStrictEqual(scorePair(pairs[i][0], pairs[i][1]), first[i], `round ${round} case ${i}`);
  }
  for (const x of [0.88, 0.62, null, 0.4]) assert.deepStrictEqual(band(x), band(x));
});

function skillCheckI6(A, B, i) {
  const r = scorePair(A, B);
  for (const cid of CIDS.filter(c => KIND[c] === 'skill')) {
    const a = fpLevel(specNormalize(A), cid), b = fpLevel(specNormalize(B), cid);
    if (a === null || b === null) { assert.equal(r.constructs[cid], null, `case ${i} ${cid}`); continue; }
    const p = r.constructs[cid], m = (a + b) / 2;
    assert.ok(p >= Math.min(a, b) - EPS && p <= Math.max(a, b) + EPS, `case ${i} ${cid}: ${p} not within [${a}, ${b}] +- EPS`);
    if (Math.abs(a - b) > EPS) assert.ok(p < m, `case ${i} ${cid}: ${p} not strictly below mean ${m}`);
    else assert.ok(Math.abs(p - m) <= EPS, `case ${i} ${cid}: equal levels but |p - mean| = ${Math.abs(p - m)}`);
  }
}
test('I6: skill pair score is within [min, max] +- EPS, strictly below the mean when |a - b| > EPS, within EPS of it otherwise', () => {
  forPairs(60, skillCheckI6);
  skillCheckI6(HIGH, LOW, 'HIGH/LOW');
  skillCheckI6(HIGH, MID, 'HIGH/MID');
  skillCheckI6(MID, MID, 'MID/MID');
});

test('I6 edge: equal exact levels computing one ulp apart (7/12) are treated as equal; score within EPS of the mean', () => {
  const A = { st2: 0, st3: 0, st4: 1 }, B = { st1: 2, st4: 2 };   // both exactly 7/12
  const a = fpLevel(A, 'startup'), b = fpLevel(B, 'startup');
  assert.notEqual(a, b, 'precondition: levels differ in floating point');
  assert.ok(Math.abs(a - b) <= EPS);
  skillCheckI6(A, B, '7/12');
  near(scorePair(A, B).constructs.startup, 7 / 12, 'startup');
});

test('I7: raising a skill answer toward its keyed direction never lowers that construct or the overall', () => {
  const rnd = mulberry32(SEED + 70);
  const skillItems = SPEC_ITEMS.filter(it => KIND[it.construct] === 'skill');
  let checked = 0;
  for (let i = 0; i < N_PROP; i++) {
    const [A, B] = genPair(rnd);
    const it = skillItems[Math.floor(rnd() * skillItems.length)];
    const who = rnd() < 0.5 ? 'A' : 'B';
    const P = who === 'A' ? A : B;
    if (!specValid(it, P)) continue;
    const vals = it.options.map(o => o.value);
    const better = vals.filter(v => (it.reverse ? v < P[it.id] : v > P[it.id]));
    if (!better.length) continue;
    const nv = better[Math.floor(rnd() * better.length)];
    const P2 = { ...P, [it.id]: nv };
    const before = scorePair(A, B), after = who === 'A' ? scorePair(P2, B) : scorePair(A, P2);
    const cb = before.constructs[it.construct], ca = after.constructs[it.construct];
    if (cb !== null) assert.ok(ca >= cb, `case ${i} ${it.id} ${P[it.id]}->${nv}: construct ${cb} -> ${ca}`);
    if (before.overall !== null) assert.ok(after.overall >= before.overall, `case ${i} ${it.id}: overall ${before.overall} -> ${after.overall}`);
    assert.ok(BAND_ORDER.indexOf(after.band.id) >= BAND_ORDER.indexOf(before.band.id) || before.band.id === 'incomplete', `case ${i} band`);
    checked++;
  }
  assert.ok(checked > 1000, 'checked ' + checked);
});

test('I7 edge: walking one item through every value in keyed order is monotone for construct and overall', () => {
  for (const it of SPEC_ITEMS.filter(i => KIND[i.construct] === 'skill')) {
    const order = it.options.map(o => o.value).sort((a, b) => (it.reverse ? b - a : a - b));
    let prev = null;
    for (const v of order) {
      const r = scorePair({ ...MID, [it.id]: v }, HIGH);
      if (prev) {
        assert.ok(r.constructs[it.construct] >= prev.constructs[it.construct], `${it.id}=${v}`);
        assert.ok(r.overall >= prev.overall, `${it.id}=${v} overall`);
      }
      prev = r;
    }
  }
});

test('I9: if any non-null construct has s + EPS < 0.5, overall <= 0.87 and band is never exceptional', () => {
  let hits = 0;
  forPairs(90, (A, B, i) => {
    const r = scorePair(A, B);
    if (CIDS.some(c => r.constructs[c] !== null && r.constructs[c] + EPS < 0.5)) {
      hits++;
      if (r.overall !== null) assert.ok(r.overall <= 0.87, `case ${i} overall ${r.overall}`);
      assert.notEqual(r.band.id, 'exceptional', `case ${i}`);
    }
  });
  // directed: one low construct with everything else perfect (includes steadiness, whose word is never shown)
  for (const cid of CIDS) {
    const A = { ...HIGH }, B = { ...HIGH };
    for (const it of itemsOf(cid)) B[it.id] = LOW[it.id];
    const r = scorePair(A, B);
    assert.ok(r.constructs[cid] + EPS < 0.5, cid);
    assert.equal(categoryWord(r.constructs[cid]).id, 'worth_talking', cid);
    assert.ok(r.overall <= 0.87, cid + ' ' + r.overall);
    assert.notEqual(r.band.id, 'exceptional', cid);
  }
  assert.ok(hits > 100, 'hits ' + hits);
});

test('I9: constructs within EPS of 0.5 never trigger the cap (exact-rational check on random pairs)', () => {
  let nearHalf = 0;
  forPairs(91, (A, B, i) => {
    const r = scorePair(A, B), e = exScorePair(A, B);
    const breach = CIDS.some(c => r.constructs[c] !== null && r.constructs[c] + EPS < 0.5);
    const exactBreach = CIDS.some(c => e.constructs[c] !== null && fcmp(e.constructs[c], HALF) < 0);
    assert.equal(breach, exactBreach, `case ${i}`);
    if (CIDS.some(c => r.constructs[c] !== null && Math.abs(r.constructs[c] - 0.5) <= EPS)) nearHalf++;
  });
  assert.ok(nearHalf > 20, 'near-half cases exercised: ' + nearHalf);
});

test('I9 edge: steadiness also follows the cap/word rule (exactly 0.5 does not cap; 7/16 caps and reads worth_talking)', () => {
  const A = { ...HIGH, sd1: 2, sd2: 2, sd3: 2, sd4: 2 };
  const r1 = scorePair(A, A);
  assert.equal(categoryWord(r1.constructs.steadiness).id, 'solid');
  near(r1.overall, 0.925, 'no cap');
  const r2 = scorePair(A, { ...A, sd1: 3 });
  assert.equal(categoryWord(r2.constructs.steadiness).id, 'worth_talking');
  assert.equal(r2.overall, 0.87);
});

test('I10: overall is null iff non-null weight < 0.6; then band is incomplete; otherwise never incomplete', () => {
  const seen = new Set();
  forPairs(100, (A, B, i) => {
    const r = scorePair(A, B);
    const w = CIDS.reduce((s, c) => s + (r.constructs[c] !== null ? W100[c] : 0), 0);
    seen.add(w);
    assert.equal(r.overall === null, w < 60, `case ${i} W=${w / 100} overall=${r.overall}`);
    if (r.overall === null) assert.equal(r.band.id, 'incomplete');
    else assert.notEqual(r.band.id, 'incomplete');
  });
  assert.ok(seen.has(60) || seen.size > 5, 'weight sums exercised: ' + [...seen].sort((a, b) => a - b).join(','));
});

test('I10 edge: every subset of constructs (all 256) gives overall null exactly when its weight < 0.6', () => {
  for (let mask = 0; mask < 256; mask++) {
    const cids = CIDS.filter((_, k) => mask & (1 << k));
    const A = Object.fromEntries(SPEC_ITEMS.filter(it => cids.includes(it.construct)).map(it => [it.id, MID[it.id]]));
    const r = scorePair(A, A);
    const w = cids.reduce((s, c) => s + W100[c], 0);
    assert.equal(r.overall === null, w < 60, `mask ${mask} W=${w / 100}`);
    assert.equal(r.band.id === 'incomplete', w < 60, `mask ${mask}`);
  }
});

test('I11: scorePair(A, B).band deep-equals band(scorePair(A, B).overall)', () => {
  forPairs(110, (A, B, i) => { const r = scorePair(A, B); assert.deepStrictEqual(r.band, band(r.overall), `case ${i}`); });
});

test('I12: band is monotone in x (some < good < strong < very_strong < exceptional)', () => {
  const rnd = mulberry32(SEED + 120);
  const xs = [];
  for (let k = -2000; k <= 12000; k++) xs.push(k / 10000);
  for (const c of [0.48, 0.62, 0.75, 0.88]) for (const d of [-1e-6, -2e-9, -1e-9, -5e-10, 0, 5e-10, 1e-9, 1e-6]) xs.push(c + d);
  for (let k = 0; k < 5000; k++) xs.push(rnd() * 1.6 - 0.3);
  xs.sort((a, b) => a - b);
  let prev = -1;
  for (const x of xs) {
    const k = BAND_ORDER.indexOf(band(x).id);
    assert.ok(k >= 0, 'numeric x never incomplete: ' + x);
    assert.ok(k >= prev, `band(${x}) dropped`);
    prev = k;
  }
});

test('I13: removing a valid answer changes nothing outside its construct and rescoring matches the remaining answers', () => {
  const rnd = mulberry32(SEED + 130);
  let checked = 0;
  for (let i = 0; i < N_PROP; i++) {
    const [A, B] = genPair(rnd);
    const nA = specNormalize(A);
    const validIds = SPEC_ITEMS.filter(it => specValid(it, nA)).map(it => it.id);
    if (!validIds.length) continue;
    const id = validIds[Math.floor(rnd() * validIds.length)];
    const cid = SPEC_ITEM_BY_ID[id].construct;
    const A2 = without(A, id);
    const r1 = scorePair(A, B), r2 = scorePair(A2, B), e2 = exScorePair(A2, B);
    for (const c of CIDS) if (c !== cid) assert.ok(sameBits(r1.constructs[c], r2.constructs[c]), `case ${i} ${c} changed after removing ${id}`);
    if (e2.constructs[cid] === null) assert.equal(r2.constructs[cid], null, `case ${i} ${cid}`);
    else near(r2.constructs[cid], fnum(e2.constructs[cid]), `case ${i} ${cid}`);
    // replacing with an invalid value is the same as removing
    assert.deepStrictEqual(scorePair({ ...A, [id]: 'x' }, B), r2, `case ${i}`);
    checked++;
  }
  assert.ok(checked > 1000);
});

test('I13 edge: a construct with fewer than 2 valid answers for either person is null, never 0', () => {
  for (const cid of CIDS) {
    const its = itemsOf(cid);
    const one = { ...LOW }; for (const it of its.slice(1)) delete one[it.id];   // only one item answered, at the 0 end
    for (const r of [scorePair(one, LOW), scorePair(LOW, one), scorePair(one, one)]) {
      assert.equal(r.constructs[cid], null, cid);
      assert.notEqual(r.constructs[cid], 0, cid);
    }
  }
});
