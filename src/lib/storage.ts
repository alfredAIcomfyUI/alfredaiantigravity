import type { Category, Language, Trip } from '../types';
import {
  calculatePartnerBalances,
  calculateSuggestedTransfers,
  computeSplits,
  formatMoney,
  formatOriginalAmount,
  toBaseCents,
} from './calc';
import { resolveTitle, translations } from '../i18n/translations';

const STORAGE_KEY = 'tripsplit_dashboard_state_v1';

export interface AppState {
  language: Language;
  activeTripId: string;
  trips: Trip[];
}

export const PARTNER_COLORS = [
  '#2563eb',
  '#059669',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
  '#4f46e5',
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-food', name: 'Food & Dining / 餐飲', color: '#f97316' },
  { id: 'cat-lodging', name: 'Hotel & Lodging / 住宿', color: '#3b82f6' },
  { id: 'cat-transport', name: 'Transport / 交通', color: '#10b981' },
  { id: 'cat-activity', name: 'Activities / 門票活動', color: '#8b5cf6' },
  { id: 'cat-shopping', name: 'Shopping / 購物', color: '#ec4899' },
  { id: 'cat-other', name: 'Other / 其他', color: '#64748b' },
];

export function createSampleTrip(): Trip {
  const jpyRate = 0.052;
  const usdRate = 7.8;

  const t1Base = toBaseCents(48000, jpyRate); // ¥48,000 -> HK$2,496.00
  const t2Base = toBaseCents(16500, jpyRate); // ¥16,500 -> HK$858.00
  const t3Base = toBaseCents(120, usdRate); // US$120 -> HK$936.00
  const t4Base = toBaseCents(22000, jpyRate); // ¥22,000 -> HK$1,144.00

  return {
    id: 'trip-tokyo-sample',
    name: 'Tokyo Autumn Trip 2026',
    subtitle: '5 Days Tokyo & Hakone — Friends Getaway',
    startDate: '2026-11-12',
    endDate: '2026-11-16',
    baseCurrency: 'HKD',
    currencyRates: [
      { code: 'JPY', rateToBase: jpyRate },
      { code: 'USD', rateToBase: usdRate },
      { code: 'TWD', rateToBase: 0.24 },
    ],
    customTitles: {},
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    partners: [
      { id: 'p-alex', name: 'Alex', color: PARTNER_COLORS[0] },
      { id: 'p-bella', name: 'Bella', color: PARTNER_COLORS[1] },
      { id: 'p-chris', name: 'Chris', color: PARTNER_COLORS[2] },
      { id: 'p-diana', name: 'Diana', color: PARTNER_COLORS[3] },
    ],
    transactions: [
      {
        id: 'tx-1',
        title: 'Shinjuku Boutique Hotel (2 Nights)',
        categoryId: 'cat-lodging',
        date: '2026-11-12',
        originalCurrency: 'JPY',
        originalAmount: 48000,
        exchangeRate: jpyRate,
        baseTotalCents: t1Base,
        paidByPartnerId: 'p-alex',
        splitType: 'equal',
        splits: computeSplits(t1Base, 'equal', [
          { partnerId: 'p-alex' },
          { partnerId: 'p-bella' },
          { partnerId: 'p-chris' },
          { partnerId: 'p-diana' },
        ]),
        notes: 'Paid at check-in via credit card',
      },
      {
        id: 'tx-2',
        title: 'Shibuya Izakaya Welcome Dinner',
        categoryId: 'cat-food',
        date: '2026-11-12',
        originalCurrency: 'JPY',
        originalAmount: 16500,
        exchangeRate: jpyRate,
        baseTotalCents: t2Base,
        paidByPartnerId: 'p-bella',
        splitType: 'equal',
        splits: computeSplits(t2Base, 'equal', [
          { partnerId: 'p-alex' },
          { partnerId: 'p-bella' },
          { partnerId: 'p-chris' },
          { partnerId: 'p-diana' },
        ]),
      },
      {
        id: 'tx-3',
        title: 'Airport Express & Pocket Wi-Fi',
        categoryId: 'cat-transport',
        date: '2026-11-13',
        originalCurrency: 'USD',
        originalAmount: 120,
        exchangeRate: usdRate,
        baseTotalCents: t3Base,
        paidByPartnerId: 'p-chris',
        splitType: 'equal',
        splits: computeSplits(t3Base, 'equal', [
          { partnerId: 'p-alex' },
          { partnerId: 'p-bella' },
          { partnerId: 'p-chris' },
        ]),
        notes: 'Diana arrived on a separate flight',
      },
      {
        id: 'tx-4',
        title: 'Hakone Ropeway & Onsen Day Pass',
        categoryId: 'cat-activity',
        date: '2026-11-14',
        originalCurrency: 'JPY',
        originalAmount: 22000,
        exchangeRate: jpyRate,
        baseTotalCents: t4Base,
        paidByPartnerId: 'p-diana',
        splitType: 'shares',
        splits: computeSplits(t4Base, 'shares', [
          { partnerId: 'p-alex', rawValue: 1 },
          { partnerId: 'p-bella', rawValue: 1 },
          { partnerId: 'p-chris', rawValue: 1 },
          { partnerId: 'p-diana', rawValue: 2 },
        ]),
        notes: 'Diana upgraded to private onsen (2 shares)',
      },
    ],
    settlements: [],
    createdAt: new Date().toISOString(),
  };
}

