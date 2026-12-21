import React from 'react';
import { ArrowRight, Printer, X } from 'lucide-react';
import type {
  Language,
  PartnerBalance,
  SuggestedTransfer,
  Trip,
} from '../types';
import { resolveTitle, translations } from '../i18n/translations';
import { formatMoney, formatOriginalAmount } from '../lib/calc';

interface PrintReportViewProps {
  trip: Trip;
  balances: PartnerBalance[];
  transfers: SuggestedTransfer[];
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintReportContent: React.FC<{
  trip: Trip;
  balances: PartnerBalance[];
  transfers: SuggestedTransfer[];
  lang: Language;
}> = ({ trip, balances, transfers, lang }) => {
  const t = translations[lang];
  const partnerMap = new Map(trip.partners.map((p) => [p.id, p.name]));
  const catMap = new Map(trip.categories.map((c) => [c.id, c.name]));
  const totalSpentCents = trip.transactions.reduce(
    (acc, tx) => acc + tx.baseTotalCents,
    0
  );
  const avgPerPersonCents =
    trip.partners.length > 0 ? Math.round(totalSpentCents / trip.partners.length) : 0;

  return (
    <div className="space-y-6 bg-white text-slate-900">
      {/* Report Header */}
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
              {resolveTitle(trip, 'reportHeaderTitle', lang)}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{trip.name}</h1>
            {trip.subtitle && (
              <p className="mt-0.5 text-sm text-slate-600">{trip.subtitle}</p>
            )}
          </div>
          <div className="text-right text-xs text-slate-600 space-y-0.5">
            {(trip.startDate || trip.endDate) && (
              <div>
                <span className="font-semibold">{t.print.tripDates}:</span>{' '}
                {trip.startDate || '?'} ~ {trip.endDate || '?'}
              </div>
            )}
            <div>
              <span className="font-semibold">{t.print.baseCurrency}:</span>{' '}
              {trip.baseCurrency}
            </div>
            <div>
              <span className="font-semibold">{t.print.generatedOn}:</span>{' '}
              {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 border border-slate-200">
          <div>
            <div className="text-[11px] text-slate-500">{t.kpi.totalSpent}</div>
            <div className="text-lg font-bold text-slate-900">
              {formatMoney(totalSpentCents, trip.baseCurrency)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">{t.kpi.avgPerPerson}</div>
            <div className="text-lg font-bold text-slate-900">
              {formatMoney(avgPerPersonCents, trip.baseCurrency)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">{t.kpi.transactionsCount}</div>
            <div className="text-lg font-bold text-slate-900">
              {trip.transactions.length}
            </div>
          </div>
        </div>

        {trip.currencyRates.length > 0 && (
          <div className="mt-2.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {t.print.exchangeRatesUsed}:
            </span>{' '}
            {trip.currencyRates
              .map((r) => `1 ${r.code} = ${r.rateToBase} ${trip.baseCurrency}`)
              .join('  •  ')}
          </div>
        )}
      </div>

      {/* Partner Balances Table */}
      <div className="print-break-inside-avoid">
        <h2 className="mb-2 text-base font-bold text-slate-900">
          {resolveTitle(trip, 'balancesTitle', lang)}
        </h2>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-y border-slate-300 bg-slate-50 text-left font-semibold text-slate-700">
              <th className="py-2 px-2">{t.partners.title}</th>
              <th className="py-2 px-2 text-right">{t.partners.paid}</th>
              <th className="py-2 px-2 text-right">{t.partners.share}</th>
              <th className="py-2 px-2 text-right">{t.partners.balance}</th>
              <th className="py-2 px-2 text-right">{t.print.status}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {balances.map((b) => (
              <tr key={b.partnerId}>
                <td className="py-2 px-2 font-semibold text-slate-900">{b.name}</td>
                <td className="py-2 px-2 text-right">
                  {formatMoney(b.totalPaidCents, trip.baseCurrency)}
                </td>
                <td className="py-2 px-2 text-right">
                  {formatMoney(b.totalShareCents, trip.baseCurrency)}
                </td>
                <td
                  className={`py-2 px-2 text-right font-bold ${
                    b.netBalanceCents > 0
                      ? 'text-emerald-700'
                      : b.netBalanceCents < 0
                        ? 'text-rose-700'
                        : 'text-slate-600'
                  }`}
                >
                  {b.netBalanceCents > 0 ? '+' : ''}
                  {formatMoney(b.netBalanceCents, trip.baseCurrency)}
                </td>
                <td className="py-2 px-2 text-right font-medium">
                  {b.netBalanceCents > 0
                    ? t.partners.toGet
                    : b.netBalanceCents < 0
                      ? t.partners.toPay
                      : t.partners.settled}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Settlement Plan */}
      <div className="print-break-inside-avoid">
        <h2 className="mb-2 text-base font-bold text-slate-900">
          {resolveTitle(trip, 'settlementTitle', lang)}
        </h2>
        {transfers.length === 0 && trip.settlements.length === 0 ? (
          <p className="text-xs text-emerald-700">{t.settlement.noTransfersNeeded}</p>
        ) : (
          <div className="space-y-2">
            {transfers.map((tr, i) => (
              <div
                key={`pending-${i}`}
                className="flex items-center justify-between rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-rose-700">
                    {partnerMap.get(tr.fromPartnerId)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-bold text-emerald-700">
                    {partnerMap.get(tr.toPartnerId)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">
                    {formatMoney(tr.amountCents, trip.baseCurrency)}
                  </span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    {t.print.pending}
                  </span>
                </div>
              </div>
            ))}
            {trip.settlements.map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold">
                    {partnerMap.get(st.fromPartnerId)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold">
                    {partnerMap.get(st.toPartnerId)}
                  </span>
                  <span className="text-slate-500">({st.date})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-emerald-800">
                    {formatMoney(st.baseAmountCents, trip.baseCurrency)}
                  </span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                    {t.print.completed}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Itemized Transactions */}
      <div>
        <h2 className="mb-2 text-base font-bold text-slate-900">
          {resolveTitle(trip, 'transactionsTitle', lang)}
        </h2>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-y border-slate-300 bg-slate-50 text-left font-semibold text-slate-700">
              <th className="py-2 px-1.5">{t.transactions.date}</th>
              <th className="py-2 px-1.5">{t.transactions.itemTitle}</th>
              <th className="py-2 px-1.5">{t.transactions.paidBy}</th>
              <th className="py-2 px-1.5">{t.transactions.sharedBy}</th>
              <th className="py-2 px-1.5 text-right">{t.transactions.originalAmount}</th>
              <th className="py-2 px-1.5 text-right">{t.transactions.baseAmount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {[...trip.transactions]
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((tx) => (
                <tr key={tx.id} className="print-break-inside-avoid">
                  <td className="whitespace-nowrap py-2 px-1.5 text-slate-600">
                    {tx.date}
                  </td>
                  <td className="py-2 px-1.5">
                    <div className="font-medium text-slate-900">{tx.title}</div>
                    <div className="text-[10px] text-slate-500">
                      {catMap.get(tx.categoryId) ?? ''}
                      {tx.notes ? ` • ${tx.notes}` : ''}
                    </div>
                  </td>
                  <td className="whitespace-nowrap py-2 px-1.5 font-medium">
                    {partnerMap.get(tx.paidByPartnerId)}
                  </td>
                  <td className="py-2 px-1.5 text-slate-600">
                    {tx.splits
                      .map((s) => partnerMap.get(s.partnerId) ?? s.partnerId)
                      .join(', ')}
                  </td>
                  <td className="whitespace-nowrap py-2 px-1.5 text-right text-slate-600">
                    {tx.originalCurrency !== trip.baseCurrency
                      ? `${formatOriginalAmount(tx.originalAmount, tx.originalCurrency)} (@${tx.exchangeRate})`
                      : '—'}
                  </td>
                  <td className="whitespace-nowrap py-2 px-1.5 text-right font-semibold text-slate-900">
                    {formatMoney(tx.baseTotalCents, trip.baseCurrency)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const PrintReportModal: React.FC<PrintReportViewProps> = ({
  trip,
  balances,
  transfers,
  lang,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;
  const t = translations[lang].print;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5">
          <h3 className="text-base font-semibold text-slate-900">{t.previewTitle}</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" />
              {t.printNow}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Preview Paper */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-6">
          <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <PrintReportContent
              trip={trip}
              balances={balances}
              transfers={transfers}
              lang={lang}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
