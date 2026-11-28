import { test, expect } from './booking-fixtures';
import { env } from '../../utils/env';

test('Login and get token',
  { tag: ['@smoke', '@regression'] }, async ({ request }) => {

    await test.step('Login and should return token', async () => {
      const response = await request.post('/auth', {
        data: { username: env.bookerUser, password: env.bookerPassword },
      });
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.token).toBeTruthy();
    });
  });

test('Login with empty body',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: {
      type: 'issue',
      description: 'BUG-xxx: POST /auth with invalid credentials returns 200 + {"reason":"Bad credentials"}, expected 401',
    },
  }, async ({ request }) => {
    test.fail(); // Mark this test as expected to fail due to known defect.

    await test.step('login with empty body should reject with client error and no token', async () => {
      const response = await request.post('/auth', { data: {} });
      expect([400, 401]).toContain(response.status());
      const body = await response.json();
      expect(body.token).toBeUndefined();
    });
  });
