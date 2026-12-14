import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCookieOptions } from '../src/config/cookies.js';
import { parseEnvironment } from '../src/config/environment.js';
const base = { DATABASE_URL: 'postgres://school:pw@db/school', JWT_SECRET: 'a'.repeat(64), NODE_ENV: 'production' };
for (const [protocol, origin, secure] of [['HTTP', 'http://203.0.113.10', false], ['HTTP with port', 'http://app.example:8080', false], ['HTTPS', 'https://school.example', true]]) {
  test(`${protocol}: production starts and cookie secure=${secure}`, () => {
    const env = parseEnvironment({ ...base, FRONTEND_ORIGIN: origin });
    assert.equal(env.FRONTEND_ORIGIN, origin);
    const options = buildCookieOptions(env.FRONTEND_ORIGIN);
    assert.equal(options.secure, secure);
    assert.equal(options.httpOnly, true);
    assert.equal(options.sameSite, 'strict');
  });
}
