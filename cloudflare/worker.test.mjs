import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import worker from './worker.mjs';

const request = path => new Request(`https://example.test${path}`);
test('health reports edge availability without claiming backend availability', async () => {
  const response = await worker.fetch(request('/health'), {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).backend, 'not-configured');
});
test('runtime configuration applies environment toggles and is not cached', async () => {
  const response = await worker.fetch(request('/runtime-config.js'), {FF_ENHANCED_UPLOAD: 'true'});
  const context = {};
  vm.runInNewContext(await response.text(), context);
  assert.equal(context.__ARTGUARD_CONFIG__.flags.enhancedUpload.enabled, true);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});
test('unavailable backend returns an explicit error instead of mock success', async () => {
  const response = await worker.fetch(request('/api/v1/auth/login'), {});
  assert.equal(response.status, 503);
  assert.equal((await response.json()).success, false);
});
test('frontend requests are forwarded to static assets', async () => {
  const response = await worker.fetch(request('/'), {ASSETS: {fetch: () => new Response('frontend')}});
  assert.equal(await response.text(), 'frontend');
});
