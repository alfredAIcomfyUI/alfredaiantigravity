import React from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CopyPlus,
  Plane,
  Plus,
  Receipt,
  Trash2,
  Users,
} from 'lucide-react';
import type { Language, Trip } from '../types';
import { translations } from '../i18n/translations';
import {
  calculatePartnerBalances,
  calculateSuggestedTransfers,
  formatMoney,
} from '../lib/calc';

interface AllTripsOverviewProps {
  trips: Trip[];
  activeTripId: string;
  lang: Language;
  onSelectTrip: (tripId: string) => void;
  onNewTrip: () => void;
  onDuplicateTrip: (tripId: string) => void;
  onDeleteTrip: (tripId: string) => void;
}

export const AllTripsOverview: React.FC<AllTripsOverviewProps> = ({
  trips,
  activeTripId,
  lang,
  onSelectTrip,
  onNewTrip,
  onDuplicateTrip,
  onDeleteTrip,
}) => {
  const t = translations[lang];
  const tm = t.multiTrip;

  const tripStats = trips.map((trip) => {
    const balances = calculatePartnerBalances(trip);
    const transfers = calculateSuggestedTransfers(balances);
    const totalSpentCents = trip.transactions.reduce(
      (acc, tx) => acc + tx.baseTotalCents,
      0
    );
    const outstandingCents = transfers.reduce(
      (acc, tr) => acc + tr.amountCents,
      0
    );
    return { trip, totalSpentCents, outstandingCents };
  });

  const unsettledTripsCount = tripStats.filter((s) => s.outstandingCents > 0).length;
  const totalTxCount = trips.reduce((acc, tr) => acc + tr.transactions.length, 0);

  return (
    <div className="space-y-5">
      {/* Portfolio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {tm.portfolioTitle}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {tm.portfolioSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onNewTrip}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          {tm.createNewTrip}
        </button>
      </div>

      {/* Portfolio KPIs */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 sm:text-xs">
            {tm.totalTrips}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {trips.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 sm:text-xs">
            {tm.activeUnsettled}
          </div>
          <div
            className={`mt-1 text-xl font-extrabold sm:text-2xl ${
              unsettledTripsCount > 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {unsettledTripsCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 sm:text-xs">
            {tm.totalExpensesCount}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {totalTxCount}
          </div>
        </div>
      </div>

      {/* Trips Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tripStats.map(({ trip, totalSpentCents, outstandingCents }) => {
          const isCurrent = trip.id === activeTripId;
          const isSettled = outstandingCents === 0;
          return (
            <div
              key={trip.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-all sm:p-5 ${
                isCurrent
                  ? 'border-blue-400 ring-2 ring-blue-500/15'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Plane className="h-4 w-4 shrink-0 text-blue-600" />
                      <h3 className="truncate text-base font-bold text-slate-900">
                        {trip.name}
                      </h3>
                    </div>
                    {trip.subtitle && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {trip.subtitle}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {trip.baseCurrency}
                  </span>
                </div>

                {(trip.startDate || trip.endDate) && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {trip.startDate || '?'} → {trip.endDate || '?'}
                    </span>
                  </div>
                )}

                {/* Partners Pills */}
                <div className="mt-3 flex flex-wrap gap-1">
                  {trip.partners.map((p) => (
                    <span
                      key={p.id}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                      {p.name}
                    </span>
                  ))}
                </div>

                {/* Amounts */}
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
                  <div>
                    <div className="text-[11px] text-slate-500">{t.kpi.totalSpent}</div>
                    <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                      {formatMoney(totalSpentCents, trip.baseCurrency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">
                      {t.kpi.outstandingToSettle}
                    </div>
                    <div
                      className={`mt-0.5 text-sm font-extrabold ${
                        isSettled ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isSettled ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.kpi.allSettled}
                        </span>
                      ) : (
                        formatMoney(outstandingCents, trip.baseCurrency)
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {trip.partners.length} {tm.partnersUnit}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Receipt className="h-3.5 w-3.5" />
                    {trip.transactions.length} {tm.txUnit}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onSelectTrip(trip.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <span>{tm.openTrip}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onDuplicateTrip(trip.id)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                  title={tm.duplicateTrip}
                >
                  <CopyPlus className="h-4 w-4" />
                </button>

                {trips.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.settingsModal.deleteTripConfirm)) {
                        onDeleteTrip(trip.id);
                      }
                    }}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    title={t.settingsModal.deleteTrip}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Add New Trip Card */}
        <button
          type="button"
          onClick={onNewTrip}
          className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-6 text-slate-500 transition-colors hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100">
            <Plus className="h-6 w-6" />
          </div>
          <span className="text-sm font-semibold">{tm.createNewTrip}</span>
        </button>
      </div>
    </div>
  );
};
