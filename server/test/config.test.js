import test from 'node:test';
import assert from 'node:assert/strict';
import { modeFrom, realAvailableFrom, realProblemFrom } from '../src/config.js';

test('the no-live-engine guide starts and stays Mock even with a legacy Real environment variable', () => {
  assert.equal(modeFrom({}), 'mock');
  assert.equal(modeFrom({ MODE: 'mock' }), 'mock');
  assert.equal(modeFrom({ MODE: 'real' }), 'mock');
  assert.equal(modeFrom({ APG_MODE_REAL: '1' }), 'mock');
  assert.equal(modeFrom({ APG_MODE_REAL: '1', MODE: 'mock' }), 'mock');
  assert.equal(modeFrom({ APG_MODE_REAL: '1', MODE: 'real' }), 'mock');
  for (const MODE of ['live', 'prod', 'Mock', 'x']) assert.throws(() => modeFrom({ APG_MODE_REAL: '1', MODE }), /not available/, MODE);
});

test('realAvailable is false: no live engine can be enabled by configuration', () => {
  assert.equal(realAvailableFrom({}), false);
  assert.equal(realAvailableFrom({ APG_MODE_REAL: '1' }), false);
  assert.match(realProblemFrom({}), /no live mode/);
});
