import { test, expect, booking } from './booking-fixtures';

test('T7.1 Delete Without Token Should Reject With 403',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const deleteResponse = await test.step(`Delete booking ${bookingId} without a token`, () =>
      request.delete(`/booking/${bookingId}`));

    await test.step('Verify status 403', async () => {
      expect(deleteResponse.status()).toBe(403);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the booking is unchanged', async () => {
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(booking);
    });
  });

test('T7.2 Delete With Wrong Token Should Reject With 403',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const token = '1234567890';

    const deleteResponse = await test.step(`Delete booking ${bookingId} with a wrong token`, () =>
      request.delete(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
      }));

    await test.step('Verify status 403', async () => {
      expect(deleteResponse.status()).toBe(403);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the booking is unchanged', async () => {
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(booking);
    });
  });

test('T7.3 Delete With Valid Token Should Return 200',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T7.3' },
      { type: 'description', description: 'Known defect: DELETE /booking with valid token returns 201, expected 200' },
    ],
  }, async ({ bookingId, token, request }) => {
    test.fail();

    const deleteResponse = await test.step(`Delete booking ${bookingId} with a valid token`, () =>
      request.delete(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
      }));

    await test.step('Verify status 200 or 204', async () => {
      expect([200, 204]).toContain(deleteResponse.status());
    });
  });

test('T7.4 Delete With Valid Token Should Remove Booking',
  { tag: ['@regression'] }, async ({ bookingId, request, token }) => {

    const deleteResponse = await test.step(`Delete booking ${bookingId} with a valid token`, () =>
      request.delete(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
      }));

    await test.step('Verify the delete succeeded', async () => {
      expect(deleteResponse.ok()).toBe(true);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 404', async () => {
      expect(getResponse.status()).toEqual(404);
    });
  });

test('T7.5 Delete Again Should Return 404',
  {
    tag: ['@regression', '@knownDefect'],
    annotation: [
      { type: 'issue', description: 'BUG-T7.5' },
      { type: 'description', description: 'Known defect: GET /booking after delete again returns 405, expected 404' },
    ],
  }, async ({ bookingId, token, request }) => {
    test.fail();

    const deleteResponse = await test.step(`Delete booking ${bookingId} with a valid token`, () =>
      request.delete(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
      }));

    await test.step('Verify the delete succeeded', async () => {
      expect(deleteResponse.ok()).toBe(true);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 404', async () => {
      expect(getResponse.status()).toBe(404);
    });

    const deleteAgainResponse = await test.step(`Delete booking ${bookingId} again with a valid token`, () =>
      request.delete(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
      }));

    await test.step('Verify status 404', async () => {
      expect(deleteAgainResponse.status()).toBe(404);
    });
  });
