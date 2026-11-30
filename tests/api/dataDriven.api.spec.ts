import { test, expect, booking } from './booking-fixtures';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

type BookingCsvRow = {
  case: string;
  firstname: string;
  totalprice: string;
  checkin: string;
  checkout: string;
  expectedStatus: string;
  issue: string;
};

const csvFilePath = path.resolve(
  process.cwd(),
  'tests/api/testData/bookings.csv',
);

const rows = parse<BookingCsvRow>(
  fs.readFileSync(csvFilePath, 'utf-8'),
  {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  },
);

rows.forEach((row, index) => {
  const id = `T9.1.${index + 1}`;
  const knownDefect = Boolean(row.issue);

  test(`${id} Create Booking With ${row.case}`, {
    tag: ['@regression', ...(knownDefect ? ['@knownDefect'] : [])],
    annotation: knownDefect
      ? [
        { type: 'issue', description: row.issue },
        { type: 'description', description: `Known defect: POST /booking with ${row.case} is accepted, expected ${row.expectedStatus}` },
      ]
      : [],
  }, async ({ createBooking }) => {
    test.fail(knownDefect);

    const response = await test.step(`Create a booking with ${row.case}`, () =>
      createBooking({
        ...booking,
        firstname: row.firstname,
        totalprice: Number(row.totalprice),
        bookingdates: { checkin: row.checkin, checkout: row.checkout },
      }));

    await test.step(`Verify status ${row.expectedStatus}`, async () => {
      expect(response.status()).toBe(Number(row.expectedStatus));
    });
  });
});
