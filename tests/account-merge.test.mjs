import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const temp = await mkdtemp(join(tmpdir(), 'mpv-merge-'));
test.after(() => rm(temp, { recursive: true, force: true }));

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const events = [];
globalThis.window = {
  dispatchEvent: (e) => events.push(e.type),
  location: { search: '', hash: '', pathname: '/app/' },
  history: { replaceState: () => {} },
};

const outfile = join(temp, 'merge.mjs');
await build({
  stdin: { contents: "export * from './src/lib/accountMerge';", resolveDir: process.cwd(), loader: 'ts' },
  outfile, bundle: true, platform: 'node', format: 'esm',
  define: { 'import.meta.env': '{}' },
  plugins: [{
    name: 'stub-supabase',
    setup(b) {
      b.onResolve({ filter: /supabaseClient$/ }, () => ({ path: 'stub', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const getSupabase = () => null;', loader: 'js' }));
    },
  }],
});
const merge = await import(pathToFileURL(outfile).href);

test('native deep link with identity_already_exists records a Google link conflict', () => {
  store.clear();
  merge.markPendingLink('google');
  const hit = merge.captureLinkConflictFromUrl(
    'mypasswordvault://auth/callback?error=server_error&error_code=identity_already_exists&error_description=Identity+is+already+linked+to+another+user',
  );
  assert.equal(hit, true);
  assert.deepEqual(merge.readLinkConflict(), { provider: 'google' });
  merge.clearLinkConflict();
  assert.equal(merge.readLinkConflict(), null);
});

test('web hash error is detected and other OAuth errors are ignored', () => {
  store.clear();
  merge.markPendingLink('apple');
  window.location.hash = '#error=server_error&error_code=identity_already_exists';
  assert.equal(merge.captureLinkConflictFromUrl(), true);
  assert.deepEqual(merge.readLinkConflict(), { provider: 'apple' });

  store.clear();
  merge.markPendingLink('google');
  assert.equal(
    merge.captureLinkConflictFromUrl('mypasswordvault://auth/callback?error=access_denied&error_description=User+cancelled'),
    false,
  );
  assert.equal(merge.readLinkConflict(), null);
});

test('a URL without an error is not treated as a conflict', () => {
  store.clear();
  window.location.hash = '#/settings/account';
  window.location.search = '';
  assert.equal(merge.captureLinkConflictFromUrl(), false);
});

test('expired merge tickets are dropped', () => {
  store.clear();
  localStorage.setItem('mpv.accountMerge', JSON.stringify({
    ticket: 'x.y', sourceUserId: '00000000-0000-0000-0000-000000000001',
    provider: 'google', expiresAt: Date.now() - 1,
  }));
  assert.equal(merge.readPendingMerge(), null);
  assert.equal(localStorage.getItem('mpv.accountMerge'), null);
});
