import { test, expect, booking } from './booking-fixtures';

test('Read Booking Should Match Fields Submitted At Create',
  { tag: ['@regression'] }, async ({ createBooking, request }) => {

    await test.step('Should Match Fields Submitted At Create', async () => {
      const created = await createBooking(booking);
      expect(created.status()).toBe(200);
      const { bookingid } = await created.json();
      const response = await request.get(`/booking/${bookingid}`);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(booking);
    });
  }
);

test('Read Booking Search By First And LastName Should Include Created BookingId',
  { tag: ['@regression'] }, async ({ createBooking, request }) => {

    await test.step('Search By First And LastName Should Include Created BookingId', async () => {
      const created = await createBooking(booking);
      expect(created.status()).toBe(200);
      const { bookingid } = await created.json();
      const queryParams =
        new URLSearchParams({ firstname: booking.firstname, lastname: booking.lastname });
      const response = await request.get(`/booking?${queryParams.toString()}`);
      expect(response.status()).toBe(200);
      expect(await response.json()).toContainEqual({ bookingid });
    });
  }
);
