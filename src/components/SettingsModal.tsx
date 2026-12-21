import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { Category, CurrencyRate, CustomTitles, Language, TitleKey, Trip } from '../types';
import { translations } from '../i18n/translations';

interface SettingsModalProps {
  trip: Trip;
  lang: Language;
  canDeleteTrip: boolean;
  onClose: () => void;
  onSave: (updatedTrip: Trip) => void;
  onDeleteTrip: (tripId: string) => void;
}

const COMMON_CURRENCIES = [
  'HKD',
  'USD',
  'TWD',
  'JPY',
  'EUR',
  'GBP',
  'CNY',
  'KRW',
  'THB',
  'SGD',
  'AUD',
  'CAD',
  'CHF',
  'MYR',
];

const TITLE_KEYS: TitleKey[] = [
  'appTitle',
  'overviewTitle',
  'chartsTitle',
  'balancesTitle',
  'settlementTitle',
  'transactionsTitle',
  'reportHeaderTitle',
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  trip,
  lang,
  canDeleteTrip,
  onClose,
  onSave,
  onDeleteTrip,
}) => {
  const t = translations[lang].settingsModal;
  const defaultTitles = translations[lang].defaultTitles;

  const [tab, setTab] = useState<'general' | 'titles' | 'currencies' | 'categories'>('general');

  // General
  const [name, setName] = useState(trip.name);
  const [subtitle, setSubtitle] = useState(trip.subtitle ?? '');
  const [startDate, setStartDate] = useState(trip.startDate ?? '');
  const [endDate, setEndDate] = useState(trip.endDate ?? '');
  const [baseCurrency, setBaseCurrency] = useState(trip.baseCurrency);

  // Custom titles
  const [customTitles, setCustomTitles] = useState<CustomTitles>({ ...trip.customTitles });

  // Currencies
  const [currencyRates, setCurrencyRates] = useState<CurrencyRate[]>(
    trip.currencyRates.map((r) => ({ ...r }))
  );
  const [newCurrCode, setNewCurrCode] = useState('');
  const [newCurrRate, setNewCurrRate] = useState('1');

  // Categories
  const [categories, setCategories] = useState<Category[]>(
    trip.categories.map((c) => ({ ...c }))
  );
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#0ea5e9');

  const handleAddCurrency = () => {
    const code = newCurrCode.trim().toUpperCase();
    const rate = parseFloat(newCurrRate);
    if (!code || code === baseCurrency || !Number.isFinite(rate) || rate <= 0) return;
    if (currencyRates.some((r) => r.code === code)) return;
    setCurrencyRates((prev) => [...prev, { code, rateToBase: rate }]);
    setNewCurrCode('');
    setNewCurrRate('1');
  };

  const handleAddCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name: trimmed, color: newCatColor },
    ]);
    setNewCatName('');
  };

  const handleSave = () => {
    const cleanedTitles: CustomTitles = {};
    for (const k of TITLE_KEYS) {
      const val = customTitles[k]?.trim();
      if (val) cleanedTitles[k] = val;
    }

    onSave({
      ...trip,
      name: name.trim() || trip.name,
      subtitle: subtitle.trim() || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      baseCurrency,
      customTitles: cleanedTitles,
      currencyRates: currencyRates.filter((r) => r.code !== baseCurrency && r.rateToBase > 0),
      categories: categories.length > 0 ? categories : trip.categories,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <h3 className="text-base font-semibold text-slate-900 sm:text-lg">{t.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto whitespace-nowrap border-b border-slate-200 bg-slate-50 px-3 pt-2 sm:px-6">
          {(['general', 'titles', 'currencies', 'categories'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`shrink-0 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                tab === key
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.tabs[key]}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {tab === 'general' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
                  {t.tripName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
                  {t.tripSubtitle}
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
                    {t.startDate}
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
                    {t.endDate}
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
                  {t.baseCurrency}
                </label>
                <select
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none"
                >
                  {COMMON_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {canDeleteTrip && (
                <div className="border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.deleteTripConfirm)) {
                        onDeleteTrip(trip.id);
                        onClose();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.deleteTrip}
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'titles' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600">{t.customTitlesDesc}</p>
                <button
                  type="button"
                  onClick={() => setCustomTitles({})}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.resetDefaults}
                </button>
              </div>
              <div className="space-y-3">
                {TITLE_KEYS.map((key) => (
                  <div key={key}>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      {t.titleLabels[key]}
                    </label>
                    <input
                      type="text"
                      value={customTitles[key] ?? ''}
                      onChange={(e) =>
                        setCustomTitles((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      placeholder={defaultTitles[key]}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'currencies' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">{t.currenciesDesc}</p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 text-sm">
                  <span className="font-semibold text-slate-800">{baseCurrency}</span>
                  <span className="text-xs font-medium text-blue-600">
                    1 {baseCurrency} = 1 {baseCurrency} (Base)
                  </span>
                </div>
                {currencyRates.map((cr, idx) => (
                  <div
                    key={cr.code}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <span className="w-16 text-sm font-semibold text-slate-800">
                      {cr.code}
                    </span>
                    <div className="flex flex-1 items-center gap-2 text-xs text-slate-600">
                      <span>1 {cr.code} =</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={cr.rateToBase}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setCurrencyRates((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, rateToBase: val } : item
                            )
                          );
                        }}
                        className="w-28 rounded-md border border-slate-300 px-2 py-1 text-sm font-medium text-slate-900"
                      />
                      <span>{baseCurrency}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrencyRates((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add new currency */}
              <div className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3">
                <div className="flex-1 min-w-[120px]">
                  <label className="mb-1 block text-xs text-slate-600">
                    {t.currencyCode}
                  </label>
                  <input
                    type="text"
                    maxLength={5}
                    value={newCurrCode}
                    onChange={(e) => setNewCurrCode(e.target.value.toUpperCase())}
                    placeholder="EUR"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm uppercase"
                  />
                </div>
                <div className="flex-1 min-w-[120px]">
                  <label className="mb-1 block text-xs text-slate-600">
                    {t.rateToBase} ({baseCurrency})
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={newCurrRate}
                    onChange={(e) => setNewCurrRate(e.target.value)}
                    placeholder="8.4"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddCurrency}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.addCurrency}
                </button>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">{t.categoriesDesc}</p>
              <div className="space-y-2">
                {categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <input
                      type="color"
                      value={cat.color}
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) =>
                            i === idx ? { ...c, color: e.target.value } : c
                          )
                        )
                      }
                      className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={cat.name}
                      onChange={(e) =>
                        setCategories((prev) =>
                          prev.map((c, i) =>
                            i === idx ? { ...c, name: e.target.value } : c
                          )
                        )
                      }
                      className="flex-1 rounded-md border border-slate-200 px-2.5 py-1 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    {categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCategories((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3">
                <input
                  type="color"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder={t.categoryName}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.addCategory}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pb-safe flex items-center justify-end gap-2.5 border-t border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.close}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            {t.saveChanges}
          </button>
        </div>
      </div>
    </div>
  );
};
