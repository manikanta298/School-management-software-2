import test from 'node:test';
import assert from 'node:assert/strict';
import { profileBody } from '../src/validators/settings.js';
test('blank phone and email are stored as null instead of failing validation', () => {
  const r = profileBody.parse({ display_name: 'School', phone: '', email: '   ' });
  assert.equal(r.phone, null);
  assert.equal(r.email, null);
});
test('invalid phone or email is still rejected', () => {
  assert.throws(() => profileBody.parse({ display_name: 'School', phone: 'abc' }));
  assert.throws(() => profileBody.parse({ display_name: 'School', email: 'nope' }));
});
test('valid phone and email still pass', () => {
  const r = profileBody.parse({ display_name: 'School', phone: '+91 98765 43210', email: 'QA@School.com' });
  assert.equal(r.email, 'qa@school.com');
});
