import { test, expect } from './booking-fixtures';
import { env } from '../../utils/env';

test('T2.1 Login and get token',
  { tag: ['@smoke', '@regression'] }, async ({ request }) => {

    const response = await test.step('Log in with valid credentials', () =>
      request.post('/auth', {
        data: { username: env.bookerUser, password: env.bookerPassword },
      }));

    await test.step('Verify status 200 and a token is returned', async () => {
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.token).toBeTruthy();
    });
  });

test('T2.2 Login with empty body',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T2.2' },
      { type: 'description', description: 'Known defect: POST /auth with an empty body returns 200 + {"reason":"Bad credentials"}, expected 400 or 401' },
    ],
  }, async ({ request }) => {
    test.fail(); // Mark this test as expected to fail due to known defect.

    const response = await test.step('Log in with an empty body', () =>
      request.post('/auth', { data: {} }));

    await test.step('Verify status 400 or 401', async () => {
      expect([400, 401]).toContain(response.status());
    });
  });
