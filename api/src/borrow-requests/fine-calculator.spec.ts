import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-01-10T00:00:00.000Z');
    const returned = new Date('2026-01-10T00:00:00.000Z');

    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges for each day late', () => {
    const due = new Date('2026-01-10T00:00:00.000Z');
    const returned = new Date('2026-01-13T00:00:00.000Z');

    expect(calculateFine(due, returned)).toBe(30);
  });

  it('returns 0 when a book is returned before its due date', () => {
    const due = new Date('2026-01-10T00:00:00.000Z');
    const returned = new Date('2026-01-08T00:00:00.000Z');

    expect(calculateFine(due, returned)).toBe(0);
  });

  it('rounds a partial late day up to one chargeable day', () => {
    const due = new Date('2026-01-10T00:00:00.000Z');
    const returned = new Date('2026-01-10T01:00:00.000Z');

    expect(calculateFine(due, returned)).toBe(10);
  });
});
