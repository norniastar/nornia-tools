import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import worker from './worker.mjs';

const origin = 'https://tools.nornia.top';
const browser = 'a5f93766-d1c4-40cb-bad0-4c52a205cbaa';
const headers = { Origin: origin, 'Sec-Fetch-Site': 'same-origin', 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.10' };
const request = (body, extraHeaders = {}, path = '/api/usage') => new Request(origin + path,
  { method: 'POST', headers: { ...headers, ...extraHeaders }, body: JSON.stringify(body) });

function fixture() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const env = { USAGE: { prepare: (sql) => ({ bind: (...params) => ({ run: () => db.prepare(sql).run(...params) }) }) } };
  return { db, env };
}

test('only valid same-origin tool events are aggregated', async () => {
  const { db, env } = fixture();
  const event = { tool: 'uuid', browser };
  assert.equal((await worker.fetch(request(event), env)).status, 204);
  assert.equal((await worker.fetch(request(event), env)).status, 204);
  assert.equal((await worker.fetch(request({ ...event, content: 'private' }), env)).status, 400);
  assert.equal((await worker.fetch(request({ ...event, tool: 'other' }), env)).status, 400);
  assert.equal((await worker.fetch(request({ ...event, browser: 'a'.repeat(500) }), env)).status, 400);
  assert.equal((await worker.fetch(request(event, { Origin: 'https://example.com' }), env)).status, 403);
  assert.equal((await worker.fetch(request(event, { 'Sec-GPC': '1' }), env)).status, 204);
  assert.equal((await worker.fetch(request(event, {}, '/other'), env)).status, 404);
  assert.equal((await worker.fetch(new Request(origin + '/api/usage'), env)).status, 405);
  const [row] = db.prepare('SELECT tool, ip, uses FROM tool_usage').all();
  assert.equal(row.tool, 'uuid');
  assert.equal(row.uses, 2);
  assert.equal(row.ip, '192.0.2.10');
  assert.equal(db.prepare('SELECT COUNT(*) AS total FROM tool_usage').get().total, 1);
  db.close();
});

test('retains only 30 Beijing calendar days and reports distinct browsers', async () => {
  const { db, env } = fixture();
  const insert = db.prepare('INSERT INTO tool_usage (day, tool, browser, ip) VALUES (?, ?, ?, ?)');
  insert.run('2026-11-07', 'uuid', browser, '192.0.2.15');
  insert.run('2026-11-08', 'uuid', browser, '192.0.2.15');
  insert.run('2026-11-09', 'url-codec', browser, '2001:db8::15');
  await worker.scheduled({ scheduledTime: Date.parse('2026-12-06T16:15:00Z') }, env);
  const { actions, browsers } = db.prepare('SELECT SUM(uses) AS actions, COUNT(DISTINCT browser) AS browsers FROM tool_usage').get();
  assert.equal(actions, 2);
  assert.equal(browsers, 1);
  db.close();
});
