import { test as base, expect } from '@playwright/test';
import { env } from '../../utils/env';

export const booking = {
  firstname: 'Ana',
  lastname: 'Lee',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-01', checkout: '2026-12-05' },
  additionalneeds: 'Breakfast',
};

type BookingData = Omit<typeof booking, 'totalprice'> & {
  totalprice: number | string;
};

type BookingFixtures = {
  bookingData: BookingData;
  token: string;
  bookingId: number;
};

export const test = base.extend<BookingFixtures>({
  baseURL: env.bookerApiUrl,
  extraHTTPHeaders: { Accept: 'application/json' },

  bookingData: [booking, { option: true }],

  token: async ({ request }, use) => {
    const response = await request.post('/auth', {
      data: { username: env.bookerUser, password: env.bookerPassword },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    // Lengths, not values: enough to spot an empty variable or a stray space without leaking a secret.
    const hint = `reason="${body.reason}", BOOKER_USER length ${env.bookerUser.length}, BOOKER_PASSWORD length ${env.bookerPassword.length}`;
    expect(body.token, `auth should return a token, check BOOKER_USER / BOOKER_PASSWORD (${hint})`).toBeTruthy();
    await use(body.token);
  },

  bookingId: async ({ request, bookingData, token }, use) => {
    const response = await request.post('/booking', { data: bookingData });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.bookingid).toBe('number');
    await use(body.bookingid);
    await request.delete(`/booking/${body.bookingid}`, {
      headers: { Cookie: `token=${token}` },
    });
  },
});

export { expect };
