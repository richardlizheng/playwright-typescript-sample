import { test, expect, booking } from './booking-fixtures';

test('T5.1 Missing First Name Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.1' },
      { type: 'description', description: 'Known defect: POST /booking without firstname returns 500 Internal Server Error, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();

    const bookingWithoutFirstname: Partial<typeof booking> = { ...booking };
    delete bookingWithoutFirstname.firstname;

    const response = await test.step('Create a booking without firstname', () =>
      createBooking(bookingWithoutFirstname));

    await test.step('Verify status 400', async () => {
      expect(response.status()).toBe(400);
    });
  }
);

test('T5.2 Empty First Name Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.2' },
      { type: 'description', description: 'Known defect: POST /booking with firstname "" returns 200 and creates the booking, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();

    const bookingWithEmptyFirstname = { ...booking, firstname: '' };

    const response = await test.step('Create a booking with an empty firstname', () =>
      createBooking(bookingWithEmptyFirstname));

    await test.step('Verify status 400', async () => {
      expect(response.status()).toBe(400);
    });
  }
);

test('T5.3 Incorrect Total Price Type Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.3' },
      { type: 'description', description: 'Known defect: POST /booking with a string totalprice returns 200 and saves totalprice as null, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();

    const bookingWithIncorrectTotalPrice = { ...booking, totalprice: 'not_a_number' };

    const response = await test.step('Create a booking with incorrect totalprice type', () =>
      createBooking(bookingWithIncorrectTotalPrice));

    await test.step('Verify status 400', async () => {
      expect(response.status()).toBe(400);
    });
  }
);

test('T5.4 Total Price Is Null Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.4' },
      { type: 'description', description: 'Known defect: POST /booking with null totalprice returns 500 Internal Server Error, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();

    const bookingWithNullTotalPrice = { ...booking, totalprice: null };

    const response = await test.step('Create a booking with null totalprice', () =>
      createBooking(bookingWithNullTotalPrice));

    await test.step('Verify status 400', async () => {
      expect(response.status()).toBe(400);
    });
  }
);

test('T5.5 Empty Json Body Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.5' },
      { type: 'description', description: 'Known defect: POST /booking with an empty JSON body returns 500 Internal Server Error, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();
    
    const response = await test.step('Create a booking with null totalprice', () =>
      createBooking({}));

    await test.step('Verify status 400', async () => { expect(response.status()).toBe(400); });
  }
);

test('T5.6 Incorrect Content Type Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.6' },
      { type: 'description', description: 'Known defect: POST /booking sent as text/plain returns 500 Internal Server Error, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();

    const response = await test.step('Create a booking with incorrect content type', () =>
      createBooking(booking, { 'Content-Type': 'text/plain' }));

    await test.step('Verify status 400', async () => {
      expect(response.status()).toBe(400);
    });
  }
);

test('T5.7 Checkout Before Checkin Should Reject With 400',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T5.7' },
      { type: 'description', description: 'Known defect: POST /booking with checkout earlier than checkin returns 200 and creates the booking, expected 400' },
    ],
  }, async ({ createBooking }) => {
    test.fail();

    const bookingWithCheckoutBeforeCheckin =
      { ...booking, bookingdates: { checkin: '2026-12-05', checkout: '2026-12-01' } };

    const response = await test.step('Create a booking which checkout earlier than checkin', () =>
      createBooking(bookingWithCheckoutBeforeCheckin));

    await test.step('Verify status 400', async () => {
      expect(response.status()).toBe(400);
    });
  }
);
