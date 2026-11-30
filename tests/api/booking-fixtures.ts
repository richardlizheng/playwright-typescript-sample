import { test as base, expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { env } from '../../utils/env';

export const booking = {
  firstname: 'Ana',
  lastname: 'Lee',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-01', checkout: '2026-12-05' },
  additionalneeds: 'Breakfast',
};

export const updatedBooking = {
  firstname: 'Adam',
  lastname: 'Smith',
  totalprice: 200,
  depositpaid: false,
  bookingdates: { checkin: '2026-12-15', checkout: '2026-12-20' },
  additionalneeds: 'Late checkout',
};

type BookingData = Omit<typeof booking, 'totalprice'> & {
  totalprice: number | string | null | undefined;
};

type BookingFixtures = {
  bookingData: BookingData;
  token: string;
  /**
   * POST /booking and return the raw response. Every booking it creates is deleted after the test.
   * `headers` are added to (or override) the request's headers, e.g. { 'Content-Type': 'text/plain' }.
   */
  createBooking: (data?: Partial<BookingData> | null, headers?: Record<string, string>) => Promise<APIResponse>;
  bookingId: number;
};

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', {
    data: { username: env.bookerUser, password: env.bookerPassword },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  // Lengths, not values: enough to spot an empty variable or a stray space without leaking a secret.
  const hint = `reason="${body.reason}", BOOKER_USER length ${env.bookerUser.length}, BOOKER_PASSWORD length ${env.bookerPassword.length}`;
  expect(body.token, `auth should return a token, check BOOKER_USER / BOOKER_PASSWORD (${hint})`).toBeTruthy();
  return body.token;
}

export const test = base.extend<BookingFixtures>({
  baseURL: env.bookerApiUrl,
  extraHTTPHeaders: { Accept: 'application/json' },

  bookingData: [booking, { option: true }],

  token: async ({ request }, use) => {
    await use(await getToken(request));
  },

  // Factory fixture: the test makes the POST itself (so it can assert on the response),
  // the fixture remembers each id and deletes them in teardown, which runs even if the test fails.
  createBooking: async ({ request, bookingData }, use) => {
    const createdIds: number[] = [];

    await use(async (data = bookingData, headers) => {
      const response = data === null
        ? await request.post('/booking', { headers })
        : await request.post('/booking', { data, headers });

      // Record what the API really answered, as an empty step so every reporter (HTML, Allure, trace) shows it.
      // Matters most for test.fail() tests: Allure shows them as passed and hides the "Received: 500".
      await test.step(`POST /booking → ${response.status()} ${response.statusText()}`, () => {});

      if (response.ok()) {
        const { bookingid } = await response.json();
        if (typeof bookingid === 'number') createdIds.push(bookingid);
      }
      return response;
    });

    if (createdIds.length === 0) return;
    // Token only when there is something to delete, so tests that create nothing make no /auth call.
    const token = await getToken(request);
    for (const id of createdIds) {
      // No status assertion: the test may already have deleted it (Restful Booker then answers 405).
      await request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } });
    }
  },

  bookingId: async ({ createBooking }, use) => {
    const response = await createBooking();
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.bookingid).toBe('number');
    await use(body.bookingid);
  },
});

export { expect };
