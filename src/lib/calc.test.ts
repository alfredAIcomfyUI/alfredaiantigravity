import { describe, expect, it } from 'vitest';
import {
  calculatePartnerBalances,
  calculateSuggestedTransfers,
  computeSplits,
  toBaseCents,
} from './calc';
import type { Trip } from '../types';

function makeBaseTrip(): Trip {
  return {
    id: 'trip-1',
    name: 'Tokyo Trip',
    baseCurrency: 'HKD',
    currencyRates: [{ code: 'JPY', rateToBase: 0.052 }],
    customTitles: {},
    categories: [{ id: 'cat-food', name: 'Food', color: '#f97316' }],
    partners: [
      { id: 'p1', name: 'Alice', color: '#3b82f6' },
      { id: 'p2', name: 'Bob', color: '#10b981' },
      { id: 'p3', name: 'Charlie', color: '#f59e0b' },
    ],
    transactions: [],
    settlements: [],
    createdAt: '2026-01-01T00:00:00Z',
  };
}

describe('toBaseCents', () => {
  it('converts foreign currency to rounded base cents', () => {
    expect(toBaseCents(10000, 0.052)).toBe(52000); // HK$520.00
    expect(toBaseCents(100, 1)).toBe(10000);
    expect(toBaseCents(33.33, 0.0525)).toBe(175); // 1.749825 -> 175 cents
  });
});

describe('computeSplits', () => {
  it('distributes equal splits with cent remainder accurately', () => {
    const splits = computeSplits(1000, 'equal', [
      { partnerId: 'p1' },
      { partnerId: 'p2' },
      { partnerId: 'p3' },
    ]);
    expect(splits.map((s) => s.baseAmountCents)).toEqual([334, 333, 333]);
    expect(splits.reduce((a, b) => a + b.baseAmountCents, 0)).toBe(1000);
  });

  it('distributes exact splits proportionally after currency conversion', () => {
    // 1000 JPY at 0.052 = 5200 HKD cents, split 600 JPY / 400 JPY
    const splits = computeSplits(5200, 'exact', [
      { partnerId: 'p1', rawValue: 600 },
      { partnerId: 'p2', rawValue: 400 },
    ]);
    expect(splits.map((s) => s.baseAmountCents)).toEqual([3120, 2080]);
  });

  it('distributes percentage splits accurately', () => {
    const splits = computeSplits(10000, 'percent', [
      { partnerId: 'p1', rawValue: 50 },
      { partnerId: 'p2', rawValue: 30 },
      { partnerId: 'p3', rawValue: 20 },
    ]);
    expect(splits.map((s) => s.baseAmountCents)).toEqual([5000, 3000, 2000]);
  });

  it('distributes share weights accurately', () => {
    const splits = computeSplits(1000, 'shares', [
      { partnerId: 'p1', rawValue: 2 },
      { partnerId: 'p2', rawValue: 1 },
    ]);
    expect(splits.map((s) => s.baseAmountCents)).toEqual([667, 333]);
  });
});

describe('calculatePartnerBalances & calculateSuggestedTransfers', () => {
  it('computes net balances summing to zero and minimizes transfers', () => {
    const trip = makeBaseTrip();
    // Alice pays HK$900 equally for Alice, Bob, Charlie (300 each)
    // Bob pays HK$300 equally for Bob and Charlie (150 each)
    trip.transactions = [
      {
        id: 't1',
        title: 'Hotel',
        categoryId: 'cat-food',
        date: '2026-01-02',
        originalCurrency: 'HKD',
        originalAmount: 900,
        exchangeRate: 1,
        baseTotalCents: 90000,
        paidByPartnerId: 'p1',
        splitType: 'equal',
        splits: computeSplits(90000, 'equal', [
          { partnerId: 'p1' },
          { partnerId: 'p2' },
          { partnerId: 'p3' },
        ]),
      },
      {
        id: 't2',
        title: 'Dinner',
        categoryId: 'cat-food',
        date: '2026-01-02',
        originalCurrency: 'HKD',
        originalAmount: 300,
        exchangeRate: 1,
        baseTotalCents: 30000,
        paidByPartnerId: 'p2',
        splitType: 'equal',
        splits: computeSplits(30000, 'equal', [
          { partnerId: 'p2' },
          { partnerId: 'p3' },
        ]),
      },
    ];

    const balances = calculatePartnerBalances(trip);
    const sum = balances.reduce((acc, b) => acc + b.netBalanceCents, 0);
    expect(sum).toBe(0);

    // Alice: paid 900, share 300 => +600
    // Bob: paid 300, share 450 => -150
    // Charlie: paid 0, share 450 => -450
    expect(balances.find((b) => b.partnerId === 'p1')?.netBalanceCents).toBe(60000);
    expect(balances.find((b) => b.partnerId === 'p2')?.netBalanceCents).toBe(-15000);
    expect(balances.find((b) => b.partnerId === 'p3')?.netBalanceCents).toBe(-45000);

    const transfers = calculateSuggestedTransfers(balances);
    expect(transfers).toEqual([
      { fromPartnerId: 'p3', toPartnerId: 'p1', amountCents: 45000 },
      { fromPartnerId: 'p2', toPartnerId: 'p1', amountCents: 15000 },
    ]);
  });

  it('accounts for recorded settlements', () => {
    const trip = makeBaseTrip();
    trip.transactions = [
      {
        id: 't1',
        title: 'Lunch',
        categoryId: 'cat-food',
        date: '2026-01-02',
        originalCurrency: 'HKD',
        originalAmount: 300,
        exchangeRate: 1,
        baseTotalCents: 30000,
        paidByPartnerId: 'p1',
        splitType: 'equal',
        splits: computeSplits(30000, 'equal', [
          { partnerId: 'p1' },
          { partnerId: 'p2' },
        ]),
      },
    ];
    trip.settlements = [
      {
        id: 's1',
        fromPartnerId: 'p2',
        toPartnerId: 'p1',
        baseAmountCents: 15000,
        date: '2026-01-05',
      },
    ];

    const balances = calculatePartnerBalances(trip);
    expect(balances.every((b) => b.netBalanceCents === 0)).toBe(true);
    expect(calculateSuggestedTransfers(balances)).toEqual([]);
  });
});
