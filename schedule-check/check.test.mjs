import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conflicts } from './check.mjs';

const [a, b] = JSON.parse(readFileSync(new URL('./example.json', import.meta.url)));
test('fall clock change, sorted by instant', () => {
  assert.deepEqual(conflicts([b, a]), [{resource:'official:ref-7', games:['A','B'],
    from:'2026-11-01T06:00:00.000Z', until:'2026-11-01T06:30:00.000Z'}]);
});
test('adjacent games are allowed', () => {
  assert.deepEqual(conflicts([a, {...b, start:a.end}]), []);
});
test('different resource types can reuse an identifier', () => {
  assert.deepEqual(conflicts([a, {...b, officials:['red']}]), []);
});
test('reports all shared resources', () => {
  assert.deepEqual(conflicts([a, {...a, id:'B'}]).map(x => x.resource),
    ['venue:rink-1','team:red','team:blue','official:ref-7']);
});
test('retains long intervals past nested games', () => {
  const long = {...a, id:'long', venue:'3', teams:['x','y'], end:b.end};
  assert.equal(conflicts([long, a, {...b, start:a.end}]).length, 2);
});
test('rejects bad dates, missing offsets, zero duration, duplicates and malformed IDs', () => {
  for (const patch of [{start:'2026-02-29T01:00:00Z'}, {start:'2026-01-01T12:00:00'},
    {end:a.start}, {teams:['x','x']}, {venue:' '}, {officials:null}, {id:b.id}]) {
    assert.throws(() => conflicts([{...a, ...patch}, b]), TypeError);
  }
});
test('empty schedule', () => assert.deepEqual(conflicts([]), []));
