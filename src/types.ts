export type Language = 'en' | 'zh-Hant';

export interface CustomTitles {
  appTitle?: string;
  overviewTitle?: string;
  chartsTitle?: string;
  balancesTitle?: string;
  settlementTitle?: string;
  transactionsTitle?: string;
  reportHeaderTitle?: string;
}

export type TitleKey = keyof CustomTitles;

export interface CurrencyRate {
  code: string;
  rateToBase: number; // 1 unit of `code` = `rateToBase` units of `baseCurrency`
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Partner {
  id: string;
  name: string;
  color: string;
}

export type SplitType = 'equal' | 'exact' | 'percent' | 'shares';

export interface TransactionSplit {
  partnerId: string;
  rawValue?: number; // original currency exact amount, percentage (0-100), or share weight
  baseAmountCents: number;
}

export interface Transaction {
  id: string;
  title: string;
  categoryId: string;
  date: string; // YYYY-MM-DD
  originalCurrency: string;
  originalAmount: number;
  exchangeRate: number;
  baseTotalCents: number;
  paidByPartnerId: string;
  splitType: SplitType;
  splits: TransactionSplit[];
  notes?: string;
}

export interface Settlement {
  id: string;
  fromPartnerId: string;
  toPartnerId: string;
  baseAmountCents: number;
  date: string;
  notes?: string;
}

export interface Trip {
  id: string;
  name: string;
  subtitle?: string;
  startDate?: string;
  endDate?: string;
  baseCurrency: string;
  currencyRates: CurrencyRate[];
  customTitles: CustomTitles;
  categories: Category[];
  partners: Partner[];
  transactions: Transaction[];
  settlements: Settlement[];
  createdAt: string;
}

export interface PartnerBalance {
  partnerId: string;
  name: string;
  color: string;
  totalPaidCents: number;
  totalShareCents: number;
  settlementsPaidCents: number;
  settlementsReceivedCents: number;
  netBalanceCents: number; // > 0 means To Get, < 0 means To Pay
}

export interface SuggestedTransfer {
  fromPartnerId: string;
  toPartnerId: string;
  amountCents: number;
}
