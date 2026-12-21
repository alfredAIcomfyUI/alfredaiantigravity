import React, { useEffect, useMemo, useState } from 'react';
import { X, Calculator } from 'lucide-react';
import type { Language, SplitType, Transaction, Trip } from '../types';
import { translations } from '../i18n/translations';
import { computeSplits, formatMoney, toBaseCents } from '../lib/calc';

interface TransactionModalProps {
  trip: Trip;
  lang: Language;
  initialTx?: Transaction | null;
  onClose: () => void;
  onSave: (tx: Transaction) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  trip,
  lang,
  initialTx,
  onClose,
  onSave,
}) => {
  const t = translations[lang].txModal;
  const splitLabels = translations[lang].transactions.splitTypes;

  const availableCurrencies = useMemo(() => {
    const set = new Set<string>([trip.baseCurrency]);
    trip.currencyRates.forEach((r) => set.add(r.code));
    if (initialTx?.originalCurrency) set.add(initialTx.originalCurrency);
    return Array.from(set);
  }, [trip, initialTx]);

  const getDefaultRate = (code: string) => {
    if (code === trip.baseCurrency) return 1;
    const found = trip.currencyRates.find((r) => r.code === code);
    return found ? found.rateToBase : 1;
  };

  const [title, setTitle] = useState(initialTx?.title ?? '');
  const [date, setDate] = useState(
    initialTx?.date ?? new Date().toISOString().slice(0, 10)
  );
  const [categoryId, setCategoryId] = useState(
    initialTx?.categoryId ?? trip.categories[0]?.id ?? ''
  );
  const [currency, setCurrency] = useState(
    initialTx?.originalCurrency ?? trip.baseCurrency
  );
  const [amountStr, setAmountStr] = useState(
    initialTx ? String(initialTx.originalAmount) : ''
  );
  const [rateStr, setRateStr] = useState(
    initialTx ? String(initialTx.exchangeRate) : '1'
  );
  const [paidByPartnerId, setPaidByPartnerId] = useState(
    initialTx?.paidByPartnerId ?? trip.partners[0]?.id ?? ''
  );
  const [splitType, setSplitType] = useState<SplitType>(
    initialTx?.splitType ?? 'equal'
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (initialTx) return initialTx.splits.map((s) => s.partnerId);
    return trip.partners.map((p) => p.id);
  });
  const [rawValues, setRawValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (initialTx) {
      initialTx.splits.forEach((s) => {
        if (s.rawValue !== undefined) map[s.partnerId] = String(s.rawValue);
      });
    } else {
      trip.partners.forEach((p) => {
        map[p.id] = '1';
      });
    }
    return map;
  });
  const [notes, setNotes] = useState(initialTx?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  // Sync default rate when switching currency (only when not editing initial currency)
  const handleCurrencyChange = (newCode: string) => {
    setCurrency(newCode);
    setRateStr(String(getDefaultRate(newCode)));
  };

  useEffect(() => {
    if (splitType === 'shares') {
      setRawValues((prev) => {
        const next = { ...prev };
        selectedIds.forEach((id) => {
          if (!next[id] || Number(next[id]) <= 0) next[id] = '1';
        });
        return next;
      });
    } else if (splitType === 'percent' && selectedIds.length > 0) {
      const hasAny = selectedIds.some((id) => Number(rawValues[id] || 0) > 0);
      if (!hasAny) {
        const even = (100 / selectedIds.length).toFixed(2);
        const next: Record<string, string> = {};
        selectedIds.forEach((id) => {
          next[id] = even;
        });
        setRawValues(next);
      }
    }
  }, [splitType]);

  const numericAmount = parseFloat(amountStr) || 0;
  const numericRate = currency === trip.baseCurrency ? 1 : parseFloat(rateStr) || 0;
  const baseTotalCents = toBaseCents(numericAmount, numericRate);

  const togglePartner = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const previewSplits = useMemo(() => {
    if (selectedIds.length === 0 || baseTotalCents <= 0) return [];
    return computeSplits(
      baseTotalCents,
      splitType,
      selectedIds.map((id) => ({
        partnerId: id,
        rawValue: parseFloat(rawValues[id] || '0') || 0,
      }))
    );
  }, [baseTotalCents, splitType, selectedIds, rawValues]);

  const rawSum = useMemo(() => {
    return selectedIds.reduce(
      (acc, id) => acc + (parseFloat(rawValues[id] || '0') || 0),
      0
    );
  }, [selectedIds, rawValues]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError(t.validationTitle);
      return;
    }
    if (numericAmount <= 0 || numericRate <= 0) {
      setError(t.validationAmount);
      return;
    }
    if (!paidByPartnerId) {
      setError(t.validationPayer);
      return;
    }
    if (selectedIds.length === 0) {
      setError(t.validationParticipants);
      return;
    }

    if (splitType === 'exact') {
      if (Math.abs(rawSum - numericAmount) > 0.01) {
        setError(t.validationExactSum);
        return;
      }
    } else if (splitType === 'percent') {
      if (Math.abs(rawSum - 100) > 0.1) {
        setError(t.validationPercentSum);
        return;
      }
    } else if (splitType === 'shares') {
      if (rawSum <= 0) {
        setError(t.validationSharesSum);
        return;
      }
    }

    const finalSplits = computeSplits(
      baseTotalCents,
      splitType,
      selectedIds.map((id) => ({
        partnerId: id,
        rawValue:
          splitType === 'equal' ? undefined : parseFloat(rawValues[id] || '0') || 0,
      }))
    );

    const tx: Transaction = {
      id: initialTx?.id ?? `tx-${Date.now()}`,
      title: title.trim(),
      categoryId,
      date,
      originalCurrency: currency,
      originalAmount: numericAmount,
      exchangeRate: numericRate,
      baseTotalCents,
      paidByPartnerId,
      splitType,
      splits: finalSplits,
      notes: notes.trim() || undefined,
    };

    onSave(tx);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Calculator className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              {initialTx ? t.editTitle : t.addTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="pb-safe overflow-y-auto px-4 py-4 space-y-4 sm:px-6 sm:py-5 sm:space-y-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Title & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600">
                {t.expenseTitle} *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.expenseTitlePlaceholder}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600">
                {t.date}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Category & Paid By */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600">
                {t.category}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {trip.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600">
                {t.paidBy} *
              </label>
              <select
                value={paidByPartnerId}
                onChange={(e) => setPaidByPartnerId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {trip.partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Multi-Currency Amount & Exchange Rate */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  {t.currency}
                </label>
                <select
                  value={currency}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none"
                >
                  {availableCurrencies.map((c) => (
                    <option key={c} value={c}>
                      {c} {c === trip.baseCurrency ? '(Base)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  {t.amount} ({currency}) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  {t.exchangeRate}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  disabled={currency === trip.baseCurrency}
                  value={currency === trip.baseCurrency ? '1' : rateStr}
                  onChange={(e) => setRateStr(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-xs">
              <span className="text-slate-500">
                {t.rateHint
                  .replace('{from}', currency)
                  .replace('{rate}', String(numericRate))
                  .replace('{to}', trip.baseCurrency)}
              </span>
              <span className="font-semibold text-blue-700">
                {t.baseEquivalent}: {formatMoney(baseTotalCents, trip.baseCurrency)}
              </span>
            </div>
          </div>

          {/* Split Method & Shared By */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <label className="text-xs font-medium uppercase tracking-wide text-slate-600">
                {t.splitMethod}
              </label>
              <div className="grid grid-cols-4 rounded-lg border border-slate-200 bg-slate-100 p-0.5 sm:inline-flex">
                {(['equal', 'exact', 'percent', 'shares'] as SplitType[]).map(
                  (mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSplitType(mode)}
                      className={`rounded-md px-2 py-1.5 text-center text-xs font-medium transition-colors sm:px-3 sm:py-1 ${
                        splitType === mode
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {splitLabels[mode]}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
                {t.sharedBy} ({selectedIds.length}/{trip.partners.length})
              </span>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedIds(trip.partners.map((p) => p.id))}
                  className="text-blue-600 hover:underline"
                >
                  {t.selectAll}
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-slate-500 hover:underline"
                >
                  {t.selectNone}
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {trip.partners.map((p) => {
                const checked = selectedIds.includes(p.id);
                const splitObj = previewSplits.find((s) => s.partnerId === p.id);
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 ${
                      checked ? 'bg-white' : 'bg-slate-50/60 opacity-65'
                    }`}
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePartner(p.id)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="text-sm font-medium text-slate-800">
                        {p.name}
                      </span>
                    </label>

                    <div className="flex items-center gap-3">
                      {checked && splitType !== 'equal' && (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={rawValues[p.id] ?? ''}
                            onChange={(e) =>
                              setRawValues((prev) => ({
                                ...prev,
                                [p.id]: e.target.value,
                              }))
                            }
                            className="w-24 rounded-md border border-slate-300 px-2 py-1 text-right text-xs font-medium focus:border-blue-500 focus:outline-none"
                          />
                          <span className="w-8 text-xs text-slate-500">
                            {splitType === 'exact'
                              ? currency
                              : splitType === 'percent'
                                ? '%'
                                : 'x'}
                          </span>
                        </div>
                      )}
                      <span className="w-28 text-right text-xs font-semibold text-slate-700">
                        {checked && splitObj
                          ? formatMoney(splitObj.baseAmountCents, trip.baseCurrency)
                          : '—'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {splitType === 'exact' && numericAmount > 0 && (
              <div className="flex justify-end text-xs">
                <span
                  className={
                    Math.abs(numericAmount - rawSum) <= 0.01
                      ? 'text-emerald-600 font-medium'
                      : 'text-amber-600 font-medium'
                  }
                >
                  {t.remaining}: {(numericAmount - rawSum).toFixed(2)} {currency}
                </span>
              </div>
            )}
            {splitType === 'percent' && (
              <div className="flex justify-end text-xs">
                <span
                  className={
                    Math.abs(100 - rawSum) <= 0.1
                      ? 'text-emerald-600 font-medium'
                      : 'text-amber-600 font-medium'
                  }
                >
                  {t.remaining}: {(100 - rawSum).toFixed(2)}%
                </span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600">
              {t.notes}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
