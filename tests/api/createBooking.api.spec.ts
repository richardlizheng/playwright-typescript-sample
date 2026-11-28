import { test, expect, booking } from './booking-fixtures';

test('Valid Booking Should Return Id Match Submitted Values And Respond Under 2k ms',
  { tag: ['@regression'] }, async ({ createBooking }) => {

    await test.step('Should Return Id Match Submitted Values And Respond Under 2k ms', async () => {
      const response = await createBooking(booking);
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.booking).toEqual(booking);
      expect(body.bookingid).toBeDefined();
      const { requestStart, responseEnd } = response.timing();
      expect(responseEnd - requestStart, 'POST /booking response time (ms)').toBeLessThan(2000);
    });
  });
