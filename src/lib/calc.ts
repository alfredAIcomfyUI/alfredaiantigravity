import type {
  PartnerBalance,
  SplitType,
  SuggestedTransfer,
  TransactionSplit,
  Trip,
} from '../types';

/**
 * Convert an amount in original currency to integer cents in base currency.
 */
export function toBaseCents(originalAmount: number, exchangeRate: number): number {
  if (!Number.isFinite(originalAmount) || !Number.isFinite(exchangeRate)) return 0;
  return Math.round(originalAmount * exchangeRate * 100);
}

/**
 * Distribute `totalCents` across items proportionally to `weights` using the
 * largest-remainder method so that the sum of returned integers equals `totalCents` exactly.
 */
function distributeByWeights(totalCents: number, weights: number[]): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const totalWeight = weights.reduce((acc, w) => acc + Math.max(0, w), 0);

  if (totalWeight <= 0) {
    // Fallback to equal split if weights sum to 0
    const base = Math.floor(totalCents / n);
    let rem = totalCents - base * n;
    return weights.map(() => {
      if (rem > 0) {
        rem -= 1;
        return base + 1;
      }
      return base;
    });
  }

  const exacts = weights.map((w) => (Math.max(0, w) / totalWeight) * totalCents);
  const floors = exacts.map((v) => Math.floor(v));
  let remainder = totalCents - floors.reduce((a, b) => a + b, 0);

  const remainders = exacts
    .map((v, idx) => ({ idx, frac: v - floors[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  for (let i = 0; i < remainder; i++) {
    floors[remainders[i % n].idx] += 1;
  }

  return floors;
}

export interface SplitInput {
  partnerId: string;
  rawValue?: number;
}

/**
 * Compute cent-accurate base-currency splits for a transaction.
 * Guarantees sum(result.baseAmountCents) === baseTotalCents whenever inputs.length > 0.
 */
export function computeSplits(
  baseTotalCents: number,
  splitType: SplitType,
  inputs: SplitInput[]
): TransactionSplit[] {
  if (inputs.length === 0) return [];

  if (splitType === 'equal') {
    const weights = inputs.map(() => 1);
    const allocated = distributeByWeights(baseTotalCents, weights);
    return inputs.map((inp, i) => ({
      partnerId: inp.partnerId,
      baseAmountCents: allocated[i],
    }));
  }

  // For 'exact', 'percent', and 'shares', distribute proportionally to rawValue
  // so that even after multi-currency conversion, shares always sum exactly to baseTotalCents.
  const weights = inputs.map((inp) => Math.max(0, Number(inp.rawValue ?? 0)));
  const allocated = distributeByWeights(baseTotalCents, weights);

  return inputs.map((inp, i) => ({
    partnerId: inp.partnerId,
    rawValue: Number(inp.rawValue ?? 0),
    baseAmountCents: allocated[i],
  }));
}

/**
 * Calculate each partner's total paid, total share, settlements, and net balance.
 * Positive netBalanceCents = To Get (owed money).
 * Negative netBalanceCents = To Pay (owes money).
 */
export function calculatePartnerBalances(trip: Trip): PartnerBalance[] {
  const map = new Map<string, PartnerBalance>();

  for (const p of trip.partners) {
    map.set(p.id, {
      partnerId: p.id,
      name: p.name,
      color: p.color,
      totalPaidCents: 0,
      totalShareCents: 0,
      settlementsPaidCents: 0,
      settlementsReceivedCents: 0,
      netBalanceCents: 0,
    });
  }

  for (const tx of trip.transactions) {
    const payer = map.get(tx.paidByPartnerId);
    if (payer) {
      payer.totalPaidCents += tx.baseTotalCents;
    }
    for (const s of tx.splits) {
      const member = map.get(s.partnerId);
      if (member) {
        member.totalShareCents += s.baseAmountCents;
      }
    }
  }

  for (const st of trip.settlements) {
    const from = map.get(st.fromPartnerId);
    const to = map.get(st.toPartnerId);
    if (from) from.settlementsPaidCents += st.baseAmountCents;
    if (to) to.settlementsReceivedCents += st.baseAmountCents;
  }

  const results: PartnerBalance[] = [];
  for (const b of map.values()) {
    b.netBalanceCents =
      b.totalPaidCents -
      b.totalShareCents +
      b.settlementsPaidCents -
      b.settlementsReceivedCents;
    results.push(b);
  }

  return results;
}

/**
 * Greedy minimum-transfer debt simplification algorithm.
 * Matches largest debtor with largest creditor until all balances settle to 0.
 */
export function calculateSuggestedTransfers(
  balances: PartnerBalance[]
): SuggestedTransfer[] {
  const creditors = balances
    .filter((b) => b.netBalanceCents > 0)
    .map((b) => ({ partnerId: b.partnerId, amount: b.netBalanceCents }));

  const debtors = balances
    .filter((b) => b.netBalanceCents < 0)
    .map((b) => ({ partnerId: b.partnerId, amount: -b.netBalanceCents }));

  const transfers: SuggestedTransfer[] = [];

  while (creditors.length > 0 && debtors.length > 0) {
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    const creditor = creditors[0];
    const debtor = debtors[0];
    const transferAmount = Math.min(creditor.amount, debtor.amount);

    if (transferAmount > 0) {
      transfers.push({
        fromPartnerId: debtor.partnerId,
        toPartnerId: creditor.partnerId,
        amountCents: transferAmount,
      });
    }

    creditor.amount -= transferAmount;
    debtor.amount -= transferAmount;

    if (creditor.amount === 0) creditors.shift();
    if (debtor.amount === 0) debtors.shift();
  }

  return transfers;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  HKD: 'HK$',
  USD: 'US$',
  TWD: 'NT$',
  JPY: '¥',
  EUR: '€',
  GBP: '£',
  CNY: '¥',
  KRW: '₩',
  THB: '฿',
  SGD: 'S$',
  AUD: 'A$',
  CAD: 'C$',
  CHF: 'CHF ',
  MYR: 'RM',
};

export function getCurrencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code.toUpperCase()] ?? `${code.toUpperCase()} `;
}

export function formatMoney(cents: number, currency: string): string {
  const sign = cents < 0 ? '-' : '';
  const absVal = Math.abs(cents) / 100;
  const formatted = absVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${getCurrencySymbol(currency)}${formatted}`;
}

export function formatOriginalAmount(amount: number, currency: string): string {
  const isZeroDecimal = ['JPY', 'KRW', 'TWD'].includes(currency.toUpperCase());
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: isZeroDecimal && Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${getCurrencySymbol(currency)}${formatted}`;
}
