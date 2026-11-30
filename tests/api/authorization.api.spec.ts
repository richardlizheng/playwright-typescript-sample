import { test, expect, booking, updatedBooking } from './booking-fixtures';

// Sent by the rejected updates: if the server wrongly accepts one, reading back shows lastname 'Hacker'.
const tamperedBooking = { ...booking, lastname: 'Hacker' };

test('T6.1 Update Without Token Should Reject With 403',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const putResponse = await test.step(`Update booking ${bookingId} without a token`, () =>
      request.put(`/booking/${bookingId}`, { data: tamperedBooking }));

    await test.step('Verify status 403', async () => {
      expect(putResponse.status()).toBe(403);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the booking is unchanged', async () => {
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(booking);
    });
  });

test('T6.2 Put with wrong token',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const token = '1234567890';

    const putResponse = await test.step(`Update booking ${bookingId} with a wrong token`, () =>
      request.put(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
        data: tamperedBooking,
      }));

    await test.step('Verify status 403', async () => {
      expect(putResponse.status()).toBe(403);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the booking is unchanged', async () => {
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(booking);
    });
  });

test('T6.3 Put with invalid token',
  { tag: ['@regression'] }, async ({ bookingId, request }) => {

    const token = 'invalid-token';

    const putResponse = await test.step(`Update booking ${bookingId} with an invalid token`, () =>
      request.put(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
        data: tamperedBooking,
      }));

    await test.step('Verify status 403', async () => {
      expect(putResponse.status()).toBe(403);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the booking is unchanged', async () => {
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(booking);
    });
  });

test('T6.4 Update With Valid Token Should Save Changes',
  { tag: ['@regression'] }, async ({ bookingId, request, token }) => {

    const putResponse = await test.step(`Update booking ${bookingId} with a valid token`, () =>
      request.put(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
        data: updatedBooking,
      }));

    await test.step('Verify status 200', async () => {
      expect(putResponse.status()).toBe(200);
    });

    const getResponse = await test.step(`Read booking ${bookingId}`, () =>
      request.get(`/booking/${bookingId}`));

    await test.step('Verify status 200 and the booking has the updated values', async () => {
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(updatedBooking);
    });
  });

test('T6.5 Patch Should Update Only Given Fields',
  { tag: ['@regression'] }, async ({ bookingId, request, token }) => {
    const partialUpdateData = {
      additionalneeds: 'Late checkout',
    };

    const patchResponse = await test.step(`Patch booking ${bookingId}`, () =>
      request.patch(`/booking/${bookingId}`, {
        headers: { Cookie: `token=${token}` },
        data: partialUpdateData,
      }));

    expect(patchResponse.status()).toBe(200);

    const expectedBooking = {
      ...booking,
      ...partialUpdateData,
    };

    const patchedResponse = await request.get(`/booking/${bookingId}`);
    expect(patchedResponse.status()).toBe(200);

    await test.step('Verify status 200 and only additionalneeds changed', async () => {
      expect(await patchedResponse.json()).toEqual(expectedBooking);
    });
  });
