import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { Language, TitleKey, Transaction, Trip } from '../types';
import { resolveTitle, translations } from '../i18n/translations';
import { formatMoney, formatOriginalAmount } from '../lib/calc';
import { EditableTitle } from './EditableTitle';

interface TransactionsTableProps {
  trip: Trip;
  lang: Language;
  onUpdateTitle: (key: TitleKey, value: string) => void;
  onAddClick: () => void;
  onEditClick: (tx: Transaction) => void;
  onDeleteClick: (txId: string) => void;
}

export const TransactionsTable: React.FC<TransactionsTableProps> = ({
  trip,
  lang,
  onUpdateTitle,
  onAddClick,
  onEditClick,
  onDeleteClick,
}) => {
  const t = translations[lang].transactions;

  const [search, setSearch] = useState('');
  const [filterPayer, setFilterPayer] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterParticipant, setFilterParticipant] = useState('');

  const partnerMap = useMemo(
    () => new Map(trip.partners.map((p) => [p.id, p])),
    [trip.partners]
  );
  const categoryMap = useMemo(
    () => new Map(trip.categories.map((c) => [c.id, c])),
    [trip.categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...trip.transactions]
      .filter((tx) => {
        if (q && !tx.title.toLowerCase().includes(q) && !(tx.notes ?? '').toLowerCase().includes(q)) {
          return false;
        }
        if (filterPayer && tx.paidByPartnerId !== filterPayer) return false;
        if (filterCategory && tx.categoryId !== filterCategory) return false;
        if (filterParticipant && !tx.splits.some((s) => s.partnerId === filterParticipant)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [trip.transactions, search, filterPayer, filterCategory, filterParticipant]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <EditableTitle
          value={resolveTitle(trip, 'transactionsTitle', lang)}
          onSave={(val) => onUpdateTitle('transactionsTitle', val)}
          as="h2"
          className="text-base font-bold text-slate-900"
        />

        {/* Filters */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-44">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
            <select
              value={filterPayer}
              onChange={(e) => setFilterPayer(e.target.value)}
              className="min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
            >
              <option value="">{t.allPayers}</option>
              {trip.partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={filterParticipant}
              onChange={(e) => setFilterParticipant(e.target.value)}
              className="min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
            >
              <option value="">{t.allParticipants}</option>
              {trip.partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
            >
              <option value="">{t.allCategories}</option>
              {trip.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-600">{t.noTransactions}</p>
          <p className="mt-1 text-xs text-slate-400">{t.addFirstExpense}</p>
          {trip.transactions.length === 0 && (
            <button
              type="button"
              onClick={onAddClick}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              {translations[lang].nav.addExpense}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Card Layout (iPhone-friendly, no horizontal scrolling) */}
          <div className="space-y-3 md:hidden">
            {filtered.map((tx) => {
              const payer = partnerMap.get(tx.paidByPartnerId);
              const cat = categoryMap.get(tx.categoryId);
              const isForeign = tx.originalCurrency !== trip.baseCurrency;

              return (
                <div
                  key={tx.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-400">{tx.date}</div>
                      <div className="font-semibold text-slate-900 leading-snug">
                        {tx.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {cat && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            {cat.name}
                          </span>
                        )}
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                          {t.splitTypes[tx.splitType]}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-bold text-slate-900">
                        {formatMoney(tx.baseTotalCents, trip.baseCurrency)}
                      </div>
                      {isForeign && (
                        <div className="text-[11px] text-slate-500">
                          {formatOriginalAmount(tx.originalAmount, tx.originalCurrency)}{' '}
                          (@{tx.exchangeRate})
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-xs">
                    <div className="space-y-1">
                      {payer && (
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <span className="text-slate-400">{t.paidBy}:</span>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: payer.color }}
                          />
                          <span className="font-semibold">{payer.name}</span>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-slate-400">{t.sharedBy}:</span>
                        {tx.splits.map((s) => {
                          const p = partnerMap.get(s.partnerId);
                          return (
                            <span
                              key={s.partnerId}
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700"
                            >
                              {p?.name ?? s.partnerId}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditClick(tx)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 active:bg-blue-50"
                        title={t.edit}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t.deleteConfirm)) {
                            onDeleteClick(tx.id);
                          }
                        }}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-rose-600 active:bg-rose-50"
                        title={t.delete}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table Layout */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="pb-2.5 pr-3">{t.date}</th>
                  <th className="pb-2.5 px-2">{t.itemTitle}</th>
                  <th className="pb-2.5 px-2">{t.paidBy}</th>
                  <th className="pb-2.5 px-2">{t.sharedBy}</th>
                  <th className="pb-2.5 px-2 text-right">{t.originalAmount}</th>
                  <th className="pb-2.5 px-2 text-right">{t.baseAmount}</th>
                  <th className="pb-2.5 pl-2 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((tx) => {
                  const payer = partnerMap.get(tx.paidByPartnerId);
                  const cat = categoryMap.get(tx.categoryId);
                  const isForeign = tx.originalCurrency !== trip.baseCurrency;

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80">
                      <td className="whitespace-nowrap py-3 pr-3 text-xs text-slate-500">
                        {tx.date}
                      </td>
                      <td className="py-3 px-2">
                        <div className="font-medium text-slate-900">{tx.title}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          {cat && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: cat.color }}
                              />
                              {cat.name}
                            </span>
                          )}
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                            {t.splitTypes[tx.splitType]}
                          </span>
                          {tx.notes && (
                            <span className="text-[11px] text-slate-400">{tx.notes}</span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-3 px-2">
                        {payer && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: payer.color }}
                            />
                            {payer.name}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex flex-wrap gap-1">
                          {tx.splits.map((s) => {
                            const p = partnerMap.get(s.partnerId);
                            return (
                              <span
                                key={s.partnerId}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700"
                                title={formatMoney(s.baseAmountCents, trip.baseCurrency)}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: p?.color ?? '#94a3b8' }}
                                />
                                {p?.name ?? s.partnerId}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-3 px-2 text-right text-xs text-slate-600">
                        {isForeign ? (
                          <div>
                            <div className="font-medium text-slate-800">
                              {formatOriginalAmount(tx.originalAmount, tx.originalCurrency)}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              @ {tx.exchangeRate}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3 px-2 text-right font-bold text-slate-900">
                        {formatMoney(tx.baseTotalCents, trip.baseCurrency)}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditClick(tx)}
                            className="rounded p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                            title={t.edit}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(t.deleteConfirm)) {
                                onDeleteClick(tx.id);
                              }
                            }}
                            className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            title={t.delete}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
  );
};
