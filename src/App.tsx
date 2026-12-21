import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Coins,
  Copy,
  Download,
  FileSpreadsheet,
  FolderKanban,
  Globe,
  LayoutDashboard,
  MoreHorizontal,
  PieChart as PieChartIcon,
  Plane,
  Plus,
  Printer,
  Receipt,
  Settings,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type {
  SuggestedTransfer,
  TitleKey,
  Transaction,
  Trip,
} from './types';
import {
  calculatePartnerBalances,
  calculateSuggestedTransfers,
  formatMoney,
} from './lib/calc';
import {
  AppState,
  buildTextSummary,
  createBlankTrip,
  exportTripToCsv,
  loadAppState,
  PARTNER_COLORS,
  saveAppState,
} from './lib/storage';
import { resolveTitle, translations } from './i18n/translations';
import { EditableTitle } from './components/EditableTitle';
import { BalancesAndSettlement } from './components/BalancesAndSettlement';
import { DashboardCharts } from './components/DashboardCharts';
import { TransactionsTable } from './components/TransactionsTable';
import { TransactionModal } from './components/TransactionModal';
import { SettingsModal } from './components/SettingsModal';
import { PrintReportContent, PrintReportModal } from './components/PrintReportModal';
import { AllTripsOverview } from './components/AllTripsOverview';

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mobileTab, setMobileTab] = useState<'overview' | 'expenses' | 'charts'>('overview');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'single' | 'all-trips'>('single');
  const [showIosInstallTip, setShowIosInstallTip] = useState(() => {
    try {
      if (localStorage.getItem('tripsplit_ios_tip_dismissed') === '1') return false;
      const ua = navigator.userAgent;
      const isIos = /iPhone|iPad|iPod/i.test(ua);
      const isStandalone =
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
        window.matchMedia('(display-mode: standalone)').matches;
      return isIos && !isStandalone;
    } catch {
      return false;
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const lang = state.language;
  const t = translations[lang];
  const activeTrip = useMemo(
    () => state.trips.find((tr) => tr.id === state.activeTripId) ?? state.trips[0],
    [state.trips, state.activeTripId]
  );

  const balances = useMemo(() => calculatePartnerBalances(activeTrip), [activeTrip]);
  const transfers = useMemo(() => calculateSuggestedTransfers(balances), [balances]);

  const totalSpentCents = useMemo(
    () => activeTrip.transactions.reduce((acc, tx) => acc + tx.baseTotalCents, 0),
    [activeTrip.transactions]
  );
  const avgPerPersonCents =
    activeTrip.partners.length > 0
      ? Math.round(totalSpentCents / activeTrip.partners.length)
      : 0;
  const outstandingCents = useMemo(
    () => transfers.reduce((acc, tr) => acc + tr.amountCents, 0),
    [transfers]
  );

  const updateActiveTrip = (updater: (trip: Trip) => Trip) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((tr) =>
        tr.id === activeTrip.id ? updater(tr) : tr
      ),
    }));
  };

  const handleUpdateTitle = (key: TitleKey, value: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      customTitles: {
        ...trip.customTitles,
        [key]: value || undefined,
      },
    }));
  };

  const handleUpdateTripName = (newName: string) => {
    if (!newName) return;
    updateActiveTrip((trip) => ({ ...trip, name: newName }));
  };

  const handleNewTrip = () => {
    const promptMsg =
      lang === 'zh-Hant' ? '請輸入新旅程標題：' : 'Enter new trip title:';
    const defaultName =
      lang === 'zh-Hant' ? '新旅程 2026' : 'New Trip 2026';
    const name = window.prompt(promptMsg, defaultName);
    if (!name?.trim()) return;
    const created = createBlankTrip(name.trim(), activeTrip.baseCurrency);
    setState((prev) => ({
      ...prev,
      activeTripId: created.id,
      trips: [...prev.trips, created],
    }));
    setViewMode('single');
  };

  const handleDuplicateTrip = (tripId: string) => {
    const source = state.trips.find((tr) => tr.id === tripId);
    if (!source) return;
    const copyLabel = lang === 'zh-Hant' ? ' (複製)' : ' (Copy)';
    const duplicated: Trip = {
      ...source,
      id: `trip-${Date.now()}`,
      name: `${source.name}${copyLabel}`,
      currencyRates: source.currencyRates.map((r) => ({ ...r })),
      customTitles: { ...source.customTitles },
      categories: source.categories.map((c) => ({ ...c })),
      partners: source.partners.map((p) => ({ ...p })),
      transactions: [],
      settlements: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      activeTripId: duplicated.id,
      trips: [...prev.trips, duplicated],
    }));
    setViewMode('single');
  };

  const handleDeleteTrip = (tripId: string) => {
    setState((prev) => {
      const remaining = prev.trips.filter((tr) => tr.id !== tripId);
      if (remaining.length === 0) return prev;
      return {
        ...prev,
        activeTripId: remaining[0].id,
        trips: remaining,
      };
    });
  };

  const handleAddPartner = (name: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      partners: [
        ...trip.partners,
        {
          id: `p-${Date.now()}`,
          name,
          color: PARTNER_COLORS[trip.partners.length % PARTNER_COLORS.length],
        },
      ],
    }));
  };

  const handleRenamePartner = (partnerId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    updateActiveTrip((trip) => ({
      ...trip,
      partners: trip.partners.map((p) =>
        p.id === partnerId ? { ...p, name: trimmed } : p
      ),
    }));
  };

  const handleRemovePartner = (partnerId: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      partners: trip.partners.filter((p) => p.id !== partnerId),
    }));
  };

  const handleSaveTransaction = (tx: Transaction) => {
    updateActiveTrip((trip) => {
      const exists = trip.transactions.some((item) => item.id === tx.id);
      return {
        ...trip,
        transactions: exists
          ? trip.transactions.map((item) => (item.id === tx.id ? tx : item))
          : [...trip.transactions, tx],
      };
    });
    setTxModalOpen(false);
    setEditingTx(null);
  };

  const handleDeleteTransaction = (txId: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      transactions: trip.transactions.filter((tx) => tx.id !== txId),
    }));
  };

  const handleMarkTransferPaid = (transfer: SuggestedTransfer) => {
    updateActiveTrip((trip) => ({
      ...trip,
      settlements: [
        ...trip.settlements,
        {
          id: `st-${Date.now()}`,
          fromPartnerId: transfer.fromPartnerId,
          toPartnerId: transfer.toPartnerId,
          baseAmountCents: transfer.amountCents,
          date: new Date().toISOString().slice(0, 10),
        },
      ],
    }));
  };

  const handleUndoSettlement = (settlementId: string) => {
    updateActiveTrip((trip) => ({
      ...trip,
      settlements: trip.settlements.filter((s) => s.id !== settlementId),
    }));
  };

  const handleCopySummary = async () => {
    const text = buildTextSummary(activeTrip, lang);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy summary:', text);
    }
    setExportOpen(false);
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = exportTripToCsv(activeTrip);
    const safeName = activeTrip.name.replace(/[^a-zA-Z0-9\u4e00-\u9fff-_]/g, '_');
    downloadFile(csv, `${safeName}_expenses.csv`, 'text/csv;charset=utf-8;');
    setExportOpen(false);
  };

  const handleExportJson = () => {
    downloadFile(
      JSON.stringify(state, null, 2),
      `tripsplit_backup_${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    setExportOpen(false);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && Array.isArray(parsed.trips) && parsed.trips.length > 0) {
          setState({
            language: parsed.language === 'zh-Hant' ? 'zh-Hant' : 'en',
            activeTripId: parsed.trips.some((tr) => tr.id === parsed.activeTripId)
              ? parsed.activeTripId
              : parsed.trips[0].id,
            trips: parsed.trips,
          });
        }
      } catch {
        window.alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
    setExportOpen(false);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Screen Dashboard (hidden when printing PDF) */}
      <div className="no-print">
        {/* Top Navbar */}
        <header className="pt-safe sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-6 md:py-3">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
              {/* Row 1 on mobile: Brand + Quick Mobile Language/Settings */}
              <div className="flex items-center justify-between gap-2 md:justify-start md:gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs md:h-9 md:w-9">
                    <Plane className="h-4 w-4 md:h-5 md:w-5" />
                  </div>
                  <EditableTitle
                    value={resolveTitle(activeTrip, 'appTitle', lang)}
                    onSave={(val) => handleUpdateTitle('appTitle', val)}
                    as="span"
                    className="truncate text-base font-extrabold tracking-tight text-slate-900 md:text-lg"
                  />
                </div>

                {/* Mobile-only compact language & settings buttons */}
                <div className="flex shrink-0 items-center gap-1.5 md:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        language: prev.language === 'en' ? 'zh-Hant' : 'en',
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 active:bg-slate-100"
                  >
                    <Globe className="h-3.5 w-3.5 text-blue-600" />
                    {lang === 'en' ? '繁中' : 'EN'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 active:bg-slate-100"
                    title={t.nav.tripSettings}
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                </div>

                <div className="hidden h-5 w-px bg-slate-200 md:block" />

                {/* Desktop Trip Selector */}
                <div className="hidden items-center gap-1.5 md:flex">
                  <select
                    value={activeTrip.id}
                    onChange={(e) => {
                      setState((prev) => ({ ...prev, activeTripId: e.target.value }));
                      setViewMode('single');
                    }}
                    className="max-w-[200px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    {state.trips.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleNewTrip}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    title={t.nav.newTrip}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Row 2 on mobile: Full-width Trip Selector */}
              <div className="flex items-center gap-1.5 md:hidden">
                <select
                  value={activeTrip.id}
                  onChange={(e) => {
                    setState((prev) => ({ ...prev, activeTripId: e.target.value }));
                    setViewMode('single');
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {state.trips.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleNewTrip}
                  className="shrink-0 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 active:bg-slate-100"
                  title={t.nav.newTrip}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Desktop Action Buttons (on mobile these live in the bottom bar & More sheet) */}
              <div className="hidden flex-wrap items-center gap-2 md:flex">
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      language: prev.language === 'en' ? 'zh-Hant' : 'en',
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Globe className="h-3.5 w-3.5 text-blue-600" />
                  {t.nav.language}
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>{t.nav.tripSettings}</span>
                </button>

                <div className="relative" ref={exportMenuRef}>
                  <button
                    type="button"
                    onClick={() => setExportOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? t.nav.copied : t.nav.exportMenu}</span>
                  </button>

                  {exportOpen && (
                    <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-40">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        {t.nav.copySummary}
                      </button>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5 text-slate-500" />
                        {t.nav.exportCsv}
                      </button>
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5 text-slate-500" />
                        {t.nav.exportJson}
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Upload className="h-3.5 w-3.5 text-slate-500" />
                        {t.nav.importJson}
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPrintOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5 text-blue-600" />
                  <span>{t.nav.printPdf}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingTx(null);
                    setTxModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  {t.nav.addExpense}
                </button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl space-y-4 px-3 py-4 pb-24 sm:space-y-6 sm:px-6 md:py-6 md:pb-10">
          {/* iOS Safari Install App Tip (hidden once added to Home Screen) */}
          {showIosInstallTip && (
            <div className="flex items-start justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
              <div>
                <span className="font-bold">
                  {lang === 'zh-Hant' ? '安裝到 iPhone 主畫面：' : 'Install as iPhone App: '}
                </span>
                {lang === 'zh-Hant'
                  ? '點按 Safari 下方的「分享」圖示（↑），選擇「加入主畫面」，即可全螢幕離線使用。'
                  : 'Tap Safari Share (↑) → "Add to Home Screen" for full-screen offline use.'}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowIosInstallTip(false);
                  try {
                    localStorage.setItem('tripsplit_ios_tip_dismissed', '1');
                  } catch {
                    // ignore
                  }
                }}
                className="shrink-0 rounded p-0.5 text-blue-600 hover:bg-blue-100"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Multi-Trip Quick Switcher Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setViewMode('all-trips')}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'all-trips'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>
                {t.multiTrip.allTrips} ({state.trips.length})
              </span>
            </button>

            <div className="h-4 w-px shrink-0 bg-slate-200" />

            {state.trips.map((tr) => {
              const isSelected = viewMode === 'single' && tr.id === activeTrip.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, activeTripId: tr.id }));
                    setViewMode('single');
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="max-w-[160px] truncate">{tr.name}</span>
                  <span
                    className={`rounded px-1 py-0.2 text-[10px] font-bold ${
                      isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tr.baseCurrency}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleNewTrip}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-slate-300 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.nav.newTrip}</span>
            </button>
          </div>

          {viewMode === 'all-trips' ? (
            <AllTripsOverview
              trips={state.trips}
              activeTripId={activeTrip.id}
              lang={lang}
              onSelectTrip={(id) => {
                setState((prev) => ({ ...prev, activeTripId: id }));
                setViewMode('single');
              }}
              onNewTrip={handleNewTrip}
              onDuplicateTrip={handleDuplicateTrip}
              onDeleteTrip={handleDeleteTrip}
            />
          ) : (
            <>
          {/* Trip Header Banner */}
          <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:p-5">
            <div className="min-w-0">
              <EditableTitle
                value={activeTrip.name}
                onSave={handleUpdateTripName}
                as="h1"
                className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
              />
              {activeTrip.subtitle && (
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{activeTrip.subtitle}</p>
              )}
              {(activeTrip.startDate || activeTrip.endDate) && (
                <p className="mt-1 text-xs font-medium text-slate-400">
                  {activeTrip.startDate || '?'} → {activeTrip.endDate || '?'}
                </p>
              )}
            </div>

            {/* Currency Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 sm:px-3 sm:text-xs">
                <Coins className="h-3.5 w-3.5" />
                {t.print.baseCurrency}: {activeTrip.baseCurrency}
              </span>
              {activeTrip.currencyRates.map((r) => (
                <span
                  key={r.code}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:px-2.5 sm:py-1 sm:text-xs"
                >
                  1 {r.code} = {r.rateToBase} {activeTrip.baseCurrency}
                </span>
              ))}
            </div>
          </section>

          {/* Overview KPI Section */}
          <section className={`space-y-2.5 sm:space-y-3 ${mobileTab === 'overview' ? 'block' : 'hidden md:block'}`}>
            <EditableTitle
              value={resolveTitle(activeTrip, 'overviewTitle', lang)}
              onSave={(val) => handleUpdateTitle('overviewTitle', val)}
              as="h2"
              className="text-xs font-bold uppercase tracking-wider text-slate-500 sm:text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                    {t.kpi.totalSpent}
                  </span>
                  <Wallet className="h-3.5 w-3.5 shrink-0 text-blue-600 sm:h-4 sm:w-4" />
                </div>
                <div className="mt-1.5 truncate text-lg font-extrabold text-slate-900 sm:mt-2 sm:text-2xl">
                  {formatMoney(totalSpentCents, activeTrip.baseCurrency)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                    {t.kpi.avgPerPerson}
                  </span>
                  <Users className="h-3.5 w-3.5 shrink-0 text-indigo-600 sm:h-4 sm:w-4" />
                </div>
                <div className="mt-1.5 truncate text-lg font-extrabold text-slate-900 sm:mt-2 sm:text-2xl">
                  {formatMoney(avgPerPersonCents, activeTrip.baseCurrency)}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                    {t.kpi.transactionsCount}
                  </span>
                  <Receipt className="h-3.5 w-3.5 shrink-0 text-amber-600 sm:h-4 sm:w-4" />
                </div>
                <div className="mt-1.5 truncate text-lg font-extrabold text-slate-900 sm:mt-2 sm:text-2xl">
                  {activeTrip.transactions.length}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                    {t.kpi.outstandingToSettle}
                  </span>
                  <Coins className="h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
                </div>
                <div
                  className={`mt-1.5 truncate text-lg font-extrabold sm:mt-2 sm:text-2xl ${
                    outstandingCents === 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {outstandingCents === 0
                    ? t.kpi.allSettled
                    : formatMoney(outstandingCents, activeTrip.baseCurrency)}
                </div>
              </div>
            </div>
          </section>

          {/* Balances & Post-Trip Settlement */}
          <div className={mobileTab === 'overview' ? 'block' : 'hidden md:block'}>
            <BalancesAndSettlement
              trip={activeTrip}
              balances={balances}
              transfers={transfers}
              lang={lang}
              onUpdateTitle={handleUpdateTitle}
              onAddPartner={handleAddPartner}
              onRenamePartner={handleRenamePartner}
              onRemovePartner={handleRemovePartner}
              onMarkTransferPaid={handleMarkTransferPaid}
              onUndoSettlement={handleUndoSettlement}
            />
          </div>

          {/* Charts Section */}
          <section className={`space-y-3 ${mobileTab === 'charts' ? 'block' : 'hidden md:block'}`}>
            <EditableTitle
              value={resolveTitle(activeTrip, 'chartsTitle', lang)}
              onSave={(val) => handleUpdateTitle('chartsTitle', val)}
              as="h2"
              className="text-sm font-bold uppercase tracking-wider text-slate-500"
            />
            <DashboardCharts trip={activeTrip} balances={balances} lang={lang} />
          </section>

          {/* Transactions Ledger */}
          <div className={mobileTab === 'expenses' ? 'block' : 'hidden md:block'}>
            <TransactionsTable
              trip={activeTrip}
              lang={lang}
              onUpdateTitle={handleUpdateTitle}
              onAddClick={() => {
                setEditingTx(null);
                setTxModalOpen(true);
              }}
              onEditClick={(tx) => {
                setEditingTx(tx);
                setTxModalOpen(true);
              }}
              onDeleteClick={handleDeleteTransaction}
            />
          </div>
            </>
          )}
        </main>

        {/* iPhone Bottom Tab Bar (Mobile Only) */}
        <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
          <div className="grid grid-cols-5 items-center px-1 py-1.5">
            <button
              type="button"
              onClick={() => {
                setViewMode('single');
                setMobileTab('overview');
              }}
              className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold ${
                viewMode === 'single' && mobileTab === 'overview'
                  ? 'text-blue-600'
                  : 'text-slate-500'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>{lang === 'zh-Hant' ? '總覽' : 'Overview'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setViewMode('single');
                setMobileTab('expenses');
              }}
              className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold ${
                viewMode === 'single' && mobileTab === 'expenses'
                  ? 'text-blue-600'
                  : 'text-slate-500'
              }`}
            >
              <Receipt className="h-5 w-5" />
              <span>{lang === 'zh-Hant' ? '消費' : 'Expenses'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setViewMode('single');
                setEditingTx(null);
                setTxModalOpen(true);
              }}
              className="flex flex-col items-center justify-center"
              aria-label={t.nav.addExpense}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-md active:scale-95 transition-transform">
                <Plus className="h-6 w-6" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setViewMode('single');
                setMobileTab('charts');
              }}
              className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold ${
                viewMode === 'single' && mobileTab === 'charts'
                  ? 'text-blue-600'
                  : 'text-slate-500'
              }`}
            >
              <PieChartIcon className="h-5 w-5" />
              <span>{lang === 'zh-Hant' ? '圖表' : 'Charts'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMoreOpen(true)}
              className="flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold text-slate-500"
            >
              <MoreHorizontal className="h-5 w-5" />
              <span>{lang === 'zh-Hant' ? '更多' : 'More'}</span>
            </button>
          </div>
        </nav>

        {/* Mobile More Action Sheet */}
        {mobileMoreOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-xs md:hidden"
            onClick={() => setMobileMoreOpen(false)}
          >
            <div
              className="pb-safe w-full rounded-t-2xl bg-white p-5 shadow-2xl space-y-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  {lang === 'zh-Hant' ? '工具與設定' : 'Tools & Settings'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  className="rounded-lg p-1 text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setPrintOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 active:bg-slate-100"
              >
                <Printer className="h-4 w-4 text-blue-600" />
                {t.nav.printPdf}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  handleCopySummary();
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 active:bg-slate-100"
              >
                <Copy className="h-4 w-4 text-emerald-600" />
                {t.nav.copySummary}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setSettingsOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 active:bg-slate-100"
              >
                <Settings className="h-4 w-4 text-slate-600" />
                {t.nav.tripSettings}
              </button>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    handleExportCsv();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.nav.exportCsv}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    handleExportJson();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.nav.exportJson}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <Upload className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.nav.importJson}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Print-Only PDF Report Container */}
      <div className="hidden print-only">
        <PrintReportContent
          trip={activeTrip}
          balances={balances}
          transfers={transfers}
          lang={lang}
        />
      </div>

      {/* Modals */}
      {txModalOpen && (
        <TransactionModal
          trip={activeTrip}
          lang={lang}
          initialTx={editingTx}
          onClose={() => {
            setTxModalOpen(false);
            setEditingTx(null);
          }}
          onSave={handleSaveTransaction}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          trip={activeTrip}
          lang={lang}
          canDeleteTrip={state.trips.length > 1}
          onClose={() => setSettingsOpen(false)}
          onSave={(updated) => updateActiveTrip(() => updated)}
          onDeleteTrip={handleDeleteTrip}
        />
      )}

      <PrintReportModal
        trip={activeTrip}
        balances={balances}
        transfers={transfers}
        lang={lang}
        isOpen={printOpen}
        onClose={() => setPrintOpen(false)}
      />
    </div>
  );
}

export default App;