export function createBlankTrip(name: string, baseCurrency = 'HKD'): Trip {
  return {
    id: `trip-${Date.now()}`,
    name,
    subtitle: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    baseCurrency,
    currencyRates: [
      { code: 'USD', rateToBase: baseCurrency === 'USD' ? 1 : 7.8 },
      { code: 'JPY', rateToBase: baseCurrency === 'JPY' ? 1 : 0.052 },
      { code: 'EUR', rateToBase: baseCurrency === 'EUR' ? 1 : 8.4 },
    ].filter((r) => r.code !== baseCurrency),
    customTitles: {},
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    partners: [
      { id: `p-${Date.now()}-1`, name: 'Partner A', color: PARTNER_COLORS[0] },
      { id: `p-${Date.now()}-2`, name: 'Partner B', color: PARTNER_COLORS[1] },
    ],
    transactions: [],
    settlements: [],
    createdAt: new Date().toISOString(),
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.trips) && parsed.trips.length > 0) {
        return {
          language: parsed.language === 'zh-Hant' ? 'zh-Hant' : 'en',
          activeTripId: parsed.trips.some((t) => t.id === parsed.activeTripId)
            ? parsed.activeTripId
            : parsed.trips[0].id,
          trips: parsed.trips,
        };
      }
    }
  } catch {
    // Fallback to sample state
  }

  const sample = createSampleTrip();
  return {
    language: 'en',
    activeTripId: sample.id,
    trips: [sample],
  };
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function exportTripToCsv(trip: Trip): string {
  const partnerMap = new Map(trip.partners.map((p) => [p.id, p.name]));
  const catMap = new Map(trip.categories.map((c) => [c.id, c.name]));

  const headers = [
    'Date',
    'Title',
    'Category',
    'Paid By',
    'Original Currency',
    'Original Amount',
    'Exchange Rate',
    `Base Amount (${trip.baseCurrency})`,
    'Split Type',
    'Shared By',
    'Notes',
  ];

  const escapeCsv = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const rows = trip.transactions.map((tx) => {
    const sharedBy = tx.splits
      .map(
        (s) =>
          `${partnerMap.get(s.partnerId) ?? s.partnerId} (${(s.baseAmountCents / 100).toFixed(2)})`
      )
      .join('; ');
    return [
      tx.date,
      tx.title,
      catMap.get(tx.categoryId) ?? tx.categoryId,
      partnerMap.get(tx.paidByPartnerId) ?? tx.paidByPartnerId,
      tx.originalCurrency,
      String(tx.originalAmount),
      String(tx.exchangeRate),
      (tx.baseTotalCents / 100).toFixed(2),
      tx.splitType,
      sharedBy,
      tx.notes ?? '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  // Add BOM for Excel UTF-8 Traditional Chinese compatibility
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

export function buildTextSummary(trip: Trip, lang: Language): string {
  const t = translations[lang];
  const balances = calculatePartnerBalances(trip);
  const transfers = calculateSuggestedTransfers(balances);
  const partnerMap = new Map(trip.partners.map((p) => [p.id, p.name]));
  const totalSpent = trip.transactions.reduce((acc, tx) => acc + tx.baseTotalCents, 0);

  const lines: string[] = [];
  lines.push(`=== ${resolveTitle(trip, 'reportHeaderTitle', lang)} ===`);
  lines.push(`${trip.name}${trip.subtitle ? ` — ${trip.subtitle}` : ''}`);
  if (trip.startDate || trip.endDate) {
    lines.push(`${t.print.tripDates}: ${trip.startDate || '?'} ~ ${trip.endDate || '?'}`);
  }
  lines.push(`${t.kpi.totalSpent}: ${formatMoney(totalSpent, trip.baseCurrency)}`);
  lines.push('');

  lines.push(`--- ${resolveTitle(trip, 'balancesTitle', lang)} ---`);
  for (const b of balances) {
    const status =
      b.netBalanceCents > 0
        ? `${t.partners.toGet} +${formatMoney(b.netBalanceCents, trip.baseCurrency)}`
        : b.netBalanceCents < 0
          ? `${t.partners.toPay} ${formatMoney(Math.abs(b.netBalanceCents), trip.baseCurrency)}`
          : t.partners.settled;
    lines.push(
      `• ${b.name}: ${t.partners.paid} ${formatMoney(b.totalPaidCents, trip.baseCurrency)} | ${t.partners.share} ${formatMoney(b.totalShareCents, trip.baseCurrency)} => ${status}`
    );
  }
  lines.push('');

  lines.push(`--- ${resolveTitle(trip, 'settlementTitle', lang)} ---`);
  if (transfers.length === 0) {
    lines.push(t.settlement.noTransfersNeeded);
  } else {
    for (const tr of transfers) {
      const fromName = partnerMap.get(tr.fromPartnerId) ?? tr.fromPartnerId;
      const toName = partnerMap.get(tr.toPartnerId) ?? tr.toPartnerId;
      lines.push(
        `→ ${fromName} ${t.settlement.pays} ${toName}: ${formatMoney(tr.amountCents, trip.baseCurrency)}`
      );
    }
  }
  lines.push('');

  lines.push(`--- ${resolveTitle(trip, 'transactionsTitle', lang)} (${trip.transactions.length}) ---`);
  for (const tx of trip.transactions) {
    const payer = partnerMap.get(tx.paidByPartnerId) ?? tx.paidByPartnerId;
    const orig =
      tx.originalCurrency !== trip.baseCurrency
        ? ` (${formatOriginalAmount(tx.originalAmount, tx.originalCurrency)} @ ${tx.exchangeRate})`
        : '';
    lines.push(
      `• [${tx.date}] ${tx.title} — ${formatMoney(tx.baseTotalCents, trip.baseCurrency)}${orig} (${t.transactions.paidBy}: ${payer})`
    );
  }

  return lines.join('\n');
}
