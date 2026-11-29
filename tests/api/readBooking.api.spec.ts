import { test, expect, booking } from './booking-fixtures';

// The bookingId fixture creates the booking (and deletes it afterwards), so the steps
// only cover what this test is about: reading it back.
test('T4.1 Read Booking Should Match Fields Submitted At Create',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const response = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and fields match the submitted booking', async () => {
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(booking);
    });
  }
);

test('T4.2 Read Booking Search By First And LastName Should Include Created BookingId',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const response = await test.step(`Search bookings by name ${booking.firstname} ${booking.lastname}`, () => {
      const queryParams = new URLSearchParams({ firstname: booking.firstname, lastname: booking.lastname });
      return request.get(`/booking?${queryParams.toString()}`);
    });

    await test.step(`Verify status 200 and results include booking ${bookingId}`, async () => {
      expect(response.status()).toBe(200);
      expect(await response.json()).toContainEqual({ bookingid: bookingId });
    });
  }
);
