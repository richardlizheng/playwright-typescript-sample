import { test, expect, booking } from './booking-fixtures';
import Ajv from 'ajv-draft-04';
import bookingSchema from './schema/booking-schema.json';

const ajv = new Ajv();
const validateBooking = ajv.compile(bookingSchema);

test('T8.1 Booking Schema Should Match Expected Structure',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const response = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the body matches the booking schema', async () => {
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(validateBooking(body), ajv.errorsText(validateBooking.errors)).toBe(true);
    });
  }
);

// No API call: this proves the schema itself is strict enough. Without it, a schema loosened
// by mistake (say totalprice: {}) would let T8.1 pass whatever the API returns.
// One step per schema rule, each starting from a valid booking and breaking one thing.
test('T8.2 Invalid Booking Should Fail Schema Validation',
  { tag: ['@regression'] }, async () => {

    await test.step('Verify the schema accepts the valid booking', async () => {
      expect(validateBooking(booking), ajv.errorsText(validateBooking.errors)).toBe(true);
    });

    await test.step('Verify the schema rejects a string totalprice', async () => {
      expect(validateBooking({ ...booking, totalprice: 'not_a_number' })).toBe(false);
    });

    await test.step('Verify the schema rejects a missing firstname', async () => {
      const withoutFirstname: Partial<typeof booking> = { ...booking };
      delete withoutFirstname.firstname;
      expect(validateBooking(withoutFirstname)).toBe(false);
    });

    await test.step('Verify the schema rejects an unexpected field', async () => {
      expect(validateBooking({ ...booking, unexpected: 'field' })).toBe(false);
    });

    await test.step('Verify the schema rejects a checkin that is not YYYY-MM-DD', async () => {
      expect(validateBooking({ ...booking, bookingdates: { ...booking.bookingdates, checkin: '01/12/2026' } })).toBe(false);
    });
  }
);
