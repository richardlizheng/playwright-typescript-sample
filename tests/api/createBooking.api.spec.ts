import { test, expect, booking } from './booking-fixtures';

test('T3.1 Valid Booking Should Return Id Match Submitted Values And Respond Under 2k ms',
  { tag: ['@regression'] }, async ({ createBooking }) => {

    const response = await test.step('Create a booking', () => createBooking(booking));

    await test.step('Verify status 200, a booking id and the submitted values', async () => {
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(typeof body.bookingid).toBe('number');
      expect(body.booking).toEqual(booking);
    });

    await test.step('Verify response time under 2000 ms', async () => {
      const { requestStart, responseEnd } = response.timing();
      expect(responseEnd - requestStart, 'POST /booking response time (ms)').toBeLessThan(2000);
    });
  });
