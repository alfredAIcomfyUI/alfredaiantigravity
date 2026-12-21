import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Trash2,
  Undo2,
  UserPlus,
} from 'lucide-react';
import type {
  Language,
  PartnerBalance,
  SuggestedTransfer,
  TitleKey,
  Trip,
} from '../types';
import { resolveTitle, translations } from '../i18n/translations';
import { formatMoney } from '../lib/calc';
import { EditableTitle } from './EditableTitle';

interface BalancesAndSettlementProps {
  trip: Trip;
  balances: PartnerBalance[];
  transfers: SuggestedTransfer[];
  lang: Language;
  onUpdateTitle: (key: TitleKey, value: string) => void;
  onAddPartner: (name: string) => void;
  onRenamePartner: (partnerId: string, newName: string) => void;
  onRemovePartner: (partnerId: string) => void;
  onMarkTransferPaid: (transfer: SuggestedTransfer) => void;
  onUndoSettlement: (settlementId: string) => void;
}

export const BalancesAndSettlement: React.FC<BalancesAndSettlementProps> = ({
  trip,
  balances,
  transfers,
  lang,
  onUpdateTitle,
  onAddPartner,
  onRenamePartner,
  onRemovePartner,
  onMarkTransferPaid,
  onUndoSettlement,
}) => {
  const tp = translations[lang].partners;
  const ts = translations[lang].settlement;

  const [newPartnerName, setNewPartnerName] = useState('');
  const partnerMap = new Map(trip.partners.map((p) => [p.id, p]));

  const isPartnerInUse = (partnerId: string) => {
    const inTx = trip.transactions.some(
      (tx) =>
        tx.paidByPartnerId === partnerId ||
        tx.splits.some((s) => s.partnerId === partnerId)
    );
    const inSettlement = trip.settlements.some(
      (st) => st.fromPartnerId === partnerId || st.toPartnerId === partnerId
    );
    return inTx || inSettlement;
  };

  const handleAddPartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPartnerName.trim();
    if (!trimmed) return;
    onAddPartner(trimmed);
    setNewPartnerName('');
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-12">
      {/* Partner Balances Card */}
      <div className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <EditableTitle
            value={resolveTitle(trip, 'balancesTitle', lang)}
            onSave={(val) => onUpdateTitle('balancesTitle', val)}
            as="h2"
            className="text-base font-bold text-slate-900"
          />

          {/* Quick Add Partner */}
          <form onSubmit={handleAddPartnerSubmit} className="flex w-full items-center gap-1.5 sm:w-auto">
            <input
              type="text"
              value={newPartnerName}
              onChange={(e) => setNewPartnerName(e.target.value)}
              placeholder={tp.partnerNamePlaceholder}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none sm:w-44 sm:flex-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:py-1.5"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{tp.addPartner}</span>
            </button>
          </form>
        </div>

        {balances.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{tp.noPartners}</p>
        ) : (
          <>
            {/* Mobile Partner Balance Cards */}
            <div className="space-y-2.5 md:hidden">
              {balances.map((b) => {
                const inUse = isPartnerInUse(b.partnerId);
                return (
                  <div
                    key={b.partnerId}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: b.color }}
                        >
                          {b.name.slice(0, 1).toUpperCase()}
                        </span>
                        <EditableTitle
                          value={b.name}
                          onSave={(val) => {
                            if (val) onRenamePartner(b.partnerId, val);
                          }}
                          as="span"
                          className="truncate font-semibold text-slate-900"
                          inputClassName="w-32 text-sm font-semibold"
                        />
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {b.netBalanceCents > 0 ? (
                          <div className="text-right">
                            <div className="text-sm font-bold text-emerald-600">
                              +{formatMoney(b.netBalanceCents, trip.baseCurrency)}
                            </div>
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                              {tp.toGet}
                            </span>
                          </div>
                        ) : b.netBalanceCents < 0 ? (
                          <div className="text-right">
                            <div className="text-sm font-bold text-rose-600">
                              {formatMoney(b.netBalanceCents, trip.baseCurrency)}
                            </div>
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                              {tp.toPay}
                            </span>
                          </div>
                        ) : (
                          <span className="rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-medium text-slate-600">
                            {tp.settled}
                          </span>
                        )}

                        {!inUse && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(tp.removeConfirm)) {
                                onRemovePartner(b.partnerId);
                              }
                            }}
                            className="rounded p-1.5 text-slate-400 active:bg-red-50 active:text-red-600"
                            title={tp.removeConfirm}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-2 text-xs">
                      <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5">
                        <span className="text-slate-400">{tp.paid}</span>
                        <span className="font-semibold text-slate-800">
                          {formatMoney(b.totalPaidCents, trip.baseCurrency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5">
                        <span className="text-slate-400">{tp.share}</span>
                        <span className="font-semibold text-slate-700">
                          {formatMoney(b.totalShareCents, trip.baseCurrency)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="pb-2.5 pr-3">{tp.title}</th>
                    <th className="pb-2.5 px-2 text-right">{tp.paid}</th>
                    <th className="pb-2.5 px-2 text-right">{tp.share}</th>
                    <th className="pb-2.5 pl-2 text-right">{tp.balance}</th>
                    <th className="pb-2.5 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {balances.map((b) => {
                    const inUse = isPartnerInUse(b.partnerId);
                    return (
                      <tr key={b.partnerId} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                              style={{ backgroundColor: b.color }}
                            >
                              {b.name.slice(0, 1).toUpperCase()}
                            </span>
                            <EditableTitle
                              value={b.name}
                              onSave={(val) => {
                                if (val) onRenamePartner(b.partnerId, val);
                              }}
                              as="span"
                              className="font-medium text-slate-900"
                              inputClassName="w-36 text-sm font-medium"
                            />
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right font-medium text-slate-700">
                          {formatMoney(b.totalPaidCents, trip.baseCurrency)}
                        </td>
                        <td className="py-3 px-2 text-right text-slate-600">
                          {formatMoney(b.totalShareCents, trip.baseCurrency)}
                        </td>
                        <td className="py-3 pl-2 text-right">
                          {b.netBalanceCents > 0 ? (
                            <div className="inline-flex flex-col items-end">
                              <span className="font-bold text-emerald-600">
                                +{formatMoney(b.netBalanceCents, trip.baseCurrency)}
                              </span>
                              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                {tp.toGet}
                              </span>
                            </div>
                          ) : b.netBalanceCents < 0 ? (
                            <div className="inline-flex flex-col items-end">
                              <span className="font-bold text-rose-600">
                                {formatMoney(b.netBalanceCents, trip.baseCurrency)}
                              </span>
                              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                                {tp.toPay}
                              </span>
                            </div>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                              {tp.settled}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pl-1 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (inUse) {
                                window.alert(tp.cannotRemoveInUse);
                                return;
                              }
                              if (window.confirm(tp.removeConfirm)) {
                                onRemovePartner(b.partnerId);
                              }
                            }}
                            className={`rounded p-1 ${
                              inUse
                                ? 'cursor-not-allowed text-slate-200'
                                : 'text-slate-400 hover:bg-red-50 hover:text-red-600'
                            }`}
                            title={inUse ? tp.cannotRemoveInUse : tp.removeConfirm}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Post-Trip Settlement Card */}
      <div className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 flex flex-col justify-between">
        <div>
          <div className="mb-4">
            <EditableTitle
              value={resolveTitle(trip, 'settlementTitle', lang)}
              onSave={(val) => onUpdateTitle('settlementTitle', val)}
              as="h2"
              className="text-base font-bold text-slate-900"
            />
            <p className="mt-0.5 text-xs text-slate-500">{ts.suggestedTransfers}</p>
          </div>

          {transfers.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
              <p className="text-sm font-semibold text-emerald-900">
                {ts.noTransfersNeeded}
              </p>
              <p className="mt-1 text-xs text-emerald-700">{ts.allBalancedDesc}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {transfers.map((tr, idx) => {
                const from = partnerMap.get(tr.fromPartnerId);
                const to = partnerMap.get(tr.toPartnerId);
                return (
                  <div
                    key={`${tr.fromPartnerId}-${tr.toPartnerId}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-rose-700">
                        {from?.name ?? tr.fromPartnerId}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 shadow-2xs">
                        {ts.pays}
                        <ArrowRight className="h-3 w-3" />
                      </span>
                      <span className="font-semibold text-emerald-700">
                        {to?.name ?? tr.toPartnerId}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-slate-900">
                        {formatMoney(tr.amountCents, trip.baseCurrency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onMarkTransferPaid(tr)}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
                      >
                        {ts.markAsPaid}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recorded Settlements History */}
          {trip.settlements.length > 0 && (
            <div className="mt-5 border-t border-slate-200 pt-4">
              <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {ts.recordedSettlements} ({trip.settlements.length})
              </h4>
              <div className="space-y-2">
                {trip.settlements.map((st) => {
                  const from = partnerMap.get(st.fromPartnerId);
                  const to = partnerMap.get(st.toPartnerId);
                  return (
                    <div
                      key={st.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50/40 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span className="font-medium">{from?.name}</span>
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                        <span className="font-medium">{to?.name}</span>
                        <span className="text-slate-400">({st.date})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-emerald-800">
                          {formatMoney(st.baseAmountCents, trip.baseCurrency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUndoSettlement(st.id)}
                          className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-slate-500 hover:bg-white hover:text-slate-800"
                          title={ts.undo}
                        >
                          <Undo2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
